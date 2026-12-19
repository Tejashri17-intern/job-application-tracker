const Job = require('../models/Job');
const asyncHandler = require('express-async-handler');

// Create a new job
exports.createJob = asyncHandler(async (req, res) => {
  const { company, role, status, notes, appliedDate } = req.body;
  const job = await Job.create({
    user: req.user.id,
    company,
    role,
    status,
    notes,
    appliedDate,
  });
  res.status(201).json(job);
});

// Get all jobs for logged-in user, with optional filter by status and search by company
exports.getJobs = asyncHandler(async (req, res) => {
  const query = { user: req.user.id };

  if (req.query.status) {
    query.status = req.query.status;
  }
  if (req.query.search) {
    query.company = { $regex: req.query.search, $options: 'i' };
  }

  const jobs = await Job.find(query).sort({ createdAt: -1 });
  res.json(jobs);
});

// Get a single job by ID (must belong to logged-in user)
exports.getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.user.id });
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  res.json(job);
});

// Update a job by ID
exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  res.json(job);
});

// Delete a job by ID
exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  res.json({ message: 'Job deleted' });
});
