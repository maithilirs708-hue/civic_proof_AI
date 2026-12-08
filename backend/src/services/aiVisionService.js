const fs = require("node:fs/promises");
const { env } = require("../config/env");
const { HttpError } = require("../utils/httpError");

const SUPPORTED_CATEGORIES = [
  "Roads and footpaths",
  "Streetlights",
  "Garbage and waste management",
  "Water supply",
  "Drainage and sewage",
  "Public sanitation",
  "Other civic infrastructure",
];

const SUPPORTED_SEVERITIES = ["Low", "Moderate", "High", "Urgent"];

const SUPPORTED_SERVICE_GROUPS = [
  "Roads & footpaths",
  "Drainage & sewerage",
  "Solid waste management",
  "Water supply",
  "Electrical & street lighting",
  "Public health & sanitation",
  "Other civic infrastructure",
];

const CATEGORY_ALIASES = {
  "roads and potholes": "Roads and footpaths",
  "road and potholes": "Roads and footpaths",
  "potholes": "Roads and footpaths",
  "road damage": "Roads and footpaths",
  "roads": "Roads and footpaths",
  "footpaths": "Roads and footpaths",
  "streetlight": "Streetlights",
  "street lights": "Streetlights",
  "streetlights": "Streetlights",
  "lighting": "Streetlights",
  "garbage": "Garbage and waste management",
  "waste": "Garbage and waste management",
  "trash": "Garbage and waste management",
  "rubbish": "Garbage and waste management",
  "litter": "Garbage and waste management",
  "water": "Water supply",
  "water supply": "Water supply",
  "water leak": "Water supply",
  "pipe leak": "Water supply",
  "drainage": "Drainage and sewage",
  "drain": "Drainage and sewage",
  "sewage": "Drainage and sewage",
  "stormwater": "Drainage and sewage",
  "blocked drain": "Drainage and sewage",
  "sanitation": "Public sanitation",
  "toilet": "Public sanitation",
  "septic": "Public sanitation",
  "sewage treatment": "Public sanitation",
};

const IN_FLIGHT_REQUESTS = new Map();

const SEVERITY_MAP = {};
for (const severity of SUPPORTED_SEVERITIES) {
  SEVERITY_MAP[severity.toLowerCase()] = severity;
}

const SERVICE_GROUP_MAP = {};
for (const group of SUPPORTED_SERVICE_GROUPS) {
  SERVICE_GROUP_MAP[group.toLowerCase()] = group;
}

const CATEGORY_ID_OVERRIDES = {
  "roads and footpaths": "cat-roads-footpaths",
};

function categoryIdFromName(name) {
  const key = String(name ?? "").trim().toLowerCase();
  const matched = CATEGORY_ALIASES[key] ?? key;
  const resolved = CATEGORY_ALIASES[matched] ?? matched;
  const finalName = SUPPORTED_CATEGORIES.includes(resolved)
    ? resolved
    : "Other civic infrastructure";
  const overrideId = CATEGORY_ID_OVERRIDES[key] ?? CATEGORY_ID_OVERRIDES[finalName.toLowerCase()];
  const id = overrideId ?? `cat-${finalName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")}`;
  return {
    id,
    name: finalName,
  };
}

function severityFromValue(value) {
  const key = String(value ?? "").trim().toLowerCase();
  return SEVERITY_MAP[key] ?? "Moderate";
}

function serviceGroupFromValue(value) {
  const key = String(value ?? "").trim().toLowerCase();
  return SERVICE_GROUP_MAP[key] ?? "Other civic infrastructure";
}

const CONFIDENCE_STRING_MAP = {
  "very low": 10,
  "low": 30,
  "moderate": 55,
  "medium": 55,
  "high": 80,
  "very high": 95,
};

function confidenceFromValue(value) {
  if (value === null || value === undefined) return null;
  const str = String(value ?? "").trim();
  if (str.length === 0) return null;
  const num = Number.parseFloat(str);
  if (!Number.isNaN(num)) {
    if (num < 0) return 0;
    if (num <= 1) return Math.round(num * 100);
    if (num > 100) return 100;
    return Math.round(num);
  }
  const mapped = CONFIDENCE_STRING_MAP[str.toLowerCase()];
  if (mapped !== undefined) return mapped;
  return null;
}

const PLACEHOLDER_PHRASES = [
  "short description of",
  "any visible public safety risks",
  "one of:",
  "limitations or things you cannot determine",
  "describe only what is visibly damaged",
  "number between 0 and 100",
];

