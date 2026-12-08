const { randomUUID } = require("node:crypto");

const DISCLAIMER =
  "Deterministic rule-based demo analysis only. No trained ML model or live AI provider was used. Scores are heuristic, uncalibrated indicators—not probabilities or verified facts. All recommendations are advisory and require municipal officer review.";

const CATEGORIES = {
  "cat-roads-footpaths": {
    name: "Roads and footpaths",
    group: "Roadway & Footpath Maintenance Group",
    keywords: [
      "pothole", "road", "footpath", "sidewalk", "pavement", "kerb",
      "walkway", "road surface", "speed breaker", "footpath",
    ],
  },
  "cat-drainage-stormwater": {
    name: "Drainage and stormwater",
    group: "Stormwater & Drainage Operations Group",
    keywords: [
      "drain", "stormwater", "culvert", "waterlogging", "waterlogged",
      "overflow", "silt", "flooding", "blocked drain",
    ],
  },
  "cat-solid-waste": {
    name: "Solid waste management",
    group: "Solid Waste Collection & Sanitation Group",
    keywords: [
      "garbage", "waste", "litter", "rubbish", "public bin", "dumping",
      "collection", "uncollected", "missed collection", "bin overflow", "trash",
    ],
  },
  "cat-water-supply": {
    name: "Water supply",
    group: "Water Distribution Maintenance Group",
    keywords: [
      "water supply", "pipeline", "pipe leak", "water leak", "public tap",
      "low pressure", "no water", "water outage", "water connection",
    ],
  },
  "cat-street-lighting": {
    name: "Street lighting",
    group: "Public Street Lighting Group",
    keywords: [
      "streetlight", "street light", "street lamp", "pole lamp", "unlit",
      "lighting", "lamp post", "light pole", "junction box",
    ],
  },
  "cat-public-sanitation": {
    name: "Public sanitation",
    group: "Public Sanitation & Hygiene Group",
    keywords: [
      "public toilet", "sewage", "wastewater", "sanitation", "hygiene",
      "open defecation", "septic", "septic overflow", "urinal",
    ],
  },
  "cat-parks-public-spaces": {
    name: "Parks and public spaces",
    group: "Parks & Public Grounds Group",
    keywords: [
      "park", "public ground", "public space", "bench", "overgrown",
      "playground", "public garden", "play area",
    ],
  },
  "cat-public-infrastructure": {
    name: "Public infrastructure",
    group: "Civic Infrastructure Works Group",
    keywords: [
      "bus shelter", "civic sign", "retaining wall", "public railing",
      "public infrastructure", "bridge", "footbridge", "street sign",
      "public building", "wire", "exposed wire", "live wire", "power line",
      "power pole", "electrical cable", "electrical wire", "utility pole",
    ],
  },
  "cat-other-civic-issues": {
    name: "Other civic issues",
    group: "Civic Issues Review & Routing Group",
    keywords: [],
  },
};

const TITLE_WEIGHT = 3;
const DESCRIPTION_WEIGHT = 2;
const SUPPORTING_TEXT_WEIGHT = 1;
const LOCATION_WEIGHT = 0.75;
const RELATED_COMPLAINT_THRESHOLD = 0.32;
const MAX_RELATED_COMPLAINTS = 3;
const GENERIC_LOCATION_TERMS = new Set([
  "road", "street", "park", "footpath", "walkway", "public space",
  "junction", "lane",
]);
const NEGATION_TERMS = new Set(["no", "not", "never", "without", "neither"]);
const NEGATION_SCOPE_BOUNDARIES = new Set([
  "to", "for", "by", "near", "among", "reached", "affecting", "affects",
  "impacting",
]);

const STOP_WORDS = new Set([
  "about", "after", "again", "along", "also", "and", "are", "been",
  "before", "being", "between", "but", "complaint", "could", "demo",
  "from", "have", "here", "into", "many", "near", "onto", "over", "path",
  "problem", "reported", "since", "synthetic", "test", "that", "the",
  "there", "this", "through", "under", "use", "very", "with",
  "access", "affected", "affecting", "pedestrian", "yesterday", "today",
  "replacement", "update", "number", "needs", "streetlight",
]);

