import { FriendRequestEnum } from './../../Common/enum/user.enum';
import { IFriendRequest } from "./../../Common/interface/friendRequest.interface";

import mongoose, { HydratedDocument } from "mongoose";

export const friendRequestSchema = new mongoose.Schema<IFriendRequest>(
  {
    note:{type:String , minLength:5 , maxLength:5000},
    senderId:{type:mongoose.Types.ObjectId , ref:'User', required:true},
    receiverId:{type:mongoose.Types.ObjectId , ref:'User', required:true},
    status:{type:Number , default:FriendRequestEnum.PENDING, enum:FriendRequestEnum}
  },
  {
    strict: true,
    strictQuery: true,
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    autoIndex: true,
  },
);

export const FriendRequestModel =
  mongoose.models.FriendRequest ||
  mongoose.model<IFriendRequest>("friendRequestSchema", friendRequestSchema);
export type HFriendRequest = HydratedDocument<IFriendRequest>;
