const { z } = require("zod");

const coordinate = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .strict();

const location = z
  .object({
    wardNumber: z.number().int().positive().nullable(),
    localityReferenceId: z.string().nullable(),
    localityDisplayLabel: z.string().trim().min(1).max(160),
    planningAreaSettlementId: z.string().nullable(),
    landmarkOrAddress: z.string().trim().max(300),
    address: z.string().trim().max(300).nullable().optional(),
    coordinates: coordinate.nullable(),
    stateId: z.string().trim().max(100).nullable().optional(),
    districtId: z.string().trim().max(100).nullable().optional(),
    municipalityId: z.string().trim().max(100).nullable().optional(),
    jurisdictionStatus: z.enum([
      "Jurisdiction verified",
      "Local Planning Area (Outside Verified Boundary)",
      "Jurisdiction verification required",
      "Jurisdiction verification pending",
    ]),
    jurisdictionMessage: z.string().max(500),
  })
  .strict();

const createComplaintSchema = z
  .object({
    title: z.string().trim().min(4).max(120),
    description: z.string().trim().min(20).max(5000),
    categoryId: z.string().min(1).max(100),
    severity: z.enum(["Low", "Moderate", "High", "Urgent"]).default("Moderate"),
    location,
    photoUrls: z.array(z.string().trim().min(1).max(2048)).max(8).default([]),
    photoAlts: z.array(z.string().trim().max(300)).max(8).default([]),
    reporterLabel: z.string().trim().min(1).max(100).default("Anonymous citizen"),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.photoAlts.length > 0 && value.photoAlts.length !== value.photoUrls.length) {
      context.addIssue({
        code: "custom",
        path: ["photoAlts"],
        message: "Provide one alternative text value per photo.",
      });
    }
  });

const updateComplaintSchema = z
  .object({
    status: z.enum(["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"]).optional(),
    assignedServiceGroup: z.string().trim().min(1).max(120).nullable().optional(),
    officerPriority: z.enum(["Routine", "Standard", "High", "Urgent"]).nullable().optional(),
    officerCategoryId: z.string().trim().min(1).max(100).nullable().optional(),
    note: z.string().trim().min(1).max(1000).optional(),
    jurisdictionStatus: z.enum([
      "Jurisdiction verified",
      "Local Planning Area (Outside Verified Boundary)",
      "Jurisdiction verification required",
      "Jurisdiction verification pending",
    ]).optional(),
    jurisdictionMessage: z.string().max(500).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");

const updateStatusSchema = z
  .object({
    status: z.enum(["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"]),
    note: z.string().trim().min(1).max(1000).optional(),
  })
  .strict();

const reviewSchema = z
  .object({
    reviewStatus: z.enum(["Pending Officer Review", "Accepted by Officer", "Modified by Officer", "Dismissed by Officer"]),
    note: z.string().trim().max(1000).optional(),
    officerCategoryOverrideId: z.string().trim().min(1).max(100).nullable().optional(),
    officerSeverityOverride: z.enum(["Low", "Medium", "High", "Critical"]).nullable().optional(),
  })
  .strict();

const submitResolutionSchema = z
  .object({
    resolutionPhotoUrl: z.string().trim().min(1).max(2048),
    resolutionPhotoAlt: z.string().trim().min(1).max(300),
    resolutionLocationLabel: z.string().trim().max(300).nullable(),
    resolutionCoordinates: coordinate.nullable().optional(),
    officerSummary: z.string().trim().min(10).max(2000),
  })
  .strict();

const verifyResolutionSchema = z
  .object({
    action: z.enum(["confirm", "reopen"]),
    feedback: z.string().trim().max(1000).optional(),
    supportingPhotoUrl: z.string().trim().min(1).max(2048).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.action === "reopen" && !value.feedback?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["feedback"],
        message: "Explain why the resolution is being reopened.",
      });
    }
  });

const disputeResolutionSchema = z
  .object({
    reason: z.string().trim().min(10).max(1000),
    supportingPhotoUrl: z.string().trim().min(1).max(2048).optional(),
  })
  .strict();

module.exports = {
  createComplaintSchema,
  updateComplaintSchema,
  updateStatusSchema,
  reviewSchema,
  submitResolutionSchema,
  verifyResolutionSchema,
  disputeResolutionSchema,
};