const CRITICAL_SIGNALS = [
  "life threatening", "life-threatening", "electric shock", "live wire",
  "exposed live wire", "immediate danger", "severe flooding", "collapsed",
  "person injured", "people injured", "fire", "gas leak",
];
const HIGH_RISK_SIGNALS = [
  "unsafe", "hazard", "danger", "flood", "flooding", "overflow",
  "raw sewage", "sewage leak", "sewage is leaking", "sewage leakage",
  "septic overflow", "contamination", "contaminated", "sparking", "exposed wire",
  "no water", "no supply", "water outage", "service outage",
  "contaminated water", "water contamination", "chemical spill",
  "structural damage", "fallen pole", "broken water main", "injury",
  "injured", "accident",
];

const URGENCY_DIMENSIONS = [
  {
    id: "publicSafetyRisk",
    label: "Potential public-safety risk",
    keywords: [
      ...CRITICAL_SIGNALS,
      "unsafe", "hazard", "danger", "contamination", "contaminated",
      "sparking", "exposed wire", "chemical spill", "structural damage",
      "fallen pole", "injury", "injured", "accident", "blocked access",
      "raw sewage", "sewage leak", "sewage is leaking", "sewage leakage",
      "septic overflow",
    ],
  },
  {
    id: "peoplePotentiallyAffected",
    label: "Potential number or vulnerability of people affected",
    keywords: [
      "many residents", "entire neighborhood", "entire area", "several homes",
      "school children", "hospital patients", "children", "elderly", "commuters",
    ],
  },
  {
    id: "infrastructureDamage",
    label: "Infrastructure damage",
    keywords: [
      "damaged", "broken", "collapsed", "cracked", "crack", "hole",
      "pothole", "fallen", "exposed", "pipe leak", "water leak", "broken pipe",
    ],
  },
  {
    id: "serviceDisruption",
    label: "Service disruption",
    keywords: [
      "no water", "no supply", "outage", "not working", "not functioning",
      "missed collection", "collection was missed", "uncollected", "blocked",
      "blocks", "overflow", "unlit", "lamp is out", "light is out",
    ],
  },
  {
    id: "environmentalRisk",
    label: "Potential environmental or sanitation risk",
    keywords: [
      "wastewater", "contaminated", "contamination", "chemical",
      "spill", "stagnant water", "mosquito", "raw sewage", "sewage leak",
      "sewage is leaking", "sewage leakage", "septic overflow",
    ],
  },
  {
    id: "timeSensitivity",
    label: "Explicit time-sensitive wording",
    keywords: [
      "immediately", "right away", "urgent", "currently", "ongoing",
      "active leak", "active flooding",
    ],
  },
];

