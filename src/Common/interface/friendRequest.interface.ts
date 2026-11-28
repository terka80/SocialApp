import { FriendRequestEnum } from './../enum/user.enum';
import { IUser } from './user.interface';
import mongoose from "mongoose";
export interface IFriendRequest {

  senderId:mongoose.Types.ObjectId |IUser;
  receiverId:mongoose.Types.ObjectId |IUser;
  note?:string;
  createdAt?: string;
  updatedAt?: string;
  status:FriendRequestEnum

}
