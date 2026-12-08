"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentModel = void 0;
const post_model_1 = require("./post.model");
const mongoose_1 = __importDefault(require("mongoose"));
const commentSchema = new mongoose_1.default.Schema({
    commentId: { type: mongoose_1.default.Types.ObjectId, ref: "Comment" },
    postId: { type: mongoose_1.default.Types.ObjectId, ref: "Post", required: true },
    assetsId: { type: String },
    createdBy: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true },
    mentions: [{ type: mongoose_1.default.Types.ObjectId, ref: "User" }],
    attachments: [String],
    content: {
        type: String,
        min: 5,
        max: 50000,
        required: function () {
            return !this.attachments?.length;
        },
    },
    reactions: [post_model_1.reactionSchema],
}, {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
});
exports.CommentModel = mongoose_1.default.models.Comment || mongoose_1.default.model("Comment", commentSchema);
