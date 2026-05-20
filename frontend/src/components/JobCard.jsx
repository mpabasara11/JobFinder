import React from "react";
import { MapPin, DollarSign, Briefcase, Bookmark, Star, ArrowRight } from "lucide-react";

export default function JobCard({ job, onSelect, isBookmarked, onToggleBookmark }) {
  const { title, company, location, type, salaryRange, requiredSkills, preferredSkills, match } = job;
  const matchPct = match ? match.matchPercentage : 0;
  
  // Decide color palette based on match rate
  let statusColor = "var(--danger)";
  let statusGlow = "var(--danger-glow)";
  let statusShadow = "var(--shadow-danger)";
  let badgeClass = "badge-danger";

  if (matchPct >= 80) {
    statusColor = "var(--success)";
    statusGlow = "var(--success-glow)";
    statusShadow = "var(--shadow-success)";
    badgeClass = "badge-success";
  } else if (matchPct >= 50) {
    statusColor = "var(--warning)";
    statusGlow = "var(--warning-glow)";
    statusShadow = "var(--shadow-warning)";
    badgeClass = "badge-warning";
  }

  // Circular progress specs
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (matchPct / 100) * circumference;

  return (
    <div 
      className="glass-panel animate-fade-in"
      style={{
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        position: "relative",
        overflow: "hidden"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.borderColor = "var(--border-hover)";
        e.currentTarget.style.boxShadow = "var(--shadow-glow)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = "var(--border-color)";
        e.currentTarget.style.boxShadow = "var(--shadow-lg)";
      }}
    >
      {/* Glow highlight for high matches */}
      {matchPct >= 85 && (
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: "var(--accent-grad)"
        }} />
      )}

      {/* Card Header: Company Logo, Info, Match Score */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          {/* Logo Placeholder */}
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.03)",
            display: "flex",
            alignItems: "center",
            justify: "center",
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0
          }}>
            <img 
              src={job.logo || "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=150&auto=format&fit=crop&q=60"} 
              alt={company}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60";
              }}
            />
          </div>
          <div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: "700", letterSpacing: "-0.01em", color: "white", marginBottom: "0.2rem" }}>
              {title}
            </h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>{company}</p>
          </div>
        </div>

        {/* Circular Gauge */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", flexShrink: 0 }}>
          <svg width="60" height="60" viewBox="0 0 60 60" style={{ transform: "rotate(-90deg)" }}>
            {/* Background Track */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="transparent"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="4.5"
            />
            {/* Foreground Fill */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="transparent"
              stroke={statusColor}
              strokeWidth="4.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
            />
          </svg>
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: "0.8rem",
            fontWeight: "800",
            color: "white"
          }}>
            {matchPct}%
          </div>
        </div>
      </div>

      {/* Meta tags (Location, Salary, Job Type) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.825rem", color: "var(--text-secondary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <MapPin size={14} style={{ color: "var(--primary)" }} />
          <span>{location}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <DollarSign size={14} style={{ color: "var(--success)" }} />
          <span>{salaryRange}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <Briefcase size={14} style={{ color: "var(--secondary)" }} />
          <span>{type}</span>
        </div>
      </div>

      {/* Skills summary: Show green matched, count missing */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", flex: 1 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {match && match.matchedSkills && match.matchedSkills.slice(0, 3).map((skill, idx) => (
            <span 
              key={idx}
              className="badge" 
              style={{ 
                background: "rgba(16, 185, 129, 0.08)", 
                color: "var(--success)", 
                border: "1px solid rgba(16, 185, 129, 0.2)",
                fontSize: "0.7rem",
                padding: "0.15rem 0.45rem"
              }}
            >
              {skill}
            </span>
          ))}
          {match && match.missingSkills && match.missingSkills.length > 0 && (
            <span 
              className="badge"
              style={{
                background: "rgba(255,255,255,0.03)",
                color: "var(--text-muted)",
                border: "1px solid rgba(255,255,255,0.06)",
                fontSize: "0.7rem",
                padding: "0.15rem 0.45rem"
              }}
            >
              +{match.missingSkills.length} missing
            </span>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderTop: "1px solid rgba(255, 255, 255, 0.06)",
        paddingTop: "0.85rem",
        marginTop: "auto"
      }}>
        {/* Bookmark Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(job.id);
          }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: isBookmarked ? "var(--warning)" : "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px",
            borderRadius: "8px",
            backgroundColor: isBookmarked ? "rgba(245, 158, 11, 0.08)" : "transparent",
            transition: "var(--transition-smooth)"
          }}
          onMouseEnter={(e) => {
            if (!isBookmarked) e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.03)";
          }}
          onMouseLeave={(e) => {
            if (!isBookmarked) e.currentTarget.style.color = "var(--text-muted)";
            if (!isBookmarked) e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <Bookmark size={17} fill={isBookmarked ? "var(--warning)" : "none"} />
        </button>

        {/* Details CTA */}
        <button
          onClick={() => onSelect(job)}
          className="btn"
          style={{
            padding: "0.45rem 0.95rem",
            fontSize: "0.8rem",
            borderRadius: "8px",
            backgroundColor: "rgba(139, 92, 246, 0.08)",
            color: "#c084fc",
            border: "1px solid rgba(139, 92, 246, 0.2)",
            display: "flex",
            alignItems: "center",
            gap: "0.25rem"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--primary)";
            e.currentTarget.style.color = "white";
            e.currentTarget.style.borderColor = "var(--primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(139, 92, 246, 0.08)";
            e.currentTarget.style.color = "#c084fc";
            e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.2)";
          }}
        >
          Match Details
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
