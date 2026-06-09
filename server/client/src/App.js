import { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Please select a PDF");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/upload",
        formData
      );

      setResult(res.data);
    } catch (err) {
      console.log(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>AI Resume Analyzer</h1>

        {/* UPLOAD CARD */}
        <div style={styles.card}>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            style={styles.input}
          />

          <button onClick={handleUpload} style={styles.button}>
            {loading ? "Analyzing..." : "Upload Resume"}
          </button>
        </div>

        {/* RESULT SECTION */}
        {result && (
          <div style={styles.resultCard}>
            
            {/* ATS CIRCLE */}
            <div style={styles.scoreContainer}>
              <div style={styles.circle}>
                <svg width="120" height="120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#334155"
                    strokeWidth="10"
                    fill="none"
                  />

                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#38bdf8"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={314}
                    strokeDashoffset={
                      314 - (314 * result.atsScore) / 100
                    }
                    strokeLinecap="round"
                  />
                </svg>

                <div style={styles.scoreText}>
                  {result.atsScore}%
                </div>
              </div>

              <p style={{ marginTop: "10px" }}>ATS Score</p>
            </div>

            {/* SKILLS */}
            <div style={styles.section}>
              <h3>Skills Found</h3>
              <div style={styles.tagBox}>
                {result.skillsFound?.map((s, i) => (
                  <span key={i} style={styles.tagGreen}>
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* MISSING SKILLS */}
            <div style={styles.section}>
              <h3>Missing Skills</h3>
              <div style={styles.tagBox}>
                {result.missingSkills?.map((s, i) => (
                  <span key={i} style={styles.tagRed}>
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* AI FEEDBACK */}
            <div style={styles.section}>
              <h3>AI Feedback</h3>
              <p style={styles.feedback}>
                {result.aiFeedback}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    background: "#0f172a",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    padding: "40px",
    color: "white",
  },
  container: {
    width: "850px",
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
  },
  card: {
    background: "#1e293b",
    padding: "20px",
    borderRadius: "12px",
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  input: {
    color: "white",
  },
  button: {
    padding: "10px 20px",
    background: "#38bdf8",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  resultCard: {
    marginTop: "20px",
    background: "#1e293b",
    padding: "20px",
    borderRadius: "12px",
  },

  /* ATS CIRCLE */
  scoreContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "20px",
  },
  circle: {
    position: "relative",
    width: "120px",
    height: "120px",
  },
  scoreText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "22px",
    fontWeight: "bold",
    color: "#38bdf8",
  },

  section: {
    marginTop: "15px",
  },
  tagBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "8px",
  },
  tagGreen: {
    background: "#16a34a",
    padding: "5px 10px",
    borderRadius: "6px",
  },
  tagRed: {
    background: "#dc2626",
    padding: "5px 10px",
    borderRadius: "6px",
  },
  feedback: {
    whiteSpace: "pre-line",
    lineHeight: "1.5",
  },
};

export default App;