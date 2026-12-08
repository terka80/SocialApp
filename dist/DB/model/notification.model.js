"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const notificationSchema = new mongoose_1.default.Schema({
    notification_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        default: () => new mongoose_1.default.Types.ObjectId(),
        unique: true,
    },
    recipient_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    sender_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    type: {
        type: String,
        enum: ["like", "comment", "follow"],
        required: true,
    },
    target_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
    },
    is_seen: { type: Boolean, required: true, default: false },
    created_at: { type: Date, required: true, default: Date.now },
}, { versionKey: false });
notificationSchema.index({ recipient_id: 1, created_at: -1 });
notificationSchema.index({ recipient_id: 1, is_seen: 1, created_at: -1 });
exports.NotificationModel = mongoose_1.default.models.Notification ??
    mongoose_1.default.model("Notification", notificationSchema, "notifications");
