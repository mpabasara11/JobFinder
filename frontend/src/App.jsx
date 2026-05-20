import React, { useState, useEffect, useCallback } from "react";
import { Search, Briefcase, Bookmark, Sparkles, Filter, RefreshCw, Layers, Award, CheckCircle2, CloudLightning, MapPin } from "lucide-react";
import SkillInput from "./components/SkillInput";
import JobCard from "./components/JobCard";
import JobDetailsModal from "./components/JobDetailsModal";

const BACKEND_URL = "http://localhost:5000";

export default function App() {
  // 1. Profile States (Saved in LocalStorage)
  const [profileTitle, setProfileTitle] = useState(() => {
    return localStorage.getItem("jobfinder_profile_title") || "Frontend Developer";
  });
  const [profileSkills, setProfileSkills] = useState(() => {
    const saved = localStorage.getItem("jobfinder_profile_skills");
    return saved ? JSON.parse(saved) : ["React", "JavaScript", "CSS3", "HTML5"];
  });

  // 2. Search States
  const [searchTitle, setSearchTitle] = useState(profileTitle);
  const [searchSkills, setSearchSkills] = useState(profileSkills);
  const [searchLocation, setSearchLocation] = useState("");
  
  // 3. Application Data States
  const [jobs, setJobs] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [viewBookmarksOnly, setViewBookmarksOnly] = useState(false);
  
  // 4. Bookmarks (Saved in LocalStorage)
  const [bookmarks, setBookmarks] = useState(() => {
    const saved = localStorage.getItem("jobfinder_bookmarks");
    return saved ? JSON.parse(saved) : [];
  });

  // Persist Profile & Bookmarks to LocalStorage
  useEffect(() => {
    localStorage.setItem("jobfinder_profile_title", profileTitle);
  }, [profileTitle]);

  useEffect(() => {
    localStorage.setItem("jobfinder_profile_skills", JSON.stringify(profileSkills));
  }, [profileSkills]);

  useEffect(() => {
    localStorage.setItem("jobfinder_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Sync Search Inputs with Profile
  const handleSyncWithProfile = () => {
    setSearchTitle(profileTitle);
    setSearchSkills([...profileSkills]);
    setSearchLocation("");
  };

  // Perform Job Search API call
  const handleSearch = useCallback(async (title = searchTitle, skillsList = searchSkills, location = searchLocation) => {
    setIsSearching(true);
    try {
      const skillsQuery = skillsList.join(",");
      const response = await fetch(
        `${BACKEND_URL}/api/jobs/search?title=${encodeURIComponent(title)}&skills=${encodeURIComponent(skillsQuery)}&location=${encodeURIComponent(location)}`
      );
      if (!response.ok) throw new Error("Search request failed");
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error("Error fetching jobs from search API:", err);
      // Let's create local mock fallback calculations if Express backend is not running yet
      // This ensures the UI is fully interactive and functional even in standalone environments
      simulateLocalSearch(title, skillsList, location);
    } finally {
      setIsSearching(false);
    }
  }, [searchTitle, searchSkills, searchLocation]);

  // Fallback engine if backend is offline
  const simulateLocalSearch = async (title, skillsList, location) => {
    const { mockJobs } = await import("./mockLocalData.js");
    const { matchJob, normalize } = await import("./mockLocalMatch.js");

    let matchedList = mockJobs.map(job => {
      const matchResults = matchJob(job, title, skillsList);
      return {
        ...job,
        match: matchResults
      };
    });

    // Filter by location
    if (location.trim()) {
      const normLoc = normalize(location);
      matchedList = matchedList.filter(job => 
        normalize(job.location).includes(normLoc)
      );
    }

    matchedList.sort((a, b) => {
      if (b.match.matchPercentage !== a.match.matchPercentage) {
        return b.match.matchPercentage - a.match.matchPercentage;
      }
      return new Date(b.postedDate) - new Date(a.postedDate);
    });

    setJobs(matchedList);
  };

  // Run initial search on mount
  useEffect(() => {
    handleSearch(profileTitle, profileSkills, "");
  }, []);

  const handleToggleBookmark = (jobId) => {
    if (bookmarks.includes(jobId)) {
      setBookmarks(bookmarks.filter(id => id !== jobId));
    } else {
      setBookmarks([...bookmarks, jobId]);
    }
  };

  // Filter jobs based on whether bookmarks are active
  const filteredJobs = viewBookmarksOnly 
    ? jobs.filter(job => bookmarks.includes(job.id))
    : jobs;

  // Calculate statistics
  const bookmarkedJobsList = jobs.filter(j => bookmarks.includes(j.id));
  const avgMatchScore = jobs.length > 0 
    ? Math.round(jobs.reduce((sum, j) => sum + (j.match ? j.match.matchPercentage : 0), 0) / jobs.length)
    : 0;
  
  const highMatchJobsCount = jobs.filter(j => j.match && j.match.matchPercentage >= 80).length;

  return (
    <div className="app-container">
      
      {/* SIDEBAR: Profile and Filters */}
      <aside 
        style={{
          width: "var(--sidebar-width)",
          background: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border-color)",
          padding: "2rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "2rem",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          zIndex: 10,
          flexShrink: 0
        }}
      >
        {/* App Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{
            background: "var(--accent-grad)",
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "var(--shadow-glow)"
          }}>
            <CloudLightning size={22} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.3rem", fontWeight: "800", color: "white", lineHeight: "1.1" }}>JobRadar</h1>
            <span style={{ fontSize: "0.7rem", color: "var(--secondary)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Smart Skill Matcher
            </span>
          </div>
        </div>

        {/* User Profile Config */}
        <div className="glass-panel" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "0.5rem" }}>
            <h3 style={{ fontSize: "0.95rem", color: "white", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Sparkles size={15} style={{ color: "var(--primary)" }} />
              Candidate Profile
            </h3>
          </div>

          {/* Current Job Title */}
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
              CURRENT / TARGET TITLE
            </label>
            <input
              type="text"
              value={profileTitle}
              onChange={(e) => setProfileTitle(e.target.value)}
              className="input-field"
              placeholder="e.g. Frontend Developer"
            />
          </div>

          {/* Skills tags */}
          <SkillInput 
            skills={profileSkills} 
            onChange={setProfileSkills} 
          />

          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic", lineHeight: "1.3" }}>
            Updating your profile elements automatically refreshes your background profile metrics.
          </div>
        </div>

        {/* Global Statistics */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "700", letterSpacing: "0.02em" }}>
            MATCH METRICS
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div style={{ padding: "0.85rem", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Avg. Match</div>
              <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "white", marginTop: "0.2rem" }}>
                {avgMatchScore}%
              </div>
            </div>
            
            <div style={{ padding: "0.85rem", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>High Matches</div>
              <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--success)", marginTop: "0.2rem" }}>
                {highMatchJobsCount}
              </div>
            </div>
          </div>
        </div>

        {/* Toggle Bookmarks */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <button
            onClick={() => setViewBookmarksOnly(!viewBookmarksOnly)}
            className="btn"
            style={{
              width: "100%",
              justifyContent: "flex-start",
              fontSize: "0.85rem",
              padding: "0.7rem 1rem",
              backgroundColor: viewBookmarksOnly ? "rgba(245, 158, 11, 0.08)" : "transparent",
              color: viewBookmarksOnly ? "var(--warning)" : "var(--text-secondary)",
              borderColor: viewBookmarksOnly ? "rgba(245, 158, 11, 0.2)" : "rgba(255,255,255,0.05)",
              borderWidth: "1px",
              borderStyle: "solid"
            }}
          >
            <Bookmark size={15} fill={viewBookmarksOnly ? "var(--warning)" : "none"} />
            <span>Saved Jobs Only ({bookmarks.length})</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main-content" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        
        {/* Header Title */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "800", color: "white", letterSpacing: "-0.02em" }}>
              Explore Matching Positions
            </h2>
            <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>
              Find roles configured specifically around your technical profiles.
            </p>
          </div>
        </header>

        {/* Search Panel */}
        <section className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {/* Title search */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>JOB TITLE SEARCH</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  value={searchTitle}
                  onChange={(e) => setSearchTitle(e.target.value)}
                  className="input-field"
                  placeholder="Search titles..."
                  style={{ paddingLeft: "2.5rem" }}
                />
                <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              </div>
            </div>

            {/* Skills search (Simple text list display, syncing from profiles) */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>SKILLS FILTER (COMMA SEPARATED)</label>
              <input
                type="text"
                value={searchSkills.join(", ")}
                onChange={(e) => setSearchSkills(e.target.value.split(",").map(s => s.trim()))}
                className="input-field"
                placeholder="React, CSS, Node..."
              />
            </div>

            {/* Location search */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600" }}>LOCATION FILTER</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Remote, San Francisco..."
                  style={{ paddingLeft: "2.5rem" }}
                />
                <MapPin size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
            <button
              onClick={handleSyncWithProfile}
              className="btn btn-secondary"
              style={{ padding: "0.55rem 1rem", fontSize: "0.8rem" }}
            >
              <Layers size={14} />
              Sync with Profile
            </button>

            <button
              onClick={() => handleSearch(searchTitle, searchSkills, searchLocation)}
              disabled={isSearching}
              className="btn btn-primary"
              style={{ padding: "0.65rem 1.75rem", fontSize: "0.85rem" }}
            >
              {isSearching ? (
                <>
                  <RefreshCw size={15} className="animate-spin" style={{ animation: "spin 1.5s linear infinite" }} />
                  Matching...
                </>
              ) : (
                <>
                  <Search size={15} />
                  Find Jobs
                </>
              )}
            </button>
          </div>
        </section>

        {/* Main Grid: Job Cards */}
        <section>
          {isSearching ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", gap: "1rem" }}>
              <RefreshCw size={32} className="animate-spin" style={{ animation: "spin 1.5s linear infinite", color: "var(--primary)" }} />
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Calculating skill overlap match profiles...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "350px",
              padding: "2rem",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.01)",
              border: "1px dashed rgba(255,255,255,0.06)",
              textAlign: "center"
            }}>
              <Briefcase size={40} style={{ color: "var(--text-muted)", marginBottom: "1rem" }} />
              <h3 style={{ color: "white", fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.3rem" }}>No matching jobs found</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", maxWidth: "400px", lineHeight: "1.4" }}>
                {viewBookmarksOnly 
                  ? "You haven't bookmarked any jobs matching this query yet. Try clicking the bookmark icons on job listings!"
                  : "We couldn't find any job matches. Adjust your search title or try adding additional skill keywords to expand alignment."}
              </p>
              {viewBookmarksOnly && (
                <button
                  onClick={() => setViewBookmarksOnly(false)}
                  className="btn btn-secondary"
                  style={{ marginTop: "1rem", padding: "0.5rem 1rem", fontSize: "0.8rem" }}
                >
                  View All Listings
                </button>
              )}
            </div>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1.5rem"
            }}>
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onSelect={setSelectedJob}
                  isBookmarked={bookmarks.includes(job.id)}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* CONDITIONAL DETAILS DIALOG */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          backendUrl={BACKEND_URL}
        />
      )}

    </div>
  );
}