function normalizeText(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function phraseMatches(text, phrase) {
  const normalizedText = ` ${normalizeText(text)} `;
  const phraseWords = normalizeText(phrase).split(" ").filter(Boolean);
  if (!phraseWords.length) return false;
  const lastWord = phraseWords[phraseWords.length - 1];
  const pluralLastWord = lastWord.endsWith("y")
    ? `${lastWord.slice(0, -1)}ies`
    : /(?:s|x|z|ch|sh)$/.test(lastWord)
      ? `${lastWord}es`
      : `${lastWord}s`;
  const candidates = [
    phraseWords,
    [...phraseWords.slice(0, -1), pluralLastWord],
  ];
  for (const words of candidates) {
    const needle = ` ${words.join(" ")} `;
    let start = normalizedText.indexOf(needle);
    while (start !== -1) {
      const precedingWords = normalizedText
        .slice(0, start)
        .trim()
        .split(/\s+/)
        .slice(-5);
      let negationIndex = -1;
      for (let index = precedingWords.length - 1; index >= 0; index -= 1) {
        if (NEGATION_TERMS.has(precedingWords[index])) {
          negationIndex = index;
          break;
        }
      }
      const interveningWords =
        negationIndex < 0 ? [] : precedingWords.slice(negationIndex + 1);
      const negated =
        negationIndex >= 0 &&
        !interveningWords.some((word) => NEGATION_SCOPE_BOUNDARIES.has(word));
      if (!negated) return true;
      start = normalizedText.indexOf(needle, start + 1);
    }
  }
  return false;
}

function signalMatches(text, keyword) {
  if (keyword !== "fire") return phraseMatches(text, keyword);
  const normalizedText = ` ${normalizeText(text)} `;
  const needle = " fire ";
  let start = normalizedText.indexOf(needle);
  while (start !== -1) {
    const precedingWords = normalizedText
      .slice(0, start)
      .trim()
      .split(/\s+/)
      .slice(-5);
    const followingWords = normalizedText
      .slice(start + needle.length - 1)
      .trim()
      .split(/\s+/);
    if (
      !precedingWords.some((word) => NEGATION_TERMS.has(word)) &&
      followingWords[0] !== "station"
    ) {
      return true;
    }
    start = normalizedText.indexOf(needle, start + needle.length);
  }
  return false;
}

function findReportedAffectedPeople(text) {
  const pattern =
    /\b(\d{1,6}|one|two|three|four|five|several|many)\s+(people|residents|households|homes|families|children|commuters)\b/gi;
  let match = pattern.exec(text);
  while (match) {
    const precedingWords = normalizeText(text.slice(0, match.index))
      .split(" ")
      .filter(Boolean)
      .slice(-2);
    if (!precedingWords.some((word) => NEGATION_TERMS.has(word))) {
      const followingWords = normalizeText(
        text.slice(match.index + match[0].length)
      )
        .split(" ")
        .filter(Boolean)
        .slice(0, 5);
      const negatedImpact = followingWords.some((word, index) =>
        NEGATION_TERMS.has(word) &&
        followingWords
          .slice(index + 1, index + 4)
          .some((following) =>
            ["affected", "impacted", "at", "risk"].includes(following)
          )
      );
      if (!negatedImpact) return match[0];
    }
    match = pattern.exec(text);
  }
  return null;
}

function validateComplaint(complaint) {
  if (!complaint || typeof complaint !== "object" || Array.isArray(complaint)) {
    throw new TypeError("A complaint object is required for analysis.");
  }
  if (
    typeof complaint.title !== "string" ||
    typeof complaint.description !== "string" ||
    typeof complaint.categoryId !== "string" ||
    !complaint.location ||
    typeof complaint.location !== "object"
  ) {
    throw new TypeError("Complaint title, description, category, and location are required.");
  }
  if (
    complaint.severity !== undefined &&
    !["Low", "Moderate", "High", "Urgent"].includes(complaint.severity)
  ) {
    throw new TypeError("Complaint severity is invalid.");
  }
  if (complaint.photoAlts !== undefined && !Array.isArray(complaint.photoAlts)) {
    throw new TypeError("Complaint supporting text must be an array.");
  }
}

function buildTextFields(complaint) {
  return [
    { field: "title", value: complaint.title, weight: TITLE_WEIGHT },
    { field: "description", value: complaint.description, weight: DESCRIPTION_WEIGHT },
    {
      field: "location",
      value: [
        complaint.location.landmarkOrAddress,
        complaint.location.localityDisplayLabel,
      ].filter(Boolean).join(" "),
      weight: LOCATION_WEIGHT,
    },
    ...((complaint.photoAlts || []).map((value, index) => ({
      field: `supportingText[${index}]`,
      value,
      weight: SUPPORTING_TEXT_WEIGHT,
    }))),
  ];
}

function scoreCategories(complaint) {
  const fields = buildTextFields(complaint);
  const results = Object.entries(CATEGORIES)
    .filter(([id]) => id !== "cat-other-civic-issues")
    .map(([id, category]) => {
      const evidence = [];
      for (const keyword of category.keywords) {
        for (const field of fields) {
          if (phraseMatches(field.value, keyword)) {
            evidence.push({
              field: field.field,
              matchedText: keyword,
              weight: field.weight,
            });
          }
        }
      }
      return {
        id,
        name: category.name,
        score: evidence.reduce((total, item) => total + item.weight, 0),
        evidence,
      };
    })
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));

  return results;
}

