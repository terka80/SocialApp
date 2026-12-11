import { ChatTypeEnum } from './../enum/chat.enum';
import { IReaction, IPost } from './post.interface';
import { IUser } from './user.interface';
import mongoose from "mongoose";

export interface IChat {
  participants: mongoose.Types.ObjectId[] | IUser[]
  createdBy: mongoose.Types.ObjectId | IUser;
  type: ChatTypeEnum;
  groupName?: string;
  groupImage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
export interface IChatMessage {
  content: string;
  attachments: string[];
  chatId: mongoose.Types.ObjectId | IChat
  messageId?: mongoose.Types.ObjectId | IChatMessage
  mentions: mongoose.Types.ObjectId[] | IUser[]
  reactions: IReaction[]
  seenBy?: {at : Date , by: mongoose.Types.ObjectId | IUser }[]
  createdBy: mongoose.Types.ObjectId | IUser;
  createdAt?: Date;
  updatedAt?: Date;
}
