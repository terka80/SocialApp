"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = exports.reactionSchema = void 0;
const post_enum_1 = require("./../../Common/enum/post.enum");
const mongoose_1 = __importDefault(require("mongoose"));
exports.reactionSchema = new mongoose_1.default.Schema({
    createdBy: { type: mongoose_1.default.Types.ObjectId, ref: 'User', required: true },
    reaction: { type: Number, enum: post_enum_1.ReactionEnum, default: post_enum_1.ReactionEnum.LIKE }
}, {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
});
const postSchema = new mongoose_1.default.Schema({
    folderId: { type: Number, required: true },
    sharedBy: [{ type: mongoose_1.default.Types.ObjectId, ref: 'User' }],
    mentions: [{ type: mongoose_1.default.Types.ObjectId, ref: 'User' }],
    allowShare: Boolean,
    attachments: [String],
    content: {
        type: String, required: function () { return !this.attachments?.length; }
    },
    createdBy: { type: mongoose_1.default.Types.ObjectId, ref: 'User', required: true },
    privacy: { type: Number, enum: post_enum_1.PrivacyEnum, default: post_enum_1.PrivacyEnum.PUBLIC },
    reaction: [exports.reactionSchema]
}, {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
});
exports.PostModel = mongoose_1.default.models.Post ??
    mongoose_1.default.model("Post", postSchema);
