const complaints = require("../services/complaintService");
const { parse } = require("../validators/parse");
const {
  createComplaintSchema,
  updateComplaintSchema,
  updateStatusSchema,
  reviewSchema,
} = require("../validators/complaintValidators");

async function create(req, res) {
  const input = parse(createComplaintSchema, req.body);
  res.status(201).json({
    data: await complaints.createComplaint(input, req.auth?.user ?? null),
  });
}

async function list(req, res) {
  res.json({
    data: await complaints.listComplaints(req.query, req.auth?.user ?? null),
  });
}

async function getById(req, res) {
  res.json({ data: await complaints.getComplaintResponse(req.params.id) });
}

async function update(req, res) {
  const input = parse(updateComplaintSchema, req.body);
  res.json({ data: await complaints.updateComplaint(req.params.id, input, req.auth?.user ?? null) });
}

async function getAnalysis(req, res) {
  res.json({
    data: await complaints.getAnalysis(req.params.id, req.auth?.user ?? null),
  });
}

async function reviewAnalysis(req, res) {
  const input = parse(reviewSchema, req.body);
  res.json({ data: await complaints.reviewAnalysis(req.params.analysisId, input, req.auth?.user ?? null) });
}

async function notifications(req, res) {
  res.json({
    data: await complaints.listNotifications(req.auth?.user ?? null),
  });
}

async function getByReference(req, res) {
  res.json({
    data: await complaints.getComplaintByReference(
      req.params.referenceId,
      req.auth?.user ?? null
    ),
  });
}

async function analyze(req, res) {
  res.status(201).json({
    data: await complaints.analyzeComplaint(req.params.id, req.auth?.user ?? null),
  });
}

async function timeline(req, res) {
  res.json({ data: await complaints.getTimeline(req.params.id) });
}

async function reviewComplaint(req, res) {
  res.json({ data: await complaints.updateComplaint(req.params.id, parse(updateComplaintSchema, req.body), req.auth?.user ?? null) });
}

async function updateStatus(req, res) {
  res.json({
    data: await complaints.updateStatus(
      req.params.id,
      parse(updateStatusSchema, req.body),
      req.auth?.user ?? null
    ),
  });
}

async function addRemarks(req, res) {
  res.json({ data: await complaints.addRemarks(req.params.id, req.body, req.auth?.user ?? null) });
}

module.exports = {
  create,
  list,
  getById,
  update,
  getAnalysis,
  reviewAnalysis,
  notifications,
  getByReference,
  analyze,
  timeline,
  reviewComplaint,
  updateStatus,
  addRemarks,
};