function confidenceFromScores(topScore, nextScore, isAmbiguous = false) {
  if (topScore <= 0) return 0.25;
  const score =
    0.46 +
    Math.min(0.24, topScore * 0.035) +
    Math.min(0.2, Math.max(0, topScore - nextScore) * 0.045) -
    (isAmbiguous ? 0.12 : 0);
  return Math.round(Math.max(0.25, Math.min(0.9, score)) * 100) / 100;
}

function classifyCategory(complaint) {
  const ranked = scoreCategories(complaint);
  const hasIssueTextEvidence = ranked.some((item) =>
    item.evidence.some((evidence) =>
      evidence.field !== "location" ||
      !GENERIC_LOCATION_TERMS.has(evidence.matchedText)
    )
  );
  const highestScore = hasIssueTextEvidence ? ranked[0]?.score ?? 0 : 0;
  const topMatches = ranked.filter((item) => item.score === highestScore && highestScore > 0);
  const selectedMatch = topMatches.find((item) => item.id === complaint.categoryId);
  const chosen = highestScore === 0
    ? { ...CATEGORIES["cat-other-civic-issues"], id: "cat-other-civic-issues", score: 0, evidence: [] }
    : selectedMatch || topMatches[0];
  const isAmbiguous = topMatches.length > 1;
  const nextScore = ranked.find((item) => item.id !== chosen.id)?.score ?? 0;
  const categoryConfidenceScore = confidenceFromScores(
    highestScore,
    nextScore,
    isAmbiguous
  );
  const alternative = ranked.find((item) => item.id !== chosen.id && item.score > 0) ||
    (CATEGORIES[complaint.categoryId] && complaint.categoryId !== chosen.id
      ? {
          id: complaint.categoryId,
          name: CATEGORIES[complaint.categoryId].name,
          score: 0,
          evidence: [],
        }
      : null);
  const alternativeCategoryConfidenceScore = alternative
    ? confidenceFromScores(alternative.score, chosen.score)
    : null;
  const evidence = chosen.evidence || [];
  let explanation;
  if (highestScore === 0) {
    explanation =
      "No category-specific issue wording matched the title, description, or supporting text. Generic location wording alone is not enough to assign a service category, so Other civic issues is a low-confidence fallback for officer review.";
  } else if (isAmbiguous) {
    explanation =
      `Rule keywords matched more than one category. ${chosen.name} is shown as a provisional suggestion based on the citizen-selected category tie-break; an officer should verify it.`;
  } else {
    const matched = [...new Set(evidence.map((item) => item.matchedText))];
    const sources = [...new Set(evidence.map((item) => item.field))];
    explanation =
      `Matched ${matched.join(", ")} in ${sources.join(", ")} to ${chosen.name}. This is a rule-based text match, not a verified classification.`;
  }
  if (chosen.id !== complaint.categoryId) {
    explanation += ` The suggestion differs from the citizen-selected category (${CATEGORIES[complaint.categoryId]?.name || "unrecognized category"}).`;
  }

  return {
    categoryId: chosen.id,
    categoryName: chosen.name,
    categoryConfidenceScore,
    alternativeCategoryId: alternative?.id ?? null,
    alternativeCategoryName: alternative?.name ?? null,
    alternativeCategoryConfidenceScore,
    explanation,
    evidence,
    isAmbiguous,
  };
}

function collectUrgencyIndicators(complaint) {
  const fields = buildTextFields(complaint).filter((field) => field.field !== "location");
  const allText = fields.map((field) => field.value).join(" ");
  const dimensions = URGENCY_DIMENSIONS.map((dimension) => {
    const evidence = dimension.keywords
      .filter((keyword) => signalMatches(allText, keyword))
      .map((matchedText) => ({ matchedText }));
    return {
      id: dimension.id,
      label: dimension.label,
      status: evidence.length ? "Potential indicator mentioned" : "Not identified in supplied text",
      evidence,
    };
  });
  return {
    dimensions,
    affectedPeopleMentioned: findReportedAffectedPeople(allText),
  };
}

