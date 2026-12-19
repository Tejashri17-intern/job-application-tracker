const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJobById, updateJob, deleteJob } = require('../controllers/jobController');
const { authenticate: auth } = require('../middleware/auth');

// Protect all routes with auth middleware
router.use(auth);

// Create a new job
router.post('/', createJob);

// Get all jobs for logged-in user, with optional filter by status and search by company
router.get('/', getJobs);

// Get a single job by ID
router.get('/:id', getJobById);

// Update a job by ID
router.put('/:id', updateJob);

// Delete a job by ID
router.delete('/:id', deleteJob);

module.exports = router;