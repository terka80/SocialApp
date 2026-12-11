import { IChatMessage } from './../../Common/interface/chat.interface';
import { reactionSchema } from "./post.model";
import mongoose, { HydratedDocument } from "mongoose";

const chatMessageSchema = new mongoose.Schema<IChatMessage>(
  {
    messageId: { type: mongoose.Types.ObjectId, ref: "ChatMessage" },
    chatId: { type: mongoose.Types.ObjectId, ref: "Chat", required: true },
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    mentions: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    attachments: [String],
    content: {
      type: String,
      minlength: 5,
      maxlength: 50000,
      required: function (this: IChatMessage) {
        return !this.attachments?.length;
      },
    },
    reactions: [reactionSchema],
    seenBy: [{ at: { type: Date, required: true }, by: { type: mongoose.Types.ObjectId, ref: "User", required: true } }]
  },
  {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

chatMessageSchema.virtual('replies',{
  localField:'_id',
  foreignField:'messageId',
  ref:'ChatMessage'
})


export const ChatMessageModel =
  mongoose.models.chatMessage || mongoose.model<IChatMessage>("ChatMessage", chatMessageSchema);
export type HChatMessage = HydratedDocument<IChatMessage>;
