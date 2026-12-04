const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createGeocodingService,
  formatReadableAddress,
} = require("../src/services/geocodingService");
const { reverseGeocodeQuerySchema } = require("../src/controllers/locationController");

test("formatReadableAddress builds a deduplicated readable street address", () => {
  const formatted = formatReadableAddress({
    name: "Bus Stand",
    display_name: "Bus Stand, Main Road, Moodabidri, Dakshina Kannada, Karnataka, 574227, India",
    address: {
      road: "Main Road",
      suburb: "Moodabidri",
      town: "Moodabidri",
      state_district: "Dakshina Kannada",
      state: "Karnataka",
      postcode: "574227",
    },
  });
  assert.equal(formatted, "Bus Stand, Main Road, Moodabidri, Dakshina Kannada, Karnataka, 574227");
});

test("geocoding service caches lookups and respects language preference", async () => {
  const calls = [];
  const service = createGeocodingService({
    minIntervalMs: 0,
    fetchImpl: async (url, init) => {
      calls.push({ url, headers: init.headers });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          display_name: "MG Road, Bengaluru, Karnataka, 560001, India",
          address: {
            road: "MG Road",
            city: "Bengaluru",
            state: "Karnataka",
            postcode: "560001",
            country: "India",
          },
        }),
      };
    },
  });

  const first = await service.reverseGeocode({ lat: 12.971598, lng: 77.594561, lang: "en" });
  assert.equal(first.cached, false);
  assert.equal(first.address, "MG Road, Bengaluru, Karnataka, 560001");
  assert.equal(calls.length, 1);
  assert.match(calls[0].headers["User-Agent"], /CivicProof-AI/);

  const second = await service.reverseGeocode({ lat: 12.971599, lng: 77.594563, lang: "en" });
  assert.equal(second.cached, true);
  assert.equal(calls.length, 1);

  const kannada = await service.reverseGeocode({ lat: 12.971598, lng: 77.594566, lang: "kn" });
  assert.equal(kannada.cached, false);
  assert.equal(calls.length, 2);
  assert.match(calls[1].url, /accept-language=kn%2Cen/);
});

test("geocoding service maps offline, timeout, rate-limit, and empty results safely", async () => {
  const offlineService = createGeocodingService({
    minIntervalMs: 0,
    fetchImpl: async () => {
      throw new TypeError("fetch failed");
    },
  });
  await assert.rejects(
    () => offlineService.reverseGeocode({ lat: 13.0686, lng: 74.9936 }),
    (error) => error.status === 503 && error.code === "GEOCODER_UNAVAILABLE"
  );

  const timeoutService = createGeocodingService({
    minIntervalMs: 0,
    fetchImpl: async () => {
      const err = new Error("The operation was aborted due to timeout");
      err.name = "TimeoutError";
      throw err;
    },
  });
  await assert.rejects(
    () => timeoutService.reverseGeocode({ lat: 13.0686, lng: 74.9936 }),
    (error) => error.status === 504 && error.code === "GEOCODER_TIMEOUT"
  );

  const rateLimitedService = createGeocodingService({
    minIntervalMs: 0,
    fetchImpl: async () => ({ ok: false, status: 429 }),
  });
  await assert.rejects(
    () => rateLimitedService.reverseGeocode({ lat: 13.0686, lng: 74.9936 }),
    (error) => error.status === 429 && error.code === "GEOCODER_RATE_LIMITED"
  );

  const unmappedService = createGeocodingService({
    minIntervalMs: 0,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ error: "Unable to geocode" }),
    }),
  });
  const empty = await unmappedService.reverseGeocode({ lat: 0, lng: 0 });
  assert.equal(empty.address, null);
});

test("reverseGeocodeQuerySchema rejects missing, empty, and out-of-range coordinates", () => {
  assert.equal(reverseGeocodeQuerySchema.safeParse({ lat: "", lng: "74.9936" }).success, false);
  assert.equal(reverseGeocodeQuerySchema.safeParse({ lat: "95", lng: "74.9936" }).success, false);
  assert.equal(reverseGeocodeQuerySchema.safeParse({ lat: "13.0686", lng: "181" }).success, false);
  const valid = reverseGeocodeQuerySchema.safeParse({ lat: "13.0686", lng: "74.9936", lang: "kn" });
  assert.equal(valid.success, true);
});
