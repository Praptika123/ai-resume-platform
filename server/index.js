const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");
const authRoutes = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Resume Analyzer API is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.log("DB ERROR:", err);
  } else {
    console.log("DB CONNECTED:", res.rows);
  }
});

app.get("/test-users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/debug-db", async (req, res) => {
  try {
    const db = await pool.query("SELECT current_database()");
    const schema = await pool.query("SELECT current_schema()");
    res.json({
      database: db.rows[0],
      schema: schema.rows[0]
    });
  } catch (err) {
    res.json({ error: err.message });
  }
});

app.get("/check-users-table", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT table_schema, table_name 
      FROM information_schema.tables 
      WHERE table_name = 'users';
    `);

    res.json(result.rows);
  } catch (err) {
    res.json({ error: err.message });
  }
});

const uploadRoutes = require("./routes/upload");
app.use("/api/upload", uploadRoutes);

app.get("/models", async (req, res) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.json({ error: err.message });
  }
});

const cors = require("cors");
app.use(cors());
app.use(express.json());