const { getResumeAIReview } = require("../utils/gemini");
const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");

const router = express.Router();

/**
 * =========================
 * FILE STORAGE CONFIG
 * =========================
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/**
 * =========================
 * SKILL DATABASE (EXPAND LATER)
 * =========================
 */
const skillsDatabase = [
  "C",
  "C++",
  "Python",
  "Java",
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Git",
  "GitHub",
  "Linux",
  "Docker",
  "AWS",
  "Google Cloud",
  "Bash",
  "Data Structures",
  "Algorithms",
  "Multithreading",
];

/**
 * =========================
 * MAIN ROUTE
 * =========================
 */
router.post("/resume", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;

    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);

    const resumeText = pdfData.text || "";

    /**
     * =========================
     * SKILL EXTRACTION
     * =========================
     */
    const foundSkills = skillsDatabase.filter((skill) =>
      resumeText.toLowerCase().includes(skill.toLowerCase())
    );

    const missingSkills = skillsDatabase.filter(
      (skill) => !foundSkills.includes(skill)
    );

    /**
     * =========================
     * ATS SCORE CALCULATION
     * =========================
     */
    const atsScore = Math.min(
      Math.round((foundSkills.length / skillsDatabase.length) * 100),
      100
    );

    /**
     * =========================
     * FEEDBACK ENGINE
     * =========================
     */
    let feedback = "";

    if (atsScore < 40) {
      feedback =
        "Your resume needs major improvement. Add more technical skills and project depth.";
    } else if (atsScore < 70) {
      feedback =
        "Good resume, but you are missing some important industry-level skills.";
    } else {
      feedback =
        "Excellent resume! You are well-prepared for software engineering roles.";
    }

    const aiFeedback = await getResumeAIReview(
      resumeText,
      foundSkills,
      atsScore
    );

    /**
     * =========================
     * FINAL RESPONSE
     * =========================
     */
    res.json({
      message: "Resume analyzed with Gemini AIsuccessfully",
      atsScore,
      skillsFound: foundSkills,
      missingSkills: missingSkills.slice(0, 10),
      aiFeedback,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;