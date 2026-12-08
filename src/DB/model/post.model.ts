import { PrivacyEnum, ReactionEnum } from './../../Common/enum/post.enum';
import { IPost, IReaction } from "../../Common/interface/post.interface";
import mongoose, { HydratedDocument } from "mongoose";

export const reactionSchema = new mongoose.Schema<IReaction>(
  {
   
    createdBy:{type: mongoose.Types.ObjectId , ref:'User' , required:true},
    reaction:{type:Number , enum:ReactionEnum , default:ReactionEnum.LIKE}

   
  },
  { 
    timestamps: true ,
    strictQuery:true,
    autoIndex:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true}
  },
);
const postSchema = new mongoose.Schema<IPost>(
  {
    folderId:{type:Number , required:true},
    sharedBy:[{type: mongoose.Types.ObjectId , ref:'User'}],
    mentions:[{type: mongoose.Types.ObjectId , ref:'User'}],
    allowShare:Boolean,
    attachments:[String],
    content:{
      type:String , required:function(this){return !this.attachments?.length}
    },
    createdBy:{type: mongoose.Types.ObjectId , ref:'User' , required:true},
    privacy:{type:Number , enum:PrivacyEnum , default:PrivacyEnum.PUBLIC},
    reaction:[reactionSchema]

   
  },
  { 
    timestamps: true ,
    strictQuery:true,
    autoIndex:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true}
  },
);

export const PostModel: mongoose.Model<IPost> =
  (mongoose.models.Post as mongoose.Model<IPost> | undefined) ??
  mongoose.model<IPost>("Post", postSchema);
export type HPost = HydratedDocument<IPost>;
