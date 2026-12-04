const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    complaintId: { type: String, required: true, index: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    referenceNumber: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
    read: { type: Boolean, default: false, required: true },
    isSyntheticDemo: { type: Boolean, default: false, required: true },
  },
  { timestamps: false, versionKey: false }
);

module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
