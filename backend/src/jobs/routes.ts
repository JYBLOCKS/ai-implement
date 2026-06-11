const express = require('express');

const controller = require('./controller/index.ts');
const validateSchemas = require('../../middlewares/validateSchemas.ts');
const schemas = require('./utils/schemasValidation.ts');

const router = express.Router();

// Create a single job
router.post(
	'/jobs',
	validateSchemas.inputs(schemas.job, 'body'),
	controller.createJob
);

// Bulk create jobs
router.post(
	'/jobs/bulk',
	validateSchemas.inputs(schemas.jobs, 'body'),
	controller.createBulkJobs
);

// Get all jobs (with optional pagination & filtering)
router.get('/jobs', controller.getAllJobs);

// Get a single job by id
router.get('/jobs/:id', controller.getJobById);

// Update a job
router.put(
	'/jobs/:id',
	validateSchemas.inputs(schemas.job, 'body'),
	controller.updateJob
);

// Delete a job
router.delete('/jobs/:id', controller.deleteJob);

module.exports = router;