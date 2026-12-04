const Complaint = require("../models/Complaint");
const { HttpError } = require("../utils/httpError");

function getFilter(query = {}) {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.categoryId) filter.categoryId = query.categoryId;
  if (query.startDate || query.endDate) {
    const submittedAt = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (Number.isNaN(start.getTime())) {
        throw new HttpError(400, "INVALID_DATE_FILTER", "startDate must be a valid date.");
      }
      submittedAt.$gte = start;
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (Number.isNaN(end.getTime())) {
        throw new HttpError(400, "INVALID_DATE_FILTER", "endDate must be a valid date.");
      }
      submittedAt.$lte = end;
    }
    filter.submittedAt = submittedAt;
  }
  return filter;
}

function publicDisclaimer() {
  return {
    isSyntheticDemo: true,
    disclaimer:
      "Aggregates reflect records stored in this backend only; they are not verified municipal statistics.",
  };
}

async function getSummary(query) {
  const filter = getFilter(query);
  const [totalComplaints, statusCounts, jurisdictionReview] = await Promise.all([
    Complaint.countDocuments(filter),
    Complaint.aggregate([
      { $match: filter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Complaint.countDocuments({
      ...filter,
      "location.jurisdictionStatus": {
        $ne: "Moodabidri TMC (Historical Ward Reference)",
      },
    }),
  ]);
  return {
    totalComplaints,
    statusCounts: Object.fromEntries(
      statusCounts.map((row) => [row._id, row.count])
    ),
    requiresJurisdictionReview: jurisdictionReview,
    ...publicDisclaimer(),
  };
}

async function getCategories(query) {
  const categories = await Complaint.aggregate([
    { $match: getFilter(query) },
    {
      $group: {
        _id: "$categoryId",
        count: { $sum: 1 },
        statuses: { $push: "$status" },
      },
    },
    { $sort: { count: -1, _id: 1 } },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        count: 1,
        statuses: 1,
      },
    },
  ]);
  return { categories, ...publicDisclaimer() };
}

async function getTrends(query) {
  const trends = await Complaint.aggregate([
    { $match: getFilter(query) },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$submittedAt", timezone: "UTC" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: "$_id", count: 1 } },
  ]);
  return { trends, ...publicDisclaimer() };
}

async function getWards(query) {
  const wards = await Complaint.aggregate([
    {
      $match: {
        ...getFilter(query),
        "location.wardNumber": { $type: "number" },
      },
    },
    {
      $group: {
        _id: "$location.wardNumber",
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, wardNumber: "$_id", count: 1 } },
  ]);
  return { wards, ...publicDisclaimer() };
}

async function getMapPoints(query) {
  const limit = Math.min(Math.max(Number.parseInt(query.limit || "500", 10) || 500, 1), 1000);
  const points = await Complaint.find({
    ...getFilter(query),
    "location.coordinates.lat": { $type: "number" },
    "location.coordinates.lng": { $type: "number" },
  })
    .select("categoryId status location.localityDisplayLabel location.coordinates")
    .sort({ submittedAt: -1 })
    .limit(limit)
    .lean();
  return {
    points: points.map((point) => ({
      categoryId: point.categoryId,
      status: point.status,
      localityDisplayLabel: point.location.localityDisplayLabel,
      coordinates: point.location.coordinates,
    })),
    ...publicDisclaimer(),
  };
}

module.exports = {
  getFilter,
  getSummary,
  getCategories,
  getTrends,
  getWards,
  getMapPoints,
};
