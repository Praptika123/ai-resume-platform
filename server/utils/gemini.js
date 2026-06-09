async function getResumeAIReview(resumeText, skills, atsScore) {
  const API_KEY = process.env.GEMINI_API_KEY;

  const prompt = `
You are a professional resume reviewer and tech recruiter.

Analyze the resume and give structured feedback.

RESUME:
${resumeText}

SKILLS FOUND:
${skills.join(", ")}

ATS SCORE:
${atsScore}

Return:
1. Overall Feedback
2. Strengths
3. Missing Skills
4. Job Role Suggestion
5. Improvement Tips
`;

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

  let lastError = null;

  // Retry logic (important for Gemini overload)
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      });

      const data = await response.json();

      // Handle API errors
      if (data.error) {
        lastError = data.error.message;
        console.log("Gemini error:", data.error);
        continue;
      }

      // Extract AI text safely
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (text) return text;

      lastError = "Empty response from Gemini";
    } catch (err) {
      lastError = err.message;
      console.log("Fetch error:", err);
    }

    // wait before retry
    await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
  }

  return `AI temporarily unavailable: ${lastError}`;
}

// IMPORTANT EXPORT (fixes your error)
module.exports = { getResumeAIReview };