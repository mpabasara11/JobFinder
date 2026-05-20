import { normalize, calculateTitleScore, getResourceForSkill, matchJob } from "../utils/matchEngine.js";

let passedCount = 0;
let failedCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(` ✅ PASS: ${message}`);
    passedCount++;
  } else {
    console.error(` ❌ FAIL: ${message}`);
    failedCount++;
  }
}

console.log("=== RUNNING MATCH ENGINE UNIT TESTS ===");

// 1. Test normalization
try {
  assert(normalize("React.js") === "react.js", "Normalizes casing");
  assert(normalize("  nodeJS  ") === "nodejs", "Trims whitespace and normalizes casing");
  assert(normalize("C++ developer") === "c++ developer", "Preserves programming language symbols like ++");
} catch (err) {
  console.error("Error running normalization tests", err);
  failedCount++;
}

// 2. Test title similarity score
try {
  assert(calculateTitleScore("Frontend Developer", "Senior Frontend Engineer") === 1.0, "Substring title match returns 100%");
  assert(calculateTitleScore("React Developer", "Senior Frontend Engineer") === 0.8, "Synonym matching works (both frontend category)");
  assert(calculateTitleScore("Backend Engineer", "Senior Frontend Engineer") === 0.3, "Generic suffix overlap returns 30%");
  assert(calculateTitleScore("Backend Developer", "Senior Frontend Engineer") === 0.0, "Completely mismatched titles return 0%");
} catch (err) {
  console.error("Error running title score tests", err);
  failedCount++;
}

// 3. Test skill resource resolution
try {
  const reactRes = getResourceForSkill("React");
  assert(reactRes.name === "React Official Docs", "Resolves exact skill links");
  
  const customRes = getResourceForSkill("FancyNewDB");
  assert(customRes.name === "FancyNewDB Tutorial", "Generates search fallback for unknown skills");
} catch (err) {
  console.error("Error running skill resource tests", err);
  failedCount++;
}

// 4. Test matching engine logic
try {
  const dummyJob = {
    id: "test-1",
    title: "React Web Developer",
    requiredSkills: ["React", "JavaScript", "CSS"],
    preferredSkills: ["TypeScript"]
  };

  const exactMatch = matchJob(dummyJob, "React Developer", ["React", "JavaScript", "CSS", "TypeScript"]);
  assert(exactMatch.matchPercentage === 100, "100% match on both title, required, and preferred skills");

  const skillOnlyMatch = matchJob(dummyJob, "", ["React", "JavaScript"]);
  // required matched: 2/3 = 66.6% (weighted 75% if preferred exists)
  // preferred matched: 0/1 = 0% (weighted 25% if preferred exists)
  // skill score: 66.6% * 0.75 + 0 = 50%
  // Since no title is specified, overall score = skill score = 50%
  assert(skillOnlyMatch.matchPercentage === 50, "Computes correct weighted skill matching percentage (50%)");
  assert(skillOnlyMatch.missingSkills.some(s => s.skill === "CSS" && s.type === "Required"), "Finds missing required skill");
  assert(skillOnlyMatch.missingSkills.some(s => s.skill === "TypeScript" && s.type === "Preferred"), "Finds missing preferred skill");

} catch (err) {
  console.error("Error running matching engine logic tests", err);
  failedCount++;
}

console.log("\n=== TEST RUN SUMMARY ===");
console.log(`Passed: ${passedCount}`);
console.log(`Failed: ${failedCount}`);

if (failedCount > 0) {
  console.error(" ❌ Some tests failed!");
  process.exit(1);
} else {
  console.log(" 🎉 All tests passed successfully!");
  process.exit(0);
}
