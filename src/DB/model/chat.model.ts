import { ChatTypeEnum } from './../../Common/enum/chat.enum';
import { IChat } from './../../Common/interface/chat.interface';
import { reactionSchema } from "./post.model";
import mongoose, { HydratedDocument } from "mongoose";

const chatSchema = new mongoose.Schema<IChat>(
  {
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    participants:[{type: mongoose.Types.ObjectId, ref: "User", required: true}],
    type:{type:Number , enum: ChatTypeEnum, default:ChatTypeEnum.INDIVIDUAL},
    groupImage:{type:String},
    groupName:{type:String, required :function(this:IChat){return this.type ==ChatTypeEnum.GROUP}}
  },
  {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

chatSchema.virtual('messages',{
  localField:'_id',
  foreignField:'ChatId',
  ref:'ChatMessage'
})

export const ChatModel =
  mongoose.models.chat || mongoose.model<IChat>("Chat", chatSchema);
export type HChat = HydratedDocument<IChat>;
