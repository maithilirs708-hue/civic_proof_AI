const { randomUUID } = require("node:crypto");

const DISCLAIMER =
  "Rule-based analysis simulation for demonstration only. No live AI model or API was called. Suggestions are advisory and may be wrong; a municipal officer must review them.";

const CATEGORIES = {
  "cat-roads-footpaths": {
    name: "Roads and footpaths",
    group: "Roadway & Footpath Maintenance Group",
    keywords: ["pothole", "road", "footpath", "sidewalk", "pavement", "kerb", "walkway"],
  },
  "cat-drainage-stormwater": {
    name: "Drainage and stormwater",
    group: "Stormwater & Drainage Operations Group",
    keywords: ["drain", "stormwater", "culvert", "waterlogging", "waterlogged", "overflow", "silt"],
  },
  "cat-solid-waste": {
    name: "Solid waste management",
    group: "Solid Waste Collection & Sanitation Group",
    keywords: ["garbage", "waste", "litter", "rubbish", "public bin", "dumping", "collection"],
  },
  "cat-water-supply": {
    name: "Water supply",
    group: "Water Distribution Maintenance Group",
    keywords: ["water supply", "pipeline", "pipe leak", "water leak", "public tap", "low pressure"],
  },
  "cat-street-lighting": {
    name: "Street lighting",
    group: "Public Street Lighting Group",
    keywords: ["streetlight", "street light", "street lamp", "pole lamp", "unlit", "lighting"],
  },
  "cat-public-sanitation": {
    name: "Public sanitation",
    group: "Public Sanitation & Hygiene Group",
    keywords: ["public toilet", "sewage", "wastewater", "sanitation", "hygiene"],
  },
  "cat-parks-public-spaces": {
    name: "Parks and public spaces",
    group: "Parks & Public Grounds Group",
    keywords: ["park", "public ground", "public space", "bench", "overgrown", "playground"],
  },
  "cat-public-infrastructure": {
    name: "Public infrastructure",
    group: "Civic Infrastructure Works Group",
    keywords: ["bus shelter", "civic sign", "retaining wall", "public railing", "public infrastructure"],
  },
};

const CRITICAL_KEYWORDS = [
  "life threatening", "injury", "injured", "electric shock", "live wire",
  "collapsed", "immediate danger", "severe flooding",
];
const HIGH_KEYWORDS = ["unsafe", "hazard", "flood", "overflow", "blocked", "accident", "danger", "sewage"];

function contains(text, keywords) {
  return keywords.some((keyword) => text.includes(keyword));
}

function analyzeComplaint(complaint, analysisId = `ai-${randomUUID()}`, generatedAt = new Date()) {
  const text = `${complaint.title} ${complaint.description}`.toLowerCase();
  const matches = Object.entries(CATEGORIES)
    .map(([id, category]) => ({ id, keywords: category.keywords.filter((keyword) => text.includes(keyword)) }))
    .filter((entry) => entry.keywords.length > 0);
  const topScore = Math.max(0, ...matches.map((entry) => entry.keywords.length));
  const topMatches = matches.filter((entry) => entry.keywords.length === topScore && topScore > 0);
  const categoryId = topMatches.length === 1 ? topMatches[0].id : complaint.categoryId;
  const hasValidCategory = Boolean(CATEGORIES[categoryId]);

  let categoryExplanation;
  if (!hasValidCategory) {
    categoryExplanation = "No valid category could be suggested from the available complaint details. A municipal officer should review it.";
  } else if (topMatches.length !== 1) {
    categoryExplanation = "The demo rules did not find one clear service-category match. The citizen-selected category is shown as a provisional suggestion for officer review.";
  } else {
    categoryExplanation = `The demo rules matched ${topMatches[0].keywords.join(", ")} in the complaint text to this service category.`;
  }

  const severityMap = { Low: "Low", Moderate: "Medium", High: "High", Urgent: "Critical" };
  let suggestedSeverity = severityMap[complaint.severity] || "Medium";
  let priorityExplanation = `No urgent hazard keyword was matched. This demo suggestion mirrors the citizen-reported urgency (${complaint.severity}) using the Low, Medium, High, Critical scale.`;
  if (contains(text, CRITICAL_KEYWORDS)) {
    suggestedSeverity = "Critical";
    priorityExplanation = "A deterministic demo keyword rule found wording that may indicate an immediate safety concern. An officer must verify the situation.";
  } else if (contains(text, HIGH_KEYWORDS)) {
    suggestedSeverity = "High";
    priorityExplanation = "A deterministic demo keyword rule found wording associated with a potential hazard. An officer must verify the urgency.";
  }

  const missing = [];
  const durationPattern = /\b(since|today|yesterday|last night|for \d+|hours?|days?|weeks?|months?)\b/;
  const impactPattern = /\b(affect|impact|pedestrian|vehicle|resident|safety|hazard|blocked|access)\b/;
  if (!complaint.location.landmarkOrAddress.trim() && !complaint.location.coordinates) {
    missing.push("Add a nearby landmark or map pin to help identify the exact location.");
  }
  if (!durationPattern.test(text)) missing.push("Say when the issue began or how long it has been present.");
  if (!impactPattern.test(text)) missing.push("Describe who or what is affected by the issue.");
  if (complaint.photoUrls.length === 0) missing.push("If safe and available, attach a recent photo; this demo does not analyze image contents.");
  if (complaint.location.jurisdictionStatus !== "Moodabidri TMC (Historical Ward Reference)") {
    missing.push("Verify whether the reported location falls within Moodabidri TMC; the wider Local Planning Area is not treated as the TMC jurisdiction.");
  }

  const requiresReview = !hasValidCategory || topMatches.length !== 1 ||
    complaint.description.trim().length < 20 ||
    complaint.location.jurisdictionStatus !== "Moodabidri TMC (Historical Ward Reference)";
  const selectedCategory = CATEGORIES[complaint.categoryId];
  return {
    id: analysisId,
    complaintId: complaint.id,
    analysisType: "rule_based_demo",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer: DISCLAIMER,
    analysisStatus: requiresReview ? "Requires Review" : "Completed",
    suggestedCategoryId: hasValidCategory ? categoryId : null,
    categoryExplanation,
    suggestedSeverity,
    priorityExplanation,
    extractedInfo: [
      `Reported issue: ${complaint.title}`,
      `Citizen-selected category: ${CATEGORIES[complaint.categoryId]?.name || "Not available"}`,
      `Reported location: ${complaint.location.localityDisplayLabel}`,
      `Citizen-reported urgency: ${complaint.severity}`,
      `Photo attachments: ${complaint.photoUrls.length}; image contents are not analyzed.`,
    ],
    evidenceSummary: "This rule-based analysis uses complaint text and provided metadata only. Image contents are not analyzed.",
    confidence: null,
    uncertainOrMissingInfo: missing,
    suggestedServiceGroup: (CATEGORIES[categoryId] || selectedCategory || {}).group || null,
    humanReviewStatus: "Pending Officer Review",
    officerCategoryOverrideId: null,
    officerReviewedAt: null,
    generatedAt: generatedAt.toISOString(),
  };
}

module.exports = { analyzeComplaint, CATEGORIES, DISCLAIMER };
