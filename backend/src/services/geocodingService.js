const { env } = require("../config/env");
const { HttpError } = require("../utils/httpError");

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const DEFAULT_MIN_INTERVAL_MS = 1050;
const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
const EARTH_RADIUS_METERS = 6_371_008.8;
const MAX_NEAREST_PLACE_DISTANCE_METERS = 150;
const APPROXIMATE_DISTANCE_THRESHOLD_METERS = 100;

const MICRO_POI_TYPES = new Set([
  "atm",
  "vending_machine",
  "bench",
  "waste_basket",
  "post_box",
  "telephone",
  "recycling",
  "toilets",
  "parking_space",
  "bicycle_parking",
  "drinking_water",
  "parcel_locker",
]);

const RELAXED_STOP_WORDS = new Set([
  "engineering",
  "medical",
  "degree",
  "college",
  "school",
  "institute",
  "university",
  "hospital",
  "polytechnic",
  "campus",
  "office",
  "building",
  "and",
  "of",
  "for",
]);

function isMicroPoi(category, type) {
  const normalizedType = typeof type === "string" ? type.trim().toLowerCase() : "";
  const normalizedCategory = typeof category === "string" ? category.trim().toLowerCase() : "";
  if (MICRO_POI_TYPES.has(normalizedType)) return true;
  if (normalizedCategory === "amenity" && normalizedType === "atm") return true;
  return false;
}

function distanceMetersBetween(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const bounded = Math.min(1, Math.max(0, a));
  return Math.round(
    2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(bounded), Math.sqrt(1 - bounded))
  );
}

function deduplicateParts(parts) {
  const uniqueParts = [];
  for (const part of parts) {
    if (typeof part !== "string") continue;
    const normalized = part.trim();
    if (!normalized) continue;
    if (!uniqueParts.some((existing) => existing.toLowerCase() === normalized.toLowerCase())) {
      uniqueParts.push(normalized);
    }
  }
  return uniqueParts;
}

function formatReadableAddress(payload, nearestPlaceOverride = null) {
  if (!payload || typeof payload !== "object") return null;

  const addr = payload.address && typeof payload.address === "object" ? payload.address : {};
  const microPoi =
    isMicroPoi(payload.category, payload.type) ||
    isMicroPoi(payload.class, payload.addresstype);

  const primaryName =
    nearestPlaceOverride && typeof nearestPlaceOverride === "string"
      ? nearestPlaceOverride.trim()
      : !microPoi && payload.name && payload.name !== addr.road
        ? payload.name
        : null;

  const street = [addr.house_number, addr.road || addr.pedestrian || addr.footway || addr.path]
    .filter(Boolean)
    .join(" ");

  const parts = deduplicateParts([
    primaryName,
    street || null,
    addr.neighbourhood || addr.suburb || addr.quarter || addr.hamlet || null,
    addr.village || addr.town || addr.city || addr.municipality || null,
    addr.state_district || addr.county || null,
    addr.state || null,
    addr.postcode || null,
  ]);

  const candidate =
    parts.length > 0
      ? parts.join(", ")
      : typeof payload.display_name === "string" && !microPoi
        ? payload.display_name.trim()
        : "";

  if (!candidate) return null;
  return candidate.length > 300 ? `${candidate.slice(0, 297).trimEnd()}...` : candidate;
}

function extractLocationFields(payload, nearestPlaceOverride = null) {
  const addr = payload?.address && typeof payload.address === "object" ? payload.address : {};
  return {
    address: formatReadableAddress(payload, nearestPlaceOverride),
    displayName:
      typeof payload?.display_name === "string" && payload.display_name.trim()
        ? payload.display_name.trim().slice(0, 300)
        : null,
    locality: addr.neighbourhood || addr.suburb || addr.quarter || addr.village || null,
    city: addr.town || addr.city || addr.municipality || addr.village || null,
    state: addr.state || null,
    country: addr.country || null,
  };
}

function buildRelaxedSearchQuery(query) {
  const tokens = query
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  const kept = tokens.filter((token) => {
    const clean = token.toLowerCase().replace(/[^a-z0-9]/g, "");
    return clean.length > 0 && !RELAXED_STOP_WORDS.has(clean);
  });
  const relaxed = kept.join(", ");
  if (relaxed.length < 3 || relaxed.toLowerCase() === query.trim().toLowerCase()) {
    return null;
  }
  return relaxed;
}

