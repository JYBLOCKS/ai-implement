const fs = require("fs").promises;
const path = require("path");
const schemas = require("../utils/schemasValidation.ts");

const JOBS_JSON = path.join(
  __dirname,
  "..",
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

async function writeJobsFile(data: any) {
  await fs.writeFile(JOBS_JSON, JSON.stringify(data, null, 2), "utf-8");
}

// Create a new job (writes to JSON file)
async function createJob(req: any, res: any) {
  try {
    const { error, value } = schemas.job.validate(req.body);
    if (error) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details,
        });
    }

    const data = await readJobsFile();
    const jobs = data.jobs || [];

    if (jobs.find((j: any) => j.id === value.id)) {
      return res
        .status(409)
        .json({ success: false, message: "Job with this ID already exists" });
    }

    jobs.unshift(value);
    data.jobs = jobs;
    data.total_records = jobs.length;
    await writeJobsFile(data);

    return res
      .status(201)
      .json({
        success: true,
        message: "Job created successfully",
        data: value,
      });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error creating job",
        error: err.message,
      });
  }
}

// Get all jobs with pagination and filtering (from JSON file)
async function getAllJobs(req: any, res: any) {
  try {
    const { page = 1, limit = 10, workplace_type, remote, tags } = req.query;
    const data = await readJobsFile();
    let jobs = data.jobs || [];

    if (workplace_type)
      jobs = jobs.filter((j: any) => j.workplace_type === workplace_type);
    if (remote !== undefined)
      jobs = jobs.filter((j: any) => j.remote === (remote === "true"));
    if (tags) {
      const tagsArr = Array.isArray(tags) ? tags : [tags];
      jobs = jobs.filter(
        (j: any) =>
          j.tags_normalized &&
          tagsArr.some((t: string) => j.tags_normalized.includes(t)),
      );
    }

    const total = jobs.length;
    const p = parseInt(page);
    const l = parseInt(limit);
    const start = (p - 1) * l;
    const paged = jobs.slice(start, start + l);

    return res
      .status(200)
      .json({
        success: true,
        data: paged,
        pagination: { page: p, limit: l, total, pages: Math.ceil(total / l) },
      });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error fetching jobs",
        error: err.message,
      });
  }
}

// Get a single job by ID
async function getJobById(req: any, res: any) {
  try {
    const { id } = req.params;
    const data = await readJobsFile();
    const job = (data.jobs || []).find((j: any) => j.id === id);
    
    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });
    return res.status(200).json({ success: true, data: job });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error fetching job",
        error: err.message,
      });
  }
}

// Update a job
async function updateJob(req: any, res: any) {
  try {
    const { id } = req.params;
    const { error, value } = schemas.job.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details,
        });

    const data = await readJobsFile();
    const jobs = data.jobs || [];
    const idx = jobs.findIndex((j: any) => j.id === id);
    if (idx === -1)
      return res.status(404).json({ success: false, message: "Job not found" });

    jobs[idx] = value;
    data.jobs = jobs;
    await writeJobsFile(data);

    return res
      .status(200)
      .json({
        success: true,
        message: "Job updated successfully",
        data: value,
      });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error updating job",
        error: err.message,
      });
  }
}

// Delete a job
async function deleteJob(req: any, res: any) {
  try {
    const { id } = req.params;
    const data = await readJobsFile();
    const jobs = data.jobs || [];
    const idx = jobs.findIndex((j: any) => j.id === id);
    if (idx === -1)
      return res.status(404).json({ success: false, message: "Job not found" });

    jobs.splice(idx, 1);
    data.jobs = jobs;
    data.total_records = jobs.length;
    await writeJobsFile(data);

    return res
      .status(200)
      .json({ success: true, message: "Job deleted successfully" });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error deleting job",
        error: err.message,
      });
  }
}

// Bulk create jobs
async function createBulkJobs(req: any, res: any) {
  try {
    const { error, value } = schemas.jobs.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details,
        });

    const data = await readJobsFile();
    const jobs = data.jobs || [];

    // filter out duplicates by id
    const newJobs = value.filter(
      (v: any) => !jobs.find((j: any) => j.id === v.id),
    );
    const merged = [...newJobs, ...jobs];
    data.jobs = merged;
    data.total_records = merged.length;
    await writeJobsFile(data);

    return res
      .status(201)
      .json({
        success: true,
        message: `${newJobs.length} jobs created successfully`,
        data: newJobs,
      });
  } catch (err: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error creating jobs",
        error: err.message,
      });
  }
}

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  createBulkJobs,
};
