import express from "express";
import cors from "cors";
import jobRoutes from "./routes/jobRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React frontend (running on another port like 5173) can access the API
app.use(cors());
app.use(express.json());

// Main Job routes
app.use("/api/jobs", jobRoutes);

// Base route for sanity checks
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the JobFinder Engine API Server",
    endpoints: {
      search: "/api/jobs/search?title=Developer&skills=React,JavaScript",
      details: "/api/jobs/:id",
      optimizeResume: "POST /api/jobs/:id/optimize-resume"
    }
  });
});

app.listen(PORT, () => {
  console.log(`[JobFinder Server] Running on http://localhost:${PORT}`);
});
