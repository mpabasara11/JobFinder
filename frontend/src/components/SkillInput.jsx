import React, { useState, useRef, useEffect } from "react";
import { X, Plus, Sparkles } from "lucide-react";

const SUGGESTED_SKILLS = [
  "React", "TypeScript", "JavaScript", "Node.js", "Express", "PostgreSQL", "MongoDB", "Python",
  "Docker", "Kubernetes", "AWS", "CSS3", "HTML5", "Tailwind CSS", "Go", "Redis", "REST APIs",
  "gRPC", "CI/CD", "Terraform", "Linux", "Figma", "UI/UX", "Swift", "Kotlin", "React Native",
  "Flutter", "SQL", "Pandas", "Scikit-Learn", "PyTorch", "TensorFlow", "Selenium", "Cypress",
  "Playwright", "Agile", "Scrum", "Jira", "Product Management", "Java", "Spring Boot", "Git"
].sort();

export default function SkillInput({ skills, onChange }) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    // Filter suggestions based on inputs
    if (inputValue.trim() === "") {
      // Show some default popular suggestions not currently in user skills
      const filtered = SUGGESTED_SKILLS.filter(s => !skills.some(userS => userS.toLowerCase() === s.toLowerCase())).slice(0, 6);
      setSuggestions(filtered);
    } else {
      const query = inputValue.toLowerCase();
      const filtered = SUGGESTED_SKILLS.filter(s => 
        s.toLowerCase().includes(query) && 
        !skills.some(userS => userS.toLowerCase() === s.toLowerCase())
      );
      setSuggestions(filtered);
    }
  }, [inputValue, skills]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addSkill = (skill) => {
    const cleaned = skill.trim();
    if (!cleaned) return;
    
    // Check duplication
    const exists = skills.some(s => s.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      onChange([...skills, cleaned]);
    }
    setInputValue("");
    setShowDropdown(false);
  };

  const removeSkill = (indexToRemove) => {
    onChange(skills.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill(inputValue);
    } else if (e.key === "," || e.key === ";") {
      e.preventDefault();
      addSkill(inputValue);
    }
  };

  return (
    <div className="skill-input-container" ref={containerRef} style={{ position: "relative" }}>
      <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "0.5rem", letterSpacing: "0.02em" }}>
        YOUR SKILLS & TECHNOLOGIES
      </label>

      {/* Selected Tags */}
      <div className="skill-tags-wrapper" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
        {skills.map((skill, index) => (
          <span 
            key={index} 
            className="skill-tag animate-fade-in"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              background: "linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)",
              border: "1px solid rgba(139, 92, 246, 0.3)",
              color: "#c084fc",
              padding: "0.3rem 0.65rem",
              borderRadius: "8px",
              fontSize: "0.8rem",
              fontWeight: "600",
              cursor: "default",
              transition: "var(--transition-smooth)"
            }}
          >
            {skill}
            <button 
              type="button" 
              onClick={() => removeSkill(index)} 
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                padding: "1px"
              }}
              onMouseEnter={(e) => e.target.style.color = "var(--danger)"}
              onMouseLeave={(e) => e.target.style.color = "var(--text-muted)"}
            >
              <X size={13} />
            </button>
          </span>
        ))}
        {skills.length === 0 && (
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic", padding: "4px 0" }}>
            No skills added yet. Type below to add some!
          </span>
        )}
      </div>

      {/* TextInput and Dropdown wrapper */}
      <div style={{ display: "flex", gap: "0.5rem", position: "relative" }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. React, Node.js, Python"
          className="input-field"
          style={{ paddingRight: "2.5rem" }}
        />
        <button
          type="button"
          onClick={() => addSkill(inputValue)}
          className="btn btn-secondary"
          style={{ padding: "0.8rem", borderRadius: "10px", flexShrink: 0 }}
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Autocomplete Dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div 
          className="glass-panel" 
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "0.4rem",
            zIndex: 10,
            maxHeight: "220px",
            overflowY: "auto",
            padding: "0.4rem",
            backgroundColor: "rgba(10, 15, 27, 0.95)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            border: "1px solid rgba(255, 255, 255, 0.1)"
          }}
        >
          <div style={{ padding: "4px 8px 8px", fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
            <Sparkles size={11} className="text-primary" /> Suggestions
          </div>
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              onClick={() => addSkill(suggestion)}
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "0.85rem",
                color: "var(--text-primary)",
                transition: "var(--transition-smooth)"
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(139, 92, 246, 0.2)";
                e.target.style.color = "white";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "var(--text-primary)";
              }}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
