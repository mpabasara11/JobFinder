import React, { useState, useEffect } from "react";
import { X, CheckCircle2, AlertCircle, FileText, Compass, HelpCircle, Briefcase, MapPin, DollarSign, ExternalLink, RefreshCw, Send, Check } from "lucide-react";

export default function JobDetailsModal({ job, onClose, backendUrl }) {
  const [activeTab, setActiveTab] = useState("match"); // "match", "resume", "interview"
  const { title, company, location, type, salaryRange, requiredSkills, preferredSkills, description, match, url } = job;

  // Resume Optimizer States
  const [resumeText, setResumeText] = useState("");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState(null);

  // Interview Coach States
  const [userDraftAnswer, setUserDraftAnswer] = useState("");
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState(0);
  const [revealedHintIdx, setRevealedHintIdx] = useState(null);
  
  // Custom generated interview questions based on job requirements
  const interviewQuestions = [
    {
      q: `How do you handle state management and performance tuning when working with ${requiredSkills[0] || "React"} in a large application?`,
      hint: `Mention specific patterns (e.g. custom hooks, context slice, Redux) and rendering optimizations (useMemo, useCallback, virtualized lists).`,
      keywords: [requiredSkills[0] || "React", "virtualization", "hooks", "memoization"]
    },
    {
      q: `Walk me through a project where you successfully implemented ${requiredSkills[1] || requiredSkills[0] || "APIs"} to resolve a scaling or performance challenge.`,
      hint: `Use the STAR method: Situation (describe the scale), Task, Action (integrating the stack), and quantitative Result (e.g. 'reduced latency by 30%').`,
      keywords: ["REST", "database index", "JSON", "optimization"]
    },
    {
      q: `Why do you want to join ${company} as a ${title}, and how do your current skills align with our engineering guidelines?`,
      hint: `Refer to their tech stack, show enthusiasm for their industry, and mention how your experience with ${requiredSkills.slice(0, 3).join(", ")} makes you productive from day one.`,
      keywords: [company, "alignment", "ownership", "production"]
    }
  ];

  // Reset states when changing jobs
  useEffect(() => {
    setActiveTab("match");
    setResumeText("");
    setOptimizationResult(null);
    setSelectedQuestionIdx(0);
    setRevealedHintIdx(null);
  }, [job]);

  const handleRunOptimizer = async () => {
    if (!resumeText.trim()) return;
    setIsOptimizing(true);
    try {
      const res = await fetch(`${backendUrl}/api/jobs/${job.id}/optimize-resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText })
      });
      const data = await res.json();
      setOptimizationResult(data);
    } catch (err) {
      console.error("Error optimizing resume:", err);
      // Fallback local calculation
      simulateLocalOptimization();
    } finally {
      setIsOptimizing(false);
    }
  };

  const simulateLocalOptimization = () => {
    // Basic local calculation if server is down or returns error
    const resumeWords = resumeText.toLowerCase();
    const allSkills = [...requiredSkills, ...preferredSkills];
    const matched = allSkills.filter(s => resumeWords.includes(s.toLowerCase()));
    const missing = allSkills.filter(s => !resumeWords.includes(s.toLowerCase()));
    const score = Math.round((matched.length / allSkills.length) * 100);

    setOptimizationResult({
      atsScore: Math.max(30, score),
      matchedKeywords: matched,
      missingKeywords: missing,
      tips: [
        "Include quantitative details for your past experiences.",
        "Include more concrete details on projects utilizing required stack.",
        missing.length > 0 ? `Explicitly add missing keywords: ${missing.slice(0,3).join(", ")}.` : "Resume is well-structured."
      ],
      optimizedPhrases: [
        {
          original: "worked on frontend",
          suggested: `Architected responsive client application structures in ${requiredSkills[0] || "React"} improving user retention.`
        }
      ]
    });
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(3, 7, 18, 0.8)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
      padding: "1.5rem"
    }}>
      <div 
        className="glass-panel animate-fade-in"
        style={{
          width: "100%",
          maxWidth: "960px",
          height: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "rgba(10, 15, 27, 0.98)",
          borderColor: "rgba(255, 255, 255, 0.12)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)"
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: "1.5rem 2rem",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
              <span className="badge badge-success" style={{ fontSize: "0.65rem", padding: "0.15rem 0.50rem" }}>
                {match ? match.matchPercentage : 0}% Match
              </span>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{type}</span>
            </div>
            <h2 style={{ fontSize: "1.4rem", fontWeight: "800", color: "white" }}>{title}</h2>
            <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", fontWeight: "500", marginTop: "0.1rem" }}>
              {company} &bull; <span style={{ color: "var(--text-muted)" }}>{location}</span>
            </p>
          </div>

          <button 
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              padding: "8px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "var(--transition-smooth)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.15)";
              e.currentTarget.style.color = "var(--danger)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          background: "rgba(255, 255, 255, 0.01)"
        }}>
          <button 
            onClick={() => setActiveTab("match")}
            style={{
              flex: 1,
              padding: "1rem",
              background: "none",
              border: "none",
              borderBottom: activeTab === "match" ? "2px solid var(--primary)" : "2px solid transparent",
              color: activeTab === "match" ? "white" : "var(--text-secondary)",
              fontWeight: "600",
              fontSize: "0.9rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              transition: "var(--transition-smooth)"
            }}
          >
            <Compass size={16} />
            Match & Gap Analysis
          </button>
          <button 
            onClick={() => setActiveTab("resume")}
            style={{
              flex: 1,
              padding: "1rem",
              background: "none",
              border: "none",
              borderBottom: activeTab === "resume" ? "2px solid var(--primary)" : "2px solid transparent",
              color: activeTab === "resume" ? "white" : "var(--text-secondary)",
              fontWeight: "600",
              fontSize: "0.9rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              transition: "var(--transition-smooth)"
            }}
          >
            <FileText size={16} />
            Resume Optimizer
          </button>
          <button 
            onClick={() => setActiveTab("interview")}
            style={{
              flex: 1,
              padding: "1rem",
              background: "none",
              border: "none",
              borderBottom: activeTab === "interview" ? "2px solid var(--primary)" : "2px solid transparent",
              color: activeTab === "interview" ? "white" : "var(--text-secondary)",
              fontWeight: "600",
              fontSize: "0.9rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              transition: "var(--transition-smooth)"
            }}
          >
            <HelpCircle size={16} />
            Interview Prep Coach
          </button>
        </div>

        {/* Modal Body (Scrollable Container) */}
        <div style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
          
          {/* TAB 1: MATCH & GAP ANALYSIS */}
          {activeTab === "match" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="animate-fade-in">
              {/* Job Info Grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem",
                padding: "1.25rem",
                background: "rgba(255,255,255,0.02)",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.05)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <DollarSign size={18} style={{ color: "var(--success)" }} />
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase" }}>SALARY RANGE</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "white" }}>{salaryRange}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <MapPin size={18} style={{ color: "var(--primary)" }} />
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase" }}>LOCATION</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "white" }}>{location}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Briefcase size={18} style={{ color: "var(--secondary)" }} />
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase" }}>ROLE TYPE</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "600", color: "white" }}>{type}</div>
                  </div>
                </div>
              </div>

              {/* Skills Analysis Side-by-Side */}
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "white", marginBottom: "1rem" }}>Skills Alignment Breakdown</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  {/* Matched Skills */}
                  <div style={{
                    padding: "1.25rem",
                    borderRadius: "12px",
                    background: "rgba(16, 185, 129, 0.03)",
                    border: "1px solid rgba(16, 185, 129, 0.15)"
                  }}>
                    <h4 style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", color: "var(--success)", fontWeight: "700", marginBottom: "0.75rem" }}>
                      <CheckCircle2 size={16} />
                      Matched Skills ({match ? match.matchedSkills.length : 0})
                    </h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      {match && match.matchedSkills.map((s, idx) => (
                        <span key={idx} className="badge badge-success" style={{ textTransform: "none", letterSpacing: "normal" }}>{s}</span>
                      ))}
                      {(!match || match.matchedSkills.length === 0) && (
                        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic" }}>No skills match your profile.</div>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills / Gaps */}
                  <div style={{
                    padding: "1.25rem",
                    borderRadius: "12px",
                    background: "rgba(245, 158, 11, 0.03)",
                    border: "1px solid rgba(245, 158, 11, 0.15)"
                  }}>
                    <h4 style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", color: "var(--warning)", fontWeight: "700", marginBottom: "0.75rem" }}>
                      <AlertCircle size={16} />
                      Target Skill Gaps ({match ? match.missingSkills.length : 0})
                    </h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      {match && match.missingSkills.map((gap, idx) => (
                        <span key={idx} className="badge badge-warning" style={{ textTransform: "none", letterSpacing: "normal" }}>
                          {gap.skill} ({gap.type})
                        </span>
                      ))}
                      {(!match || match.missingSkills.length === 0) && (
                        <div style={{ fontSize: "0.85rem", color: "var(--success)", fontWeight: "600" }}> 🎉 You meet 100% of the skills requirements!</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Career Gap & Learning Resources Plan */}
              {match && match.missingSkills.length > 0 && (
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "white", marginBottom: "0.85rem" }}>Recommended Learning Paths</h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                    We've generated specialized resources to help you bridge your skill gaps for this specific position:
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {match.missingSkills.map((gap, idx) => (
                      <div 
                        key={idx} 
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.85rem 1.25rem",
                          borderRadius: "10px",
                          background: "rgba(255, 255, 255, 0.02)",
                          border: "1px solid rgba(255, 255, 255, 0.05)"
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: "700", fontSize: "0.9rem", color: "white" }}>{gap.skill}</span>
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>({gap.type} requirement)</span>
                        </div>
                        <a 
                          href={gap.url} 
                          target="_blank" 
                          rel="noreferrer"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.3rem",
                            fontSize: "0.8rem",
                            color: "var(--primary)",
                            textDecoration: "none",
                            fontWeight: "600"
                          }}
                          onMouseEnter={(e) => e.target.style.color = "white"}
                          onMouseLeave={(e) => e.target.style.color = "var(--primary)"}
                        >
                          {gap.name}
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "white", marginBottom: "0.75rem" }}>Role Description</h3>
                <div style={{
                  fontSize: "0.9rem",
                  color: "var(--text-secondary)",
                  lineHeight: "1.6",
                  whiteSpace: "pre-wrap"
                }}>
                  {description}
                </div>
              </div>

              {url && (
                <div style={{ marginTop: "1rem" }}>
                  <a 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-primary"
                    style={{ textDecoration: "none" }}
                  >
                    Apply on Employer Website
                    <ExternalLink size={15} />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: RESUME OPTIMIZER */}
          {activeTab === "resume" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="animate-fade-in">
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "white", marginBottom: "0.4rem" }}>ATS Resume Optimization</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Paste your resume text below to scan it against the job description. Our system calculates an ATS match score and provides exact keyword suggestions.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your plain-text resume here..."
                  style={{
                    width: "100%",
                    height: "150px",
                    background: "rgba(17, 25, 40, 0.4)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "10px",
                    color: "var(--text-primary)",
                    padding: "1rem",
                    fontFamily: "monospace",
                    fontSize: "0.85rem",
                    resize: "none"
                  }}
                />
                <button
                  onClick={handleRunOptimizer}
                  disabled={isOptimizing || !resumeText.trim()}
                  className="btn btn-primary"
                  style={{ alignSelf: "flex-end", padding: "0.65rem 1.25rem", opacity: !resumeText.trim() ? 0.5 : 1 }}
                >
                  {isOptimizing ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" style={{ animation: "spin 1.5s linear infinite" }} />
                      Analyzing Resume...
                    </>
                  ) : (
                    <>
                      <FileText size={16} />
                      Scan & Optimize Resume
                    </>
                  )}
                </button>
              </div>

              {/* Optimization Results */}
              {optimizationResult && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", marginTop: "1rem" }} className="animate-fade-in">
                  
                  {/* Score banner */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.5rem",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.06)"
                  }}>
                    {/* Score circle */}
                    <div style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: "50%",
                      border: `4px solid ${optimizationResult.atsScore >= 80 ? "var(--success)" : optimizationResult.atsScore >= 50 ? "var(--warning)" : "var(--danger)"}`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>
                      <span style={{ fontSize: "1.3rem", fontWeight: "800", color: "white" }}>{optimizationResult.atsScore}%</span>
                      <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontWeight: "700" }}>ATS MATCH</span>
                    </div>

                    <div>
                      <h4 style={{ fontWeight: "700", fontSize: "1.05rem", color: "white", marginBottom: "0.25rem" }}>
                        {optimizationResult.atsScore >= 80 ? "Excellent Keyword Density!" : optimizationResult.atsScore >= 50 ? "Moderate Alignment - Needs Tweak" : "Low Keyword Overlap"}
                      </h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        {optimizationResult.atsScore >= 80 
                          ? "Your resume has high keyword alignment. Ready to apply!" 
                          : "ATS filters may reject your resume. We recommend adding the missing keywords and applying formatting tips below."}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                    {/* Keyword Match Stats */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <div style={{ fontSize: "0.9rem", fontWeight: "700", color: "white" }}>Keyword Audit</div>
                      
                      <div style={{ padding: "1rem", borderRadius: "10px", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)" }}>
                        <div style={{ fontSize: "0.8rem", color: "var(--success)", fontWeight: "700", marginBottom: "0.4rem" }}>Found Keywords:</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                          {optimizationResult.matchedKeywords.map((kw, idx) => (
                            <span key={idx} className="badge badge-success" style={{ fontSize: "0.65rem", textTransform: "none" }}>{kw}</span>
                          ))}
                          {optimizationResult.matchedKeywords.length === 0 && (
                            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>None found in your resume text.</span>
                          )}
                        </div>
                      </div>

                      <div style={{ padding: "1rem", borderRadius: "10px", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)" }}>
                        <div style={{ fontSize: "0.8rem", color: "var(--warning)", fontWeight: "700", marginBottom: "0.4rem" }}>Missing Keywords (Add these!):</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                          {optimizationResult.missingKeywords.map((kw, idx) => (
                            <span key={idx} className="badge badge-warning" style={{ fontSize: "0.65rem", textTransform: "none" }}>{kw}</span>
                          ))}
                          {optimizationResult.missingKeywords.length === 0 && (
                            <span style={{ fontSize: "0.75rem", color: "var(--success)" }}>All core keywords matching!</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ATS Checklist & Bullet Improvements */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div style={{ fontSize: "0.9rem", fontWeight: "700", color: "white" }}>Formatting & ATS Guidelines</div>
                      
                      <ul style={{ paddingLeft: "1.2rem", fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {optimizationResult.tips.map((tip, idx) => (
                          <li key={idx} style={{ lineHeight: "1.4" }}>{tip}</li>
                        ))}
                      </ul>

                      {optimizationResult.optimizedPhrases && optimizationResult.optimizedPhrases.length > 0 && (
                        <div style={{ marginTop: "0.5rem" }}>
                          <div style={{ fontSize: "0.85rem", fontWeight: "700", color: "white", marginBottom: "0.5rem" }}>Suggested Bullet Optimizations:</div>
                          {optimizationResult.optimizedPhrases.map((phrase, idx) => (
                            <div key={idx} style={{
                              padding: "0.75rem",
                              borderRadius: "8px",
                              background: "rgba(139, 92, 246, 0.03)",
                              border: "1px solid rgba(139, 92, 246, 0.1)",
                              fontSize: "0.75rem",
                              marginBottom: "0.5rem"
                            }}>
                              <div style={{ color: "var(--text-muted)", textDecoration: "line-through", marginBottom: "0.2rem" }}>
                                "{phrase.original}"
                              </div>
                              <div style={{ color: "#c084fc", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                <Check size={12} /> "{phrase.suggested}"
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 3: INTERVIEW PREP COACH */}
          {activeTab === "interview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="animate-fade-in">
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "white", marginBottom: "0.4rem" }}>Simulated Interview Prep</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Prepare for your technical interviews with custom questions based on the {company} requirements. Draft your answers to see if you hit the correct core keywords.
                </p>
              </div>

              {/* Question Selection */}
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {interviewQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedQuestionIdx(idx);
                      setUserDraftAnswer("");
                      setRevealedHintIdx(null);
                    }}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: "0.6rem",
                      fontSize: "0.8rem",
                      borderRadius: "8px",
                      backgroundColor: selectedQuestionIdx === idx ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.02)",
                      border: selectedQuestionIdx === idx ? "1px solid var(--primary)" : "1px solid rgba(255,255,255,0.05)",
                      color: selectedQuestionIdx === idx ? "white" : "var(--text-secondary)"
                    }}
                  >
                    Question {idx + 1}
                  </button>
                ))}
              </div>

              {/* Display Question Box */}
              <div style={{
                padding: "1.25rem",
                borderRadius: "12px",
                background: "rgba(139, 92, 246, 0.03)",
                border: "1px solid rgba(139, 92, 246, 0.15)",
                fontSize: "0.95rem",
                fontWeight: "600",
                lineHeight: "1.4",
                color: "white"
              }}>
                "{interviewQuestions[selectedQuestionIdx].q}"
              </div>

              {/* Draft Box */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: "600", color: "var(--text-secondary)" }}>Your Answer Draft:</label>
                  <button
                    onClick={() => setRevealedHintIdx(revealedHintIdx === selectedQuestionIdx ? null : selectedQuestionIdx)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--primary)",
                      fontSize: "0.75rem",
                      fontWeight: "700",
                      cursor: "pointer"
                    }}
                  >
                    {revealedHintIdx === selectedQuestionIdx ? "Hide Coaching Hint" : "Reveal Answer Hint"}
                  </button>
                </div>

                {revealedHintIdx === selectedQuestionIdx && (
                  <div style={{
                    padding: "0.75rem 1rem",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px dashed rgba(255, 255, 255, 0.1)",
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                    lineHeight: "1.4"
                  }}>
                    <strong>Coach Tip:</strong> {interviewQuestions[selectedQuestionIdx].hint}
                  </div>
                )}

                <textarea
                  value={userDraftAnswer}
                  onChange={(e) => setUserDraftAnswer(e.target.value)}
                  placeholder="Type or draft your practice answer response here..."
                  style={{
                    width: "100%",
                    height: "120px",
                    background: "rgba(17, 25, 40, 0.4)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "10px",
                    color: "var(--text-primary)",
                    padding: "1rem",
                    fontSize: "0.85rem",
                    resize: "none"
                  }}
                />
              </div>

              {/* Keyword Score Check */}
              {userDraftAnswer.trim().length > 0 && (
                <div style={{
                  padding: "1rem",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,0.01)",
                  border: "1px solid rgba(255,255,255,0.04)"
                }} className="animate-fade-in">
                  <div style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                    Recommended concepts to mention:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {interviewQuestions[selectedQuestionIdx].keywords.map((kw, idx) => {
                      const mentioned = userDraftAnswer.toLowerCase().includes(kw.toLowerCase());
                      return (
                        <span 
                          key={idx}
                          className="badge"
                          style={{
                            background: mentioned ? "rgba(16, 185, 129, 0.12)" : "rgba(255,255,255,0.03)",
                            color: mentioned ? "var(--success)" : "var(--text-muted)",
                            border: mentioned ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(255,255,255,0.06)",
                            textTransform: "none",
                            fontSize: "0.75rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px"
                          }}
                        >
                          {mentioned && <Check size={11} />}
                          {kw}
                        </span>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.6rem" }}>
                    Include these terms in your explanation to demonstrate depth and pass technical screen reviews.
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
