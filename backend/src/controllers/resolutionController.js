const resolutions = require("../services/resolutionService");
const { parse } = require("../validators/parse");
const { submitResolutionSchema, verifyResolutionSchema } = require("../validators/complaintValidators");

async function get(req, res) {
  res.json({ data: await resolutions.getResolution(req.params.id) });
}

async function submit(req, res) {
  const input = parse(submitResolutionSchema, req.body);
  const requestOrigin = `${req.protocol}://${req.get("host")}`;
  res.status(201).json({
    data: await resolutions.submitResolution(req.params.id, input, requestOrigin, req.auth?.user ?? null),
  });
}

async function verify(req, res) {
  const input = parse(verifyResolutionSchema, req.body);
  const requestOrigin = `${req.protocol}://${req.get("host")}`;
  res.json({
    data: await resolutions.verifyResolution(
      req.params.id,
      req.params.resolutionId,
      input,
      requestOrigin,
      req.auth?.user ?? null
    ),
  });
}

async function verifyPublic(req, res) {
  const input = parse(verifyResolutionSchema, req.body);
  const requestOrigin = `${req.protocol}://${req.get("host")}`;
  res.json({
    data: await resolutions.verifyLatestResolution(
      req.params.id,
      input,
      requestOrigin,
      req.auth?.user ?? null
    ),
  });
}

async function dispute(req, res) {
  const input = parse(
    require("../validators/complaintValidators").disputeResolutionSchema,
    req.body
  );
  const requestOrigin = `${req.protocol}://${req.get("host")}`;
  res.json({
    data: await resolutions.disputeResolution(
      req.params.id,
      input,
      requestOrigin,
      req.auth?.user ?? null
    ),
  });
}

module.exports = { get, submit, verify, verifyPublic, dispute };
