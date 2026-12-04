const resolutions = require("../services/resolutionService");
const { parse } = require("../validators/parse");
const { submitResolutionSchema, verifyResolutionSchema } = require("../validators/complaintValidators");

async function get(req, res) {
  res.json({ data: await resolutions.getResolution(req.params.id) });
}

async function submit(req, res) {
  const input = parse(submitResolutionSchema, req.body);
  res.status(201).json({ data: await resolutions.submitResolution(req.params.id, input) });
}

async function verify(req, res) {
  const input = parse(verifyResolutionSchema, req.body);
  res.json({
    data: await resolutions.verifyResolution(req.params.id, req.params.resolutionId, input),
  });
}

async function verifyPublic(req, res) {
  const input = parse(verifyResolutionSchema, req.body);
  res.json({
    data: await resolutions.verifyLatestResolution(req.params.id, input),
  });
}

async function dispute(req, res) {
  const input = parse(
    require("../validators/complaintValidators").disputeResolutionSchema,
    req.body
  );
  res.json({
    data: await resolutions.disputeResolution(req.params.id, input),
  });
}

module.exports = { get, submit, verify, verifyPublic, dispute };