function containsPlaceholder(text) {
  if (!text || typeof text !== "string") return true;
  const lower = text.toLowerCase();
  return PLACEHOLDER_PHRASES.some((phrase) => lower.includes(phrase.toLowerCase()));
}

function isPlaceholderValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return containsPlaceholder(value) || value.trim().length === 0;
  if (typeof value === "number") return Number.isNaN(value) || value < 0;
  return false;
}

function validateAnalysisResult(parsed) {
  const problems = [];

  if (isPlaceholderValue(parsed.detectedIssue) || containsPlaceholder(parsed.detectedIssue)) {
    problems.push("detectedIssue");
  }
  if (isPlaceholderValue(parsed.category) || containsPlaceholder(parsed.category)) {
    problems.push("category");
  }
  if (isPlaceholderValue(parsed.visibleDamageDescription) || containsPlaceholder(parsed.visibleDamageDescription)) {
    problems.push("visibleDamageDescription");
  }
  if (isPlaceholderValue(parsed.severity) || containsPlaceholder(parsed.severity)) {
    problems.push("severity");
  }
  if (isPlaceholderValue(parsed.confidence) || containsPlaceholder(String(parsed.confidence))) {
    problems.push("confidence");
  }

  return problems;
}

async function analyzeWithOllama(filePath, _mimeType) {
  const inFlight = IN_FLIGHT_REQUESTS.get(filePath);
  if (inFlight) {
    return inFlight;
  }

  const promise = (async () => {
    try {
      const uploadStart = Date.now();
      const base64Image = await readImageBase64(filePath);
      const uploadMs = Date.now() - uploadStart;

      const prompt = `You are a civic infrastructure vision analyst. Describe ONLY what is visible in this image.

The image may show: pothole, cracked pavement, broken footpath, garbage overflow, blocked drain, water leak, unlit streetlight, damaged sign, or similar civic issue.

Return valid JSON with exactly these fields:
- detectedIssue: one sentence describing what you actually see (e.g., "A deep pothole in the road with broken edges"). No placeholder text.
- category: exactly one of: Roads and footpaths, Streetlights, Garbage and waste management, Water supply, Drainage and sewage, Public sanitation, Other civic infrastructure.
- visibleDamageDescription: specific visible damage observed.
- severity: exactly one: Low, Moderate, High, or Urgent.
- publicSafetyRisks: visible safety risks, or exactly "none visible".
- recommendedServiceGroup: exactly one of: Roads & footpaths, Drainage & sewerage, Solid waste management, Water supply, Electrical & street lighting, Public health & sanitation, Other civic infrastructure.
- confidence: number 0-100, or "low"/"moderate"/"high".
- uncertainty: what you cannot determine from the image alone.

Do not use template phrases. Do not claim exact location, ownership, or jurisdiction. Distinguish visible evidence from inference. JSON only, no markdown fences.`;

      let response;
      const inferenceStart = Date.now();
      try {
        response = await fetch(`${env.ollamaBaseUrl}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: env.ollamaModel,
            prompt,
            images: [base64Image],
            stream: false,
            format: "json",
            options: { temperature: 0.1, num_keep_alive: 300 },
          }),
          signal: AbortSignal.timeout(env.ollamaTimeoutMs),
        });
      } catch (error) {
        if (error.name === "TimeoutError" || error.message.includes("aborted")) {
          throw new HttpError(
            504,
            "OLLAMA_TIMEOUT",
            "The local vision model timed out. Please select category and urgency manually."
          );
        }
        throw new HttpError(
          502,
          "OLLAMA_ERROR",
          "Unable to reach the local Ollama vision service. Please select category and urgency manually."
        );
      }
      const inferenceMs = Date.now() - inferenceStart;

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new HttpError(
          502,
          "OLLAMA_ERROR",
          `Ollama returned HTTP ${response.status}: ${errorText.slice(0, 200)}`
        );
      }

      let data;
      try {
        data = await response.json();
      } catch {
        throw new HttpError(502, "OLLAMA_ERROR", "Ollama returned an invalid response.");
      }

      const content = data.response ?? "";
      if (!content) {
        throw new HttpError(502, "OLLAMA_ERROR", "Ollama returned an empty response.");
      }

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch {
        const jsonMatch =
          content.match(/```json\n([\s\S]*?)\n```/) ||
          content.match(/```\n([\s\S]*?)\n```/) ||
          content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[1] ?? jsonMatch[0]);
          } catch {
            throw new HttpError(502, "OLLAMA_ERROR", "Ollama returned unparseable results.");
          }
        } else {
          throw new HttpError(502, "OLLAMA_ERROR", "Ollama returned unparseable results.");
        }
      }

      const validationProblems = validateAnalysisResult(parsed);
      if (validationProblems.length > 0) {
        throw new HttpError(
          502,
          "OLLAMA_INVALID_ANALYSIS",
          `Ollama returned placeholder or incomplete analysis for: ${validationProblems.join(", ")}. Please select category and urgency manually.`
        );
      }

      const categoryResult = categoryIdFromName(parsed.category);
      const severity = severityFromValue(parsed.severity);
      const serviceGroup = serviceGroupFromValue(parsed.recommendedServiceGroup);
      const confidence = confidenceFromValue(parsed.confidence);

      if (isPlaceholderValue(categoryResult.id) || categoryResult.id === "cat-other-civic-infrastructure" && containsPlaceholder(parsed.category)) {
        throw new HttpError(
          502,
          "OLLAMA_INVALID_ANALYSIS",
          "Ollama returned an unrecognized category. Please select category and urgency manually."
        );
      }

      return {
        provider: "ollama",
        model: env.ollamaModel,
        detectedIssue: String(parsed.detectedIssue ?? ""),
        suggestedCategoryId: categoryResult.id,
        suggestedCategoryName: categoryResult.name,
        visibleDamageDescription: String(parsed.visibleDamageDescription ?? ""),
        suggestedSeverity: severity,
        publicSafetyRisks: String(parsed.publicSafetyRisks ?? "none visible"),
        recommendedServiceGroup: serviceGroup,
        confidence,
        uncertainty: String(parsed.uncertainty ?? ""),
        evidenceSummary: String(
          parsed.visibleDamageDescription ??
            parsed.detectedIssue ??
            "AI analysis completed."
        ),
        rawResponse: content,
        timingMs: {
          upload: uploadMs,
          inference: inferenceMs,
          total: uploadMs + inferenceMs,
        },
      };
    } finally {
      IN_FLIGHT_REQUESTS.delete(filePath);
    }
  })();

  IN_FLIGHT_REQUESTS.set(filePath, promise);
  return promise;
}

async function analyzeWithOpenAI(filePath, mimeType) {
  if (!env.aiVisionApiKey) {
    throw new HttpError(
      503,
      "AI_SERVICE_UNAVAILABLE",
      "No AI vision provider is configured. Set OLLAMA_MODEL for local Ollama, or AI_VISION_API_KEY for a remote provider."
    );
  }

  let imageBuffer;
  try {
    imageBuffer = await fs.readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new HttpError(404, "IMAGE_NOT_FOUND", "The uploaded image was not found on the server.");
    }
    throw new HttpError(500, "IMAGE_READ_ERROR", "Could not read the uploaded image for analysis.");
  }

  const base64Image = imageBuffer.toString("base64");
  const dataUrl = `data:${mimeType};base64,${base64Image}`;

  let response;
  try {
    response = await fetch(`${env.aiVisionBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.aiVisionApiKey}`,
      },
      body: JSON.stringify({
        model: env.aiVisionModel,
        messages: [
          {
            role: "system",
            content:
              "You are a civic infrastructure analyst. Analyze the uploaded image and respond only with valid JSON.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this civic complaint image. Return JSON only:
{
  "detectedIssue": "one sentence describing what you see in the image",
  "category": "one of: Roads and footpaths, Streetlights, Garbage and waste management, Water supply, Drainage and sewage, Public sanitation, Other civic infrastructure",
  "visibleDamageDescription": "specific visible damage observed",
  "severity": "one of: Low, Moderate, High, Urgent",
  "publicSafetyRisks": "visible safety risks, or exactly 'none visible'",
  "recommendedServiceGroup": "one of: Roads & footpaths, Drainage & sewerage, Solid waste management, Water supply, Electrical & street lighting, Public health & sanitation, Other civic infrastructure",
  "confidence": number between 0 and 100,
  "uncertainty": "what you cannot determine from the image alone"
}

Do not use template phrases. Do not claim exact location, ownership, or jurisdiction. Distinguish visible evidence from inference.`,
              },
              {
                type: "image_url",
                image_url: { url: dataUrl },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.1,
      }),
      signal: AbortSignal.timeout(env.aiVisionTimeoutMs),
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.message.includes("aborted")) {
      throw new HttpError(
        504,
        "AI_SERVICE_TIMEOUT",
        "The AI vision service timed out. Please select category and urgency manually."
      );
    }
    throw new HttpError(
      502,
      "AI_SERVICE_ERROR",
      "Unable to reach the AI vision service. Please select category and urgency manually."
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new HttpError(
      502,
      "AI_SERVICE_ERROR",
      `AI vision service returned HTTP ${response.status}: ${errorText.slice(0, 200)}`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new HttpError(502, "AI_SERVICE_ERROR", "AI vision service returned an invalid response.");
  }

  const content = data.choices?.[0]?.message?.content ?? "";
  if (!content) {
    throw new HttpError(502, "AI_SERVICE_ERROR", "AI vision service returned an empty response.");
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    const jsonMatch =
      content.match(/```json\n([\s\S]*?)\n```/) ||
      content.match(/```\n([\s\S]*?)\n```/) ||
      content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[1] ?? jsonMatch[0]);
      } catch {
        throw new HttpError(502, "AI_SERVICE_ERROR", "AI vision service returned unparseable results.");
      }
    } else {
      throw new HttpError(502, "AI_SERVICE_ERROR", "AI vision service returned unparseable results.");
    }
  }

  const validationProblems = validateAnalysisResult(parsed);
  if (validationProblems.length > 0) {
    throw new HttpError(
      502,
      "AI_SERVICE_INVALID_ANALYSIS",
      `AI vision service returned placeholder or incomplete analysis for: ${validationProblems.join(", ")}. Please select category and urgency manually.`
    );
  }

  const categoryResult = categoryIdFromName(parsed.category);
  const severity = severityFromValue(parsed.severity);
  const serviceGroup = serviceGroupFromValue(parsed.recommendedServiceGroup);
  const confidence = confidenceFromValue(parsed.confidence);

  return {
    provider: "openai",
    model: env.aiVisionModel,
    detectedIssue: String(parsed.detectedIssue ?? ""),
    suggestedCategoryId: categoryResult.id,
    suggestedCategoryName: categoryResult.name,
    visibleDamageDescription: String(parsed.visibleDamageDescription ?? ""),
    suggestedSeverity: severity,
    publicSafetyRisks: String(parsed.publicSafetyRisks ?? "none visible"),
    recommendedServiceGroup: serviceGroup,
    confidence,
    uncertainty: String(parsed.uncertainty ?? ""),
    evidenceSummary: String(
      parsed.visibleDamageDescription ??
        parsed.detectedIssue ??
        "AI analysis completed."
    ),
    rawResponse: content,
  };
}