function assessSeverity(complaint) {
  const urgency = collectUrgencyIndicators(complaint);
  const allText = buildTextFields(complaint)
    .filter((field) => field.field !== "location")
    .map((field) => field.value)
    .join(" ");
  const criticalMatched = CRITICAL_SIGNALS.filter((keyword) =>
    signalMatches(allText, keyword)
  );
  const highMatched = HIGH_RISK_SIGNALS.filter((keyword) =>
    signalMatches(allText, keyword)
  );
  const matchedIndicators = urgency.dimensions.filter(
    (dimension) => dimension.evidence.length > 0
  );
  const dimensionIds = new Set(matchedIndicators.map((dimension) => dimension.id));
  const directImpactDimensions = [
    "infrastructureDamage",
    "serviceDisruption",
    "environmentalRisk",
  ].filter((id) => dimensionIds.has(id));
  const hasPopulationOrTimeSignal =
    dimensionIds.has("peoplePotentiallyAffected") ||
    dimensionIds.has("timeSensitivity") ||
    Boolean(urgency.affectedPeopleMentioned);
  const combinedImpact =
    directImpactDimensions.length >= 2 ||
    (directImpactDimensions.length >= 1 && hasPopulationOrTimeSignal);
  const reportedToLevel = {
    Low: 0,
    Moderate: 1,
    High: 2,
    Urgent: 3,
  };
  const levelToSuggested = ["Low", "Medium", "High", "Critical"];
  const evidenceLevel = criticalMatched.length
    ? 3
    : highMatched.length || combinedImpact
      ? 2
      : directImpactDimensions.length || hasPopulationOrTimeSignal
        ? 1
        : 0;
  const reportedLevel = reportedToLevel[complaint.severity || "Moderate"];
  const finalLevel = Math.max(evidenceLevel, reportedLevel);
  const suggestedSeverity = levelToSuggested[finalLevel];
  const ruleRaisedSeverity = evidenceLevel > reportedLevel;
  let confidenceScore;
  let reasoning;

  if (criticalMatched.length > 0) {
    confidenceScore = 0.88;
    reasoning = `The text explicitly contains potential critical-risk wording (${criticalMatched.join(", ")}). This does not verify that the hazard exists; prompt officer assessment is recommended.`;
  } else if (highMatched.length > 0) {
    confidenceScore = 0.76;
    reasoning = `The text contains wording associated with a possible hazard (${highMatched.join(", ")}). An officer must verify the condition and response urgency.`;
  } else if (combinedImpact) {
    confidenceScore = 0.68;
    reasoning = `The text mentions multiple urgency dimensions (${matchedIndicators.map((item) => item.label).join(", ")}). The combination raises the advisory level but does not confirm the impact or its scale.`;
  } else if (directImpactDimensions.length || hasPopulationOrTimeSignal) {
    confidenceScore = 0.56;
    reasoning = `The text mentions ${matchedIndicators.map((item) => item.label).join(", ")}. This supports a cautious baseline assessment only; an officer must verify the reported details.`;
  } else {
    confidenceScore = 0.38;
    reasoning =
      `No explicit urgency rule matched. The ${suggestedSeverity} suggestion mirrors the citizen-reported urgency (${complaint.severity || "not supplied"}); the text did not independently establish severity.`;
  }
  if (!ruleRaisedSeverity && evidenceLevel < reportedLevel) {
    reasoning = `The citizen-reported severity (${complaint.severity}) is higher than the level indicated by the available text rules; the higher report is retained without independent verification. ${reasoning}`;
  }

  const uncertainty = [
    "The rule-based demo cannot verify whether a described hazard is present or how severe it is.",
    urgency.affectedPeopleMentioned
      ? `Affected-person wording is reported as "${urgency.affectedPeopleMentioned}"; no count has been independently verified.`
      : "The number of people affected was not stated and has not been estimated.",
  ];
  return {
    suggestedSeverity,
    confidenceScore,
    reasoning,
    urgencyIndicators: matchedIndicators,
    dimensions: urgency.dimensions,
    affectedPeopleMentioned: urgency.affectedPeopleMentioned,
    uncertainty,
  };
}

