const mongoose = require("mongoose");

const uploadedAssetSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, unique: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: false, versionKey: false }
);

module.exports =
  mongoose.models.UploadedAsset ||
  mongoose.model("UploadedAsset", uploadedAssetSchema);
