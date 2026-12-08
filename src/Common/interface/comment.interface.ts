import { IReaction, IPost } from './post.interface';
import { IUser } from './user.interface';
import mongoose from "mongoose";

export interface IComment {
  content: string;
  assetsId:string;
  attachments:string[];
  mentions?:mongoose.Types.ObjectId[] |IUser[]
  sharedBy?:mongoose.Types.ObjectId[] |IUser[]
  reactions?:IReaction
  createdBy: mongoose.Types.ObjectId | IUser;
  postId?: mongoose.Types.ObjectId | IPost;
  commentId?: mongoose.Types.ObjectId | IComment;
  createdAt?: Date;
  updatedAt?: Date;
}
