import express from "express";
import { mockJobs } from "../data/mockJobs.js";
import { matchJob, normalize } from "../utils/matchEngine.js";

const router = express.Router();

// Helper to fetch live jobs from Arbeitnow (Free open API)
async function fetchLiveJobs() {
  try {
    const response = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(3000) // 3 seconds timeout
    });
    if (!response.ok) throw new Error("API status error");
    const json = await response.json();
    if (!json.data || !Array.isArray(json.data)) return [];

    return json.data.slice(0, 15).map((item, index) => {
      // Map Arbeitnow format to our app format
      // Arbeitnow has tags, which we treat as skills
      const tags = item.tags || [];
      const required = tags.slice(0, Math.ceil(tags.length / 2)) || ["JavaScript"];
      const preferred = tags.slice(Math.ceil(tags.length / 2)) || [];

      // Generate a mock salary based on tags
      const salaryBase = 90 + (tags.length * 5);
      const salaryStr = `$${salaryBase},000 - $${salaryBase + 30},000`;

      return {
        id: `live-${index}`,
        title: item.title,
        company: item.company_name,
        logo: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=150&auto=format&fit=crop&q=60", // Generic company image
        location: `${item.location} (Remote/Hybrid)`,
        type: item.job_types && item.job_types[0] ? item.job_types[0] : "Full-time",
        salaryRange: salaryStr,
        experienceLevel: tags.includes("Senior") ? "Senior" : "Mid-Level",
        requiredSkills: required.length > 0 ? required : ["Software Engineering"],
        preferredSkills: preferred,
        benefits: ["Live Listing", "Flexible Hours", "Health Coverage", "Remote Friendly"],
        description: item.description.replace(/<[^>]*>/g, '').slice(0, 400) + "...", // Strip HTML
        postedDate: new Date().toISOString().split('T')[0],
        url: item.url
      };
    });
  } catch (error) {
    console.warn("Could not fetch live jobs, relying on mock database:", error.message);
    return [];
  }
}

// Search jobs
router.get("/search", async (req, res) => {
  const { title = "", skills = "", location = "" } = req.query;

  // Split skills into array
  const userSkillsList = skills
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  // Fetch live jobs and combine with local mock jobs
  const liveJobs = await fetchLiveJobs();
  const allJobs = [...mockJobs, ...liveJobs];

  // Calculate scores for each job
  let matchedList = allJobs.map(job => {
    const matchResults = matchJob(job, title, userSkillsList);
    return {
      ...job,
      match: matchResults
    };
  });

  // Filter by location if specified
  if (location.trim()) {
    const normLoc = normalize(location);
    matchedList = matchedList.filter(job => 
      normalize(job.location).includes(normLoc)
    );
  }

  // Sort:
  // 1. By Match Percentage descending
  // 2. If same percentage, sort by date (newer first)
  matchedList.sort((a, b) => {
    if (b.match.matchPercentage !== a.match.matchPercentage) {
      return b.match.matchPercentage - a.match.matchPercentage;
    }
    return new Date(b.postedDate) - new Date(a.postedDate);
  });

  res.json({
    searchCriteria: { title, skills: userSkillsList, location },
    totalJobsFound: matchedList.length,
    jobs: matchedList
  });
});

// Get job details
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const { title = "", skills = "" } = req.query;

  const userSkillsList = skills
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  const job = mockJobs.find(j => j.id === id);
  if (!job) {
    return res.status(404).json({ error: "Job not found in local catalog" });
  }

  const matchResults = matchJob(job, title, userSkillsList);
  res.json({
    ...job,
    match: matchResults
  });
});

// Resume optimizer endpoint
router.post("/:id/optimize-resume", (req, res) => {
  const { id } = req.params;
  const { resumeText = "" } = req.body;

  const job = mockJobs.find(j => j.id === id);
  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }

  const allJobSkills = [...job.requiredSkills, ...job.preferredSkills];
  const normalizedResume = normalize(resumeText);

  // Find matches and gaps
  const matched = [];
  const missing = [];

  allJobSkills.forEach(skill => {
    const ns = normalize(skill);
    // Simple word boundary regex match to check if resume contains the skill
    const regex = new RegExp(`\\b${ns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(normalizedResume) || normalizedResume.includes(ns)) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  });

  // Compute resume ATS match score (0-100)
  // Higher weight on required skills (75%) vs preferred (25%)
  const requiredMatches = job.requiredSkills.filter(s => matched.includes(s));
  const preferredMatches = job.preferredSkills.filter(s => matched.includes(s));

  const reqRatio = job.requiredSkills.length > 0 ? requiredMatches.length / job.requiredSkills.length : 1;
  const prefRatio = job.preferredSkills.length > 0 ? preferredMatches.length / job.preferredSkills.length : 1;

  let baseScore = (reqRatio * 75) + (prefRatio * 25);
  
  // Format check adjustments
  let formatScore = 0;
  const tips = [];
  
  if (normalizedResume.length < 100) {
    tips.push("Your resume is very short. Expand it to include job experience, projects, and a professional summary.");
    baseScore = Math.max(10, baseScore - 30);
  } else {
    formatScore += 10; // good length
  }

  // Check for section headers (experience, projects, skills, education)
  const hasExperience = /experience|employment|history|work/i.test(normalizedResume);
  const hasSkills = /skills|technologies|proficiencies/i.test(normalizedResume);
  const hasProjects = /projects|portfolio/i.test(normalizedResume);

  if (!hasExperience) tips.push("Missing a clear 'Work Experience' or 'Employment History' section header.");
  if (!hasSkills) tips.push("Missing a dedicated 'Skills' section. Adding one helps ATS parsers extract your tech stack.");
  if (!hasProjects) tips.push("Consider adding a 'Projects' section to showcase practical applications of your skills.");

  // Add keyword tips
  if (missing.length > 0) {
    tips.push(`ATS scanners seek core keywords. Integrate missing skills: ${missing.slice(0, 4).join(", ")} directly into your experience bullets.`);
  }

  // Bullet phrasing optimizations
  const optimizedPhrases = [
    {
      original: "worked with react and javascript to build features",
      suggested: "Architected responsive UI components using React, TypeScript, and state-management utilities to improve page load speed."
    },
    {
      original: "was responsible for backend and databases",
      suggested: "Engineered scalable REST APIs using Node.js/Express and optimized SQL query execution times on PostgreSQL database schemas."
    },
    {
      original: "helped deployment and cicd pipelines",
      suggested: "Streamlined infrastructure provisioning with Terraform and established automated CI/CD deployment pipelines using Docker."
    }
  ];

  const atsScore = Math.min(100, Math.round(baseScore + (hasExperience ? 5 : 0) + (hasSkills ? 5 : 0)));

  res.json({
    atsScore,
    matchedKeywords: matched,
    missingKeywords: missing,
    tips: tips.length > 0 ? tips : ["Great job! Your resume aligns highly with the job structure and keywords."],
    optimizedPhrases: optimizedPhrases.filter(phrase => 
      // suggest frontend phrases if job is frontend, backend if backend, etc.
      job.title.toLowerCase().includes("frontend") && phrase.original.includes("react") ||
      job.title.toLowerCase().includes("backend") && phrase.original.includes("backend") ||
      job.title.toLowerCase().includes("devops") && phrase.original.includes("deployment") ||
      allJobSkills.some(s => phrase.suggested.toLowerCase().includes(s.toLowerCase()))
    )
  });
});

export default router;
