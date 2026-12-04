const { z } = require("zod");
const {
  reverseGeocode: defaultReverseGeocode,
  searchPlaces: defaultSearchPlaces,
} = require("../services/geocodingService");
const { parse } = require("../validators/parse");

function parseFiniteCoord(min, max, label) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .transform((value) => Number(value))
    .refine((value) => Number.isFinite(value) && value >= min && value <= max, {
      message: `${label} must be between ${min} and ${max}.`,
    });
}

const reverseGeocodeQuerySchema = z.object({
  lat: parseFiniteCoord(-90, 90, "Latitude"),
  lng: parseFiniteCoord(-180, 180, "Longitude"),
  lang: z.enum(["en", "kn"]).optional().default("en"),
});

const searchPlacesQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters to search for a place.")
    .max(200, "Search query is too long."),
  lang: z.enum(["en", "kn"]).optional().default("en"),
});

async function reverseGeocode(req, res) {
  const query = parse(reverseGeocodeQuerySchema, {
    lat: typeof req.query.lat === "string" ? req.query.lat : "",
    lng: typeof req.query.lng === "string" ? req.query.lng : "",
    lang: req.query.lang === "kn" ? "kn" : "en",
  });
  const data = await defaultReverseGeocode(query);
  res.json({ data });
}

async function search(req, res) {
  const query = parse(searchPlacesQuerySchema, {
    q: typeof req.query.q === "string" ? req.query.q : "",
    lang: req.query.lang === "kn" ? "kn" : "en",
  });
  const data = await defaultSearchPlaces(query);
  res.json({ data });
}

module.exports = {
  reverseGeocode,
  reverseGeocodeQuerySchema,
  search,
  searchPlacesQuerySchema,
};
