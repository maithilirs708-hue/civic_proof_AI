const analytics = require("../services/analyticsService");

async function summary(_req, res) {
  res.json({ data: await analytics.getSummary(_req.query) });
}

async function categories(req, res) {
  res.json({ data: await analytics.getCategories(req.query) });
}

async function trends(req, res) {
  res.json({ data: await analytics.getTrends(req.query) });
}

async function wards(req, res) {
  res.json({ data: await analytics.getWards(req.query) });
}

async function map(req, res) {
  res.json({ data: await analytics.getMapPoints(req.query) });
}

module.exports = { summary, categories, trends, wards, map };