async function readImageBase64(filePath) {
  let imageBuffer;
  try {
    imageBuffer = await fs.readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new HttpError(404, "IMAGE_NOT_FOUND", "The uploaded image was not found on the server.");
    }
    throw new HttpError(500, "IMAGE_READ_ERROR", "Could not read the uploaded image for analysis.");
  }
  return imageBuffer.toString("base64");
}

async function analyzeImage(filePath, _mimeType) {
  const provider = env.aiVisionProvider;

  if (provider === "ollama") {
    if (!env.ollamaModel) {
      return {
        analysisUnavailable: true,
        provider: "ollama",
        message:
          "Ollama is not configured. Set OLLAMA_MODEL to enable local image analysis.",
        suggestedCategoryId: null,
        suggestedCategoryName: null,
        suggestedSeverity: null,
        confidence: 0,
        evidenceSummary:
          "AI image analysis is currently unavailable. Please select the complaint category and urgency manually.",
      };
    }
    try {
      return await analyzeWithOllama(filePath, _mimeType);
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(
        502,
        "OLLAMA_ERROR",
        `Ollama analysis failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  // Default: OpenAI-compatible remote provider
  if (!env.aiVisionApiKey) {
    return {
      analysisUnavailable: true,
      provider: "openai",
      message:
        "No AI vision provider is configured. Set OLLAMA_MODEL for local Ollama, or AI_VISION_API_KEY for a remote provider.",
      suggestedCategoryId: null,
      suggestedCategoryName: null,
      suggestedSeverity: null,
      confidence: 0,
      evidenceSummary:
        "AI image analysis is currently unavailable. Please select the complaint category and urgency manually.",
    };
  }
  return await analyzeWithOpenAI(filePath, _mimeType);
}

module.exports = {
  analyzeImage,
  SUPPORTED_CATEGORIES,
  SUPPORTED_SEVERITIES,
  SUPPORTED_SERVICE_GROUPS,
};