function buildMissingInformation(complaint) {
  const missing = [];
  const text = `${complaint.title} ${complaint.description}`.toLowerCase();
  const hasDuration =
    /\b(since|today|yesterday|last night|for \d+|hours?|days?|weeks?|months?)\b/.test(text);
  const hasImpact =
    /\b(affect\w*|impact\w*|pedestrian|vehicle|resident|safety|hazard|blocked|access|households?|homes?|people|families|children|school|business)\b/.test(text);
  const location = complaint.location;
  const hasAddress = Boolean(String(location.landmarkOrAddress ?? "").trim());
  const hasCoordinates = Boolean(location.coordinates);

  if (!hasAddress && !hasCoordinates) {
    missing.push({
      field: "exactLocation",
      question: "What is the exact street or safe map-pin location?",
      reason: "Neither a landmark/address nor map coordinates were supplied.",
    });
  }
  if (!hasAddress) {
    missing.push({
      field: "nearbyLandmark",
      question: "Is there a nearby landmark that can help the field team find the issue?",
      reason: "No nearby landmark or address was supplied.",
    });
  }
  if (!hasDuration) {
    missing.push({
      field: "duration",
      question: "When did the problem begin, or how long has it been present?",
      reason: "The complaint text does not state a duration or start time.",
    });
  }
  if (!hasImpact) {
    missing.push({
      field: "impact",
      question: "Who or what is affected, and how does the issue affect them?",
      reason: "The complaint text does not describe the impact.",
    });
  }
  if (!(complaint.photoUrls || []).length) {
    missing.push({
      field: "supportingPhoto",
      question: "If safe and available, can you attach a recent photo of the issue?",
      reason: "No supporting photo is attached; photo contents may be analyzed by the connected AI vision provider.",
    });
  }
  if (complaint.description.trim().length < 40) {
    missing.push({
      field: "additionalDetails",
      question: "Can you add any other details that may help an officer investigate?",
      reason: "The description is brief, so useful context may be missing.",
    });
  }
  if (
    location.jurisdictionStatus !== "Jurisdiction verified"
  ) {
    missing.push({
      field: "jurisdiction",
      question: "Can the reported location be checked against the municipal jurisdiction?",
      reason: "The supplied jurisdiction status requires human verification; no ward or boundary is inferred from text.",
    });
  }
  return missing;
}

function complaintTokens(complaint) {
  const text = [
    complaint.title,
    complaint.description,
    ...(complaint.photoAlts || []),
  ].filter(Boolean).join(" ");
  return new Set(
    normalizeText(text)
      .split(" ")
      .map((token) => token.length > 4 && token.endsWith("s") ? token.slice(0, -1) : token)
      .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
  );
}

function locationSimilarity(left, right) {
  const leftLocation = normalizeText(
    `${left.location?.landmarkOrAddress || ""} ${left.location?.localityDisplayLabel || ""}`
  );
  const rightLocation = normalizeText(
    `${right.location?.landmarkOrAddress || ""} ${right.location?.localityDisplayLabel || ""}`
  );
  if (!leftLocation || !rightLocation) return 0;
  if (leftLocation === rightLocation) return 1;
  const leftLocality = normalizeText(left.location?.localityDisplayLabel || "");
  const rightLocality = normalizeText(right.location?.localityDisplayLabel || "");
  if (leftLocality && leftLocality === rightLocality) return 0.8;
  const leftTokens = new Set(leftLocation.split(" ").filter((token) => token.length > 3));
  const rightTokens = new Set(rightLocation.split(" ").filter((token) => token.length > 3));
  const shared = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  return shared ? Math.min(0.55, shared / Math.max(leftTokens.size, rightTokens.size)) : 0;
}

