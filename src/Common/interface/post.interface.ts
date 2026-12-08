import { PrivacyEnum, ReactionEnum } from './../enum/post.enum';
import { IUser } from './user.interface';
import mongoose from "mongoose";


export interface IReaction{
  createdAt?:Date
  updatedAt?:Date
  createdBy:mongoose.Types.ObjectId | IUser
  reaction:ReactionEnum
}

export interface IPost {
  folderId:number;
  content: string;
  createdBy: mongoose.Types.ObjectId | IUser;
  createdAt?: Date;
  updatedAt?: Date;
  attachments:string[];
  mentions?: mongoose.Types.ObjectId[] | IUser[];
  sharedBy: mongoose.Types.ObjectId[] | IUser[];
  allowShare:boolean;
  reaction:IReaction[];
  privacy:PrivacyEnum
}
