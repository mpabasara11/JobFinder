// Duplicated matching logic for zero-config client-side standalone execution fallback
export function normalize(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s.+#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CATEGORIES = {
  frontend: ["frontend", "front end", "client side", "ui", "ux", "react", "vue", "angular", "html", "css", "javascript"],
  backend: ["backend", "back end", "server side", "api", "node", "python", "go", "golang", "java", "spring", "c#", "dotnet", "ruby", "php"],
  fullstack: ["fullstack", "full stack", "web developer", "software engineer"],
  devops: ["devops", "cloud", "sre", "infrastructure", "kubernetes", "docker", "aws", "azure", "gcp", "terraform", "ci/cd"],
  data: ["data", "science", "scientist", "analyst", "analytics", "machine learning", "ml", "ai", "deep learning", "python", "pytorch", "tensorflow"],
  mobile: ["mobile", "ios", "android", "swift", "kotlin", "react native", "flutter"],
  product: ["product manager", "project manager", "scrum", "agile", "roadmapping", "product owner"],
  qa: ["qa", "quality assurance", "testing", "automation", "selenium", "cypress", "playwright"]
};

const GENERIC_WORDS = ["engineer", "developer", "software", "senior", "junior", "lead", "mid", "intern", "staff", "associate", "specialist", "expert", "ii", "iii", "sr", "jr"];

export function calculateTitleScore(userTitle, jobTitle) {
  const u = normalize(userTitle);
  const j = normalize(jobTitle);

  if (!u || !j) return 0;
  if (u === j || j.includes(u) || u.includes(j)) return 1.0;

  const uTokens = u.split(" ");
  const jTokens = j.split(" ");

  const uCoreTokens = uTokens.filter(t => !GENERIC_WORDS.includes(t) && t.length > 1);
  const jCoreTokens = jTokens.filter(t => !GENERIC_WORDS.includes(t) && t.length > 1);

  if (uCoreTokens.length > 0 && jCoreTokens.length > 0) {
    let overlapCount = 0;
    uCoreTokens.forEach(token => {
      if (jCoreTokens.includes(token)) {
        overlapCount++;
      }
    });

    const tokenScore = overlapCount / Math.min(uCoreTokens.length, jCoreTokens.length);
    if (tokenScore > 0) return tokenScore;
  }

  let uCats = [];
  let jCats = [];
  for (const [cat, keywords] of Object.entries(CATEGORIES)) {
    if (keywords.some(kw => u.includes(kw))) uCats.push(cat);
    if (keywords.some(kw => j.includes(kw))) jCats.push(cat);
  }

  const shared = uCats.filter(cat => jCats.includes(cat));
  if (shared.length > 0) return 0.8;

  let generalOverlap = 0;
  uTokens.forEach(t => {
    if (jTokens.includes(t) && t.length > 2) generalOverlap++;
  });
  if (generalOverlap > 0) return 0.3;

  return 0.0;
}

const LEARNING_RESOURCES = {
  react: { name: "React Official Docs", url: "https://react.dev/learn" },
  typescript: { name: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/" },
  javascript: { name: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
  node: { name: "Node.js Guides", url: "https://nodejs.org/en/docs/" },
  express: { name: "Express Documentation", url: "https://expressjs.com/" },
  postgresql: { name: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com/" },
  sql: { name: "SQL Tutorial (W3Schools)", url: "https://www.w3schools.com/sql/" },
  docker: { name: "Docker Getting Started", url: "https://docs.docker.com/get-started/" },
  kubernetes: { name: "Kubernetes Basics", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/" },
  aws: { name: "AWS Cloud Practitioner Training", url: "https://aws.amazon.com/training/" },
  terraform: { name: "Terraform Tutorials", url: "https://developer.hashicorp.com/terraform/tutorials" },
  python: { name: "Python Documentation", url: "https://docs.python.org/3/tutorial/" }
};

export function getResourceForSkill(skillName) {
  const norm = normalize(skillName);
  if (LEARNING_RESOURCES[norm]) return LEARNING_RESOURCES[norm];
  for (const [key, val] of Object.entries(LEARNING_RESOURCES)) {
    if (norm.includes(key) || key.includes(norm)) return val;
  }
  return {
    name: `${skillName} Tutorial`,
    url: `https://www.google.com/search?q=learn+${encodeURIComponent(skillName)}+programming`
  };
}

export function matchJob(job, userTitle, userSkillsList) {
  const normalizedUserSkills = userSkillsList.map(s => normalize(s)).filter(Boolean);
  const titleScore = userTitle ? calculateTitleScore(userTitle, job.title) : 1.0;

  const jobReq = job.requiredSkills || [];
  const jobPref = job.preferredSkills || [];

  const matchedReq = jobReq.filter(s => normalizedUserSkills.includes(normalize(s)));
  const matchedPref = jobPref.filter(s => normalizedUserSkills.includes(normalize(s)));

  const missingReq = jobReq.filter(s => !normalizedUserSkills.includes(normalize(s)));
  const missingPref = jobPref.filter(s => !normalizedUserSkills.includes(normalize(s)));

  const reqScore = jobReq.length > 0 ? (matchedReq.length / jobReq.length) : 1.0;
  const prefScore = jobPref.length > 0 ? (matchedPref.length / jobPref.length) : 1.0;

  let skillScore = 0;
  if (jobReq.length > 0 && jobPref.length > 0) {
    skillScore = (reqScore * 0.75) + (prefScore * 0.25);
  } else if (jobReq.length > 0) {
    skillScore = reqScore;
  } else if (jobPref.length > 0) {
    skillScore = prefScore;
  } else {
    skillScore = 1.0;
  }

  let overallScore = userTitle ? ((titleScore * 0.3) + (skillScore * 0.7)) : skillScore;
  const matchPercentage = Math.round(overallScore * 100);

  const missingSkillsAnalysis = [
    ...missingReq.map(skill => ({ skill, type: "Required", ...getResourceForSkill(skill) })),
    ...missingPref.map(skill => ({ skill, type: "Preferred", ...getResourceForSkill(skill) }))
  ];

  return {
    jobId: job.id,
    titleScore: Math.round(titleScore * 100),
    skillScore: Math.round(skillScore * 100),
    matchPercentage,
    matchedSkills: [...matchedReq, ...matchedPref],
    missingSkills: missingSkillsAnalysis,
    reqCount: jobReq.length,
    reqMatchedCount: matchedReq.length,
    prefCount: jobPref.length,
    prefMatchedCount: matchedPref.length
  };
}
