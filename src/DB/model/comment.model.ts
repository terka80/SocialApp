import { reactionSchema } from "./post.model";
import { IComment } from "../../Common/interface/comment.interface";
import mongoose, { HydratedDocument } from "mongoose";

const commentSchema = new mongoose.Schema<IComment>(
  {
    commentId: { type: mongoose.Types.ObjectId, ref: "Comment" },
    postId: { type: mongoose.Types.ObjectId, ref: "Post", required: true },
    assetsId: { type: String },
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    mentions: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    attachments: [String],
    content: {
      type: String,
      min: 5,
      max: 50000,
      required: function (this) {
        return !this.attachments?.length;
      },
    },
    reactions: [reactionSchema],
  },
  {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

export const CommentModel =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
export type HComment = HydratedDocument<IComment>;