function findRelatedComplaints(complaint, candidates = []) {
  const currentTokens = complaintTokens(complaint);
  return candidates
    .filter((candidate) => candidate && candidate.id !== complaint.id && candidate.referenceNumber)
    .map((candidate) => {
      const candidateTokens = complaintTokens(candidate);
      const sharedTerms = [...currentTokens].filter((token) => candidateTokens.has(token));
      const tokenDice = currentTokens.size + candidateTokens.size
        ? (2 * sharedTerms.length) / (currentTokens.size + candidateTokens.size)
        : 0;
      const sameCategory = candidate.categoryId === complaint.categoryId;
      const locationScore = locationSimilarity(complaint, candidate);
      const score =
        tokenDice * 0.55 +
        (sameCategory ? 0.2 : 0) +
        locationScore * 0.25;
      const reasons = [];
      if (sharedTerms.length) {
        reasons.push(`Shared wording: ${sharedTerms.slice(0, 5).join(", ")}.`);
      }
      if (sameCategory) {
        reasons.push(`Both reports use ${CATEGORIES[complaint.categoryId]?.name || "the same service category"}.`);
      }
      if (locationScore >= 0.8) {
        reasons.push("The reported locality or landmark matches.");
      } else if (locationScore > 0) {
        reasons.push("Some location wording overlaps.");
      }
      return {
        match: {
          referenceNumber: candidate.referenceNumber,
          similarityScore: Math.round(score * 100) / 100,
          reason: reasons.join(" "),
        },
        sharedTermCount: sharedTerms.length,
      };
    })
    .filter(
      (match) =>
        match.match.similarityScore >= RELATED_COMPLAINT_THRESHOLD &&
        match.sharedTermCount >= 2
    )
    .sort(
      (left, right) =>
        right.match.similarityScore - left.match.similarityScore
    )
    .slice(0, MAX_RELATED_COMPLAINTS)
    .map(({ match }) => match);
}

function analyzeComplaint(
  complaint,
  analysisId = `ai-${randomUUID()}`,
  generatedAt = new Date(),
  relatedComplaints = []
) {
  validateComplaint(complaint);
  const category = classifyCategory(complaint);
  const severity = assessSeverity(complaint);
  const missingInformation = buildMissingInformation(complaint);
  const related = findRelatedComplaints(complaint, relatedComplaints);
  const requiresReview =
    category.isAmbiguous ||
    category.categoryConfidenceScore < 0.65 ||
    complaint.description.trim().length < 20 ||
    complaint.location.jurisdictionStatus !== "Jurisdiction verified";
  const textEvidence = category.evidence.map((item) => ({
    field: item.field,
    matchedText: item.matchedText,
    reason: `Matched category rule for ${category.categoryName}.`,
  }));
  const severityEvidence = severity.urgencyIndicators.flatMap((indicator) =>
    indicator.evidence.map((item) => ({
      field: "title or description",
      matchedText: item.matchedText,
      reason: indicator.label,
    }))
  );
  const uncertainty = [
    ...severity.uncertainty,
    ...(category.isAmbiguous
      ? ["More than one category received the same top rule score."]
      : []),
    "When a local AI vision provider is connected, uploaded photographs may be analyzed to suggest category and urgency; real-world events are verified by municipal officers.",
    ...(related.length
      ? ["Similarity is a text/location heuristic; possible matches are not confirmed duplicates."]
      : []),
  ];
  const officerVerification = [
    "Confirm the issue and urgency using appropriate field or evidence review.",
    "Verify the service category and routing before assignment.",
    "Check jurisdiction using authoritative municipal records; do not infer a ward from complaint wording.",
    "Review possible related complaints manually; do not merge based on similarity alone.",
    "Inspect any submitted photographs independently; when connected, the AI vision provider may analyze image contents.",
  ];
  const alternativeDescription = category.alternativeCategoryId
    ? `Alternative category: ${category.alternativeCategoryName} (heuristic score ${category.alternativeCategoryConfidenceScore}).`
    : "No sufficiently supported alternative category was identified.";

  return {
    id: analysisId,
    complaintId: complaint.id,
    analysisType: "rule_based_demo",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer: DISCLAIMER,
    analysisStatus: requiresReview ? "Requires Review" : "Completed",
    suggestedCategoryId: category.categoryId,
    categoryExplanation: `${category.explanation} ${alternativeDescription}`,
    categoryConfidenceScore: category.categoryConfidenceScore,
    alternativeCategoryId: category.alternativeCategoryId,
    alternativeCategoryConfidenceScore: category.alternativeCategoryConfidenceScore,
    suggestedSeverity: severity.suggestedSeverity,
    priorityExplanation: severity.reasoning,
    severityConfidenceScore: severity.confidenceScore,
    urgencyIndicators: severity.urgencyIndicators,
    severityDimensions: severity.dimensions,
    affectedPeopleMentioned: severity.affectedPeopleMentioned,
    clarificationQuestions: missingInformation.map((item) => item.question),
    missingInformation,
    relatedComplaints: related,
    explainability: {
      detected: [...textEvidence, ...severityEvidence],
      influentialDetails: [...textEvidence, ...severityEvidence],
      uncertain: uncertainty,
      officerVerification,
    },
    extractedInfo: [
      `Reported issue: ${complaint.title || "No title supplied"}`,
      `Citizen-selected category: ${CATEGORIES[complaint.categoryId]?.name || "Not available"}`,
      `Reported location text: ${[
        complaint.location.localityDisplayLabel,
        complaint.location.landmarkOrAddress,
      ].filter(Boolean).join(" — ") || "Not supplied"}`,
      `Citizen-reported urgency: ${complaint.severity || "Not supplied"}`,
      `Supporting text entries: ${(complaint.photoAlts || []).length}; photo contents may be analyzed by the connected AI vision provider.`,
    ],
    evidenceSummary:
      "This deterministic rule-based demo uses complaint title, description, selected category, location text, and supplied supporting text metadata. When a local AI vision provider is connected, uploaded photos are analyzed to suggest category, urgency, and description.",
    confidence: null,
    uncertainOrMissingInfo: missingInformation.map((item) => item.question),
    suggestedServiceGroup: CATEGORIES[category.categoryId]?.group ?? null,
    humanReviewStatus: "Pending Officer Review",
    officerCategoryOverrideId: null,
    officerSeverityOverride: null,
    officerReviewedAt: null,
    generatedAt: generatedAt.toISOString(),
  };
}

