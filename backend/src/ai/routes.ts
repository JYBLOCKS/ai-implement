process.loadEnvFile();
const express = require("express");
const OpenAI = require("openai");

const fs = require("fs").promises;
const path = require("path");

const router = express.Router();

const model = process.env.OPENAI_MODEL || "gpt-5.4-nano";
const apiKey = process.env.OPENAI_API_KEY || "";
const openai = new OpenAI({
  apiKey,
});

const JOBS_JSON = path.join(
  __dirname,
  "..",
  "..",
  "data",
  "normalized_jobs.json",
);

async function readJobsFile() {
  const content = await fs.readFile(JOBS_JSON, "utf-8");
  const parsed = JSON.parse(content);
  return parsed;
}

// Route to handle AI interactions
router.get("/summary/:id", async (req: any, res: any) => {
  const { id } = req.params;
  const data = await readJobsFile();
  const job = (data.jobs || []).find((j: any) => j.id === id);

  if (!job)
    return res.status(404).json({ success: false, message: "Job not found" });

  const prompt = `
Summarize the following job description.

Title: ${job.title}
Company: ${job.company?.name || "N/A"}
Location: ${job.location?.raw || "N/A"}

Description:
${job.description}

Return a concise professional summary highlighting:
- Key responsibilities
- Main requirements
- Work model or location if available
`.trim();

  console.log(prompt);

  try {
    const response = await openai.chat.completions.create({
      model,
      input: prompt,
      reasoning: {
        effort: "low",
      },
    });

    console.log("OpenAI response:", response);

    const summary = response.output_text?.trim();
    if (!summary) {
      return res.status(502).json({
        success: false,
        error: "Failed to generate summary",
      });
    }

    return res.json({
      success: true,
      response: summary,
    });
  } catch (error: any) {
    console.error("Error interacting with OpenAI:", error);

    if (error.status === 429 && error.code === "insufficient_quota") {
      return res.status(402).json({
        success: false,
        error: "OpenAI quota exceeded or billing is not active.",
        details:
          "Check your OpenAI billing, project budget, available credits, and API key project.",
      });
    }

    return res.status(error.status || 500).json({
      success: false,
      error: error.message || "Unexpected OpenAI error",
      code: error.code || null,
      type: error.type || null,
    });
  }
});
module.exports = router;