function formatPhotonFeatureAddress(props) {
  const parts = deduplicateParts([
    props.name || null,
    [props.housenumber, props.street].filter(Boolean).join(" ") || null,
    props.district || props.locality || null,
    props.city || props.town || props.village || null,
    props.county || null,
    props.state || null,
    props.postcode || null,
  ]);
  const text = parts.join(", ");
  return text.length > 300 ? `${text.slice(0, 297).trimEnd()}...` : text;
}

function createGeocodingService(options = {}) {
  const baseUrl = (options.baseUrl || env.geocoderBaseUrl).replace(/\/$/, "");
  const photonBaseUrl = (
    options.photonBaseUrl !== undefined
      ? options.photonBaseUrl
      : options.fetchImpl
        ? ""
        : env.photonBaseUrl
  ).replace(/\/$/, "");
  const userAgent = options.userAgent || env.geocoderUserAgent;
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : env.geocoderTimeoutMs;
  const minIntervalMs = Number.isFinite(options.minIntervalMs) ? options.minIntervalMs : DEFAULT_MIN_INTERVAL_MS;
  const cacheTtlMs = Number.isFinite(options.cacheTtlMs) ? options.cacheTtlMs : CACHE_TTL_MS;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  const reverseCache = new Map();
  const searchCache = new Map();
  let queue = Promise.resolve();
  let lastRequestAt = 0;

  function pruneCache(cache, now) {
    for (const [key, entry] of cache) {
      if (entry.expiresAt <= now) cache.delete(key);
    }
    while (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey === undefined) break;
      cache.delete(oldestKey);
    }
  }

  function enqueueNominatim(task) {
    const run = queue.then(async () => {
      const elapsed = Date.now() - lastRequestAt;
      if (minIntervalMs > 0 && elapsed < minIntervalMs) {
        await new Promise((resolve) => setTimeout(resolve, minIntervalMs - elapsed));
      }
      lastRequestAt = Date.now();
      return task();
    });
    queue = run.catch(() => {});
    return run;
  }

  async function fetchJsonWithTimeout(url, customTimeoutMs = timeoutMs) {
    let response;
    try {
      response = await fetchImpl(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": userAgent,
        },
        signal: AbortSignal.timeout(customTimeoutMs),
      });
    } catch (error) {
      if (error && (error.name === "TimeoutError" || error.name === "AbortError")) {
        throw new HttpError(
          504,
          "GEOCODER_TIMEOUT",
          "Address lookup timed out. You can still enter the address manually."
        );
      }
      throw new HttpError(
        503,
        "GEOCODER_UNAVAILABLE",
        "Unable to reach the address lookup service. Check your internet connection or enter the address manually."
      );
    }

    if (response.status === 429) {
      throw new HttpError(
        429,
        "GEOCODER_RATE_LIMITED",
        "Address lookup is temporarily busy. Please wait a moment or enter the address manually."
      );
    }

    if (!response.ok) {
      throw new HttpError(
        502,
        "GEOCODER_ERROR",
        "Address lookup failed. You can still enter the address manually."
      );
    }

    try {
      return await response.json();
    } catch {
      throw new HttpError(
        502,
        "GEOCODER_INVALID_RESPONSE",
        "Address lookup returned an unreadable response. Please enter the address manually."
      );
    }
  }

  async function lookupNearestPhotonPlace(lat, lng) {
    if (!photonBaseUrl || photonBaseUrl === "disabled") return null;
    try {
      const url = new URL(`${photonBaseUrl}/reverse`);
      url.searchParams.set("lat", String(lat));
      url.searchParams.set("lon", String(lng));
      url.searchParams.set("limit", "5");
      const data = await fetchJsonWithTimeout(url.toString(), Math.min(timeoutMs, 3500));
      const features = Array.isArray(data?.features) ? data.features : [];
      let best = null;
      for (const feature of features) {
        const coords = feature?.geometry?.coordinates;
        const props = feature?.properties;
        if (!Array.isArray(coords) || coords.length < 2 || !props?.name) continue;
        if (isMicroPoi(props.osm_key, props.osm_value)) continue;
        if (props.osm_key === "place" && props.osm_value === "postcode") continue;
        const dist = distanceMetersBetween(lat, lng, Number(coords[1]), Number(coords[0]));
        if (dist === null || dist > MAX_NEAREST_PLACE_DISTANCE_METERS) continue;
        if (!best || dist < best.distanceMeters) {
          best = { name: String(props.name).trim(), distanceMeters: dist };
        }
      }
      return best;
    } catch {
      return null;
    }
  }

  async function reverseGeocode({ lat, lng, lang = "en" }) {
    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      throw new HttpError(400, "INVALID_COORDINATES", "Valid latitude and longitude are required.");
    }

    const normalizedLang = lang === "kn" ? "kn" : "en";
    const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)},${normalizedLang}`;
    const now = Date.now();
    const cached = reverseCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return { ...cached.value, cached: true };
    }

    if (typeof fetchImpl !== "function") {
      throw new HttpError(503, "GEOCODER_UNAVAILABLE", "Address lookup is unavailable in this runtime.");
    }

    const url = new URL(`${baseUrl}/reverse`);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lon", String(lng));
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("zoom", "17");
    url.searchParams.set("accept-language", normalizedLang === "kn" ? "kn,en" : "en");

    const [nominatimPayload, nearestPhoton] = await Promise.all([
      enqueueNominatim(() => fetchJsonWithTimeout(url.toString())),
      lookupNearestPhotonPlace(lat, lng),
    ]);

    if (nominatimPayload?.error) {
      const emptyResult = {
        address: nearestPhoton?.name || null,
        displayName: nearestPhoton?.name || null,
        nearestPlace: nearestPhoton?.name || null,
        matchDistanceMeters: nearestPhoton?.distanceMeters ?? null,
        isApproximate: true,
        locality: null,
        city: null,
        state: null,
        country: null,
        attribution: OSM_ATTRIBUTION,
      };
      pruneCache(reverseCache, Date.now());
      reverseCache.set(cacheKey, { expiresAt: Date.now() + cacheTtlMs, value: emptyResult });
      return { ...emptyResult, cached: false };
    }

    const microPoiMatched =
      isMicroPoi(nominatimPayload?.category, nominatimPayload?.type) ||
      isMicroPoi(nominatimPayload?.class, nominatimPayload?.addresstype);
    const nominatimDistance = distanceMetersBetween(
      lat,
      lng,
      Number(nominatimPayload?.lat),
      Number(nominatimPayload?.lon)
    );
    const nearestPlace = nearestPhoton?.name || (!microPoiMatched && nominatimPayload?.name ? String(nominatimPayload.name).trim() : null);
    const effectiveDistance =
      nearestPhoton?.distanceMeters !== undefined
        ? nearestPhoton.distanceMeters
        : nominatimDistance;

    const fields = extractLocationFields(nominatimPayload, nearestPhoton?.name || null);
    const hasStreetOrPlace = Boolean(
      nearestPlace ||
        nominatimPayload?.address?.road ||
        nominatimPayload?.address?.neighbourhood ||
        nominatimPayload?.address?.suburb ||
        nominatimPayload?.address?.village
    );
    const isApproximate = Boolean(
      microPoiMatched ||
        !hasStreetOrPlace ||
        (effectiveDistance !== null && effectiveDistance > APPROXIMATE_DISTANCE_THRESHOLD_METERS)
    );

    const result = {
      ...fields,
      nearestPlace,
      matchDistanceMeters: effectiveDistance,
      isApproximate,
      attribution: OSM_ATTRIBUTION,
    };

    pruneCache(reverseCache, Date.now());
    reverseCache.set(cacheKey, {
      expiresAt: Date.now() + cacheTtlMs,
      value: result,
    });

    return { ...result, cached: false };
  }

  async function queryNominatimSearch(queryText, normalizedLang) {
    const url = new URL(`${baseUrl}/search`);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("q", queryText);
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("limit", "6");
    url.searchParams.set("accept-language", normalizedLang === "kn" ? "kn,en" : "en");

    const rows = await enqueueNominatim(() => fetchJsonWithTimeout(url.toString()));
    if (!Array.isArray(rows)) return [];
    return rows
      .map((row) => {
        const lat = Number(row.lat);
        const lng = Number(row.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        const formatted = formatReadableAddress(row) || String(row.display_name || "").slice(0, 300);
        const name = String(row.name || formatted.split(",")[0] || "").trim();
        return {
          id: `nominatim-${row.place_id ?? `${lat.toFixed(5)},${lng.toFixed(5)}`}`,
          name,
          displayName: String(row.display_name || formatted).slice(0, 300),
          address: formatted,
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          category: row.category || null,
          type: row.type || null,
          source: "nominatim",
        };
      })
      .filter(Boolean);
  }

  async function queryPhotonSearch(queryText) {
    if (!photonBaseUrl || photonBaseUrl === "disabled") return [];
    const url = new URL(`${photonBaseUrl}/api/`);
    url.searchParams.set("q", queryText);
    url.searchParams.set("limit", "6");
    const payload = await fetchJsonWithTimeout(url.toString(), Math.min(timeoutMs, 4500));
    const features = Array.isArray(payload?.features) ? payload.features : [];
    return features
      .map((feature, index) => {
        const coords = feature?.geometry?.coordinates;
        const props = feature?.properties || {};
        if (!Array.isArray(coords) || coords.length < 2) return null;
        const lat = Number(coords[1]);
        const lng = Number(coords[0]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        const address = formatPhotonFeatureAddress(props);
        const name = String(props.name || address.split(",")[0] || "").trim();
        if (!name && !address) return null;
        return {
          id: `photon-${props.osm_id ?? index}-${lat.toFixed(5)}-${lng.toFixed(5)}`,
          name: name || address,
          displayName: address || name,
          address: address || name,
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          category: props.osm_key || null,
          type: props.osm_value || null,
          source: "photon",
        };
      })
      .filter(Boolean);
  }

  function mergeAndDeduplicateSearchResults(lists) {
    const merged = [];
    for (const item of lists.flat()) {
      const duplicate = merged.some((existing) => {
        const dist = distanceMetersBetween(existing.lat, existing.lng, item.lat, item.lng);
        return (
          dist !== null &&
          dist <= 40 &&
          existing.name.toLowerCase() === item.name.toLowerCase()
        );
      });
      if (!duplicate) {
        merged.push(item);
      }
      if (merged.length >= 8) break;
    }
    return merged;
  }

  async function searchPlaces({ q, lang = "en" }) {
    const queryText = typeof q === "string" ? q.trim() : "";
    if (queryText.length < 2 || queryText.length > 200) {
      throw new HttpError(400, "INVALID_SEARCH_QUERY", "Enter at least 2 characters to search for a place.");
    }

    const normalizedLang = lang === "kn" ? "kn" : "en";
    const cacheKey = `${queryText.toLowerCase()}|${normalizedLang}`;
    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return { results: cached.value, cached: true, attribution: OSM_ATTRIBUTION };
    }

    if (typeof fetchImpl !== "function") {
      throw new HttpError(503, "GEOCODER_UNAVAILABLE", "Place search is unavailable in this runtime.");
    }

    const [nominatimSettled, photonSettled] = await Promise.allSettled([
      queryNominatimSearch(queryText, normalizedLang),
      queryPhotonSearch(queryText),
    ]);

    if (
      nominatimSettled.status === "rejected" &&
      (photonSettled.status === "rejected" || !photonBaseUrl || photonBaseUrl === "disabled")
    ) {
      throw nominatimSettled.reason;
    }

    const primaryResults = mergeAndDeduplicateSearchResults([
      nominatimSettled.status === "fulfilled" ? nominatimSettled.value : [],
      photonSettled.status === "fulfilled" ? photonSettled.value : [],
    ]);

    let finalResults = primaryResults;
    if (primaryResults.length < 2) {
      const relaxedQuery = buildRelaxedSearchQuery(queryText);
      if (relaxedQuery) {
        const [relaxedNominatim, relaxedPhoton] = await Promise.allSettled([
          queryNominatimSearch(relaxedQuery, normalizedLang),
          queryPhotonSearch(relaxedQuery),
        ]);
        finalResults = mergeAndDeduplicateSearchResults([
          primaryResults,
          relaxedNominatim.status === "fulfilled" ? relaxedNominatim.value : [],
          relaxedPhoton.status === "fulfilled" ? relaxedPhoton.value : [],
        ]);
      }
    }

    pruneCache(searchCache, Date.now());
    searchCache.set(cacheKey, {
      expiresAt: Date.now() + cacheTtlMs,
      value: finalResults,
    });

    return {
      results: finalResults,
      cached: false,
      attribution: OSM_ATTRIBUTION,
    };
  }

  return {
    reverseGeocode,
    searchPlaces,
    clearCache: () => {
      reverseCache.clear();
      searchCache.clear();
    },
  };
}

const defaultService = createGeocodingService();

module.exports = {
  buildRelaxedSearchQuery,
  createGeocodingService,
  distanceMetersBetween,
  formatReadableAddress,
  isMicroPoi,
  reverseGeocode: defaultService.reverseGeocode,
  searchPlaces: defaultService.searchPlaces,
};