function createFailedAnalysis(
  complaint,
  analysisId = `ai-${randomUUID()}`,
  generatedAt = new Date()
) {
  return {
    id: analysisId,
    complaintId: complaint?.id ?? "unknown",
    analysisType: "rule_based_demo",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer: DISCLAIMER,
    analysisStatus: "Failed",
    suggestedCategoryId: null,
    categoryExplanation: "Analysis could not be completed. Review the complaint details manually.",
    categoryConfidenceScore: null,
    alternativeCategoryId: null,
    alternativeCategoryConfidenceScore: null,
    suggestedSeverity: null,
    priorityExplanation: "No urgency suggestion is available because analysis failed.",
    severityConfidenceScore: null,
    urgencyIndicators: [],
    severityDimensions: [],
    affectedPeopleMentioned: null,
    clarificationQuestions: [],
    missingInformation: [],
    relatedComplaints: [],
    explainability: {
      detected: [],
      influentialDetails: [],
      uncertain: ["Analysis failed; no recommendation should be inferred."],
      officerVerification: ["Review the complaint manually."],
    },
    extractedInfo: [],
    evidenceSummary: "No analysis evidence is available.",
    confidence: null,
    uncertainOrMissingInfo: [],
    suggestedServiceGroup: null,
    humanReviewStatus: "Pending Officer Review",
    officerCategoryOverrideId: null,
    officerSeverityOverride: null,
    officerReviewedAt: null,
    generatedAt: generatedAt.toISOString(),
  };
}

function analyzeComplaintSafely(
  complaint,
  analysisId,
  generatedAt,
  relatedComplaints = [],
  analyzer = analyzeComplaint,
  logger = console
) {
  try {
    return analyzer(complaint, analysisId, generatedAt, relatedComplaints);
  } catch (error) {
    logger.error("Rule-based complaint analysis failed", {
      analysisId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return createFailedAnalysis(complaint, analysisId, generatedAt);
  }
}

module.exports = {
  analyzeComplaint,
  analyzeComplaintSafely,
  createFailedAnalysis,
  findRelatedComplaints,
  CATEGORIES,
  DISCLAIMER,
};
