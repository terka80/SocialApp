import { toObjectId } from './../../Common/utils/objectId';
import { IPost } from "./../../Common/interface/post.interface";
import { createOtp } from "./../../Common/utils/otp";
import { IFile } from "./../../Common/types/multer.types";
import { createPostDto, ListDto, updatePostDto } from "./dto/post.dto";
import {
  cloudService,
  CloudService,
} from "./../../Common/service/cloud.service";
import {
  ForBiddenException,
  NotFoundException,
  BadRequestException,
} from "../../Common/exception";
import {
  CommentRepository,
  NotificationRepository,
  PostRepository,
  UserRepository,
} from "../../Common/repository";
import { HUser } from "../../DB/model/user.model";
import mongoose from "mongoose";
import { IPaginate } from '../../Common/interface';
import { PrivacyEnum } from '../../Common/enum';

const toPostId = (id: string): mongoose.Types.ObjectId => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestException("Invalid post ID");
  }
  return new mongoose.Types.ObjectId(id);
};

const idsEqual = (left: unknown, right: unknown): boolean => {
  const leftId =
    typeof left === "object" && left !== null && "_id" in left
      ? (left as { _id: unknown })._id
      : left;
  const rightId =
    typeof right === "object" && right !== null && "_id" in right
      ? (right as { _id: unknown })._id
      : right;
  return leftId?.toString() === rightId?.toString();
};

export class PostService {
  private readonly postRepository = new PostRepository();
  private readonly userRepository = new UserRepository();
  private readonly commentRepository = new CommentRepository();
  private readonly notificationRepository = new NotificationRepository();
  private readonly cloudService: CloudService;
  constructor() {
    this.cloudService = cloudService;
  }

  async create(
    { allowShare, privacy, content, mentions }: createPostDto["body"],
    user: HUser,
    files: IFile[] = [],
  ): Promise<IPost> {
    const folderId = createOtp();
    let attachments: string[] = [];
    if (
      mentions?.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions.length
    ) {
      throw new NotFoundException("some of mentions account not exist ");
    }
    if (files?.length) {
      attachments = await this.cloudService.uploadAssets({
        files,
        folder: `Post/${folderId}`,
      });
    }
    const post = await this.postRepository.createOne({
      data: {
        allowShare,
        attachments,
        content,
        createdBy: user._id,
        privacy,
        mentions,
        folderId,
      },
    });
    return post;
  }
  async update(
    { postId }: updatePostDto["params"],
    {
      allowShare,
      privacy,
      content,
      mentions = [],
      removeAttachments = [],
      removeMentions = [],
    }: updatePostDto["body"],
    user: HUser,
    files: IFile[] = [],
  ): Promise<IPost> {
    if (
      mentions?.length &&
      (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
        .length != mentions.length
    ) {
      throw new NotFoundException("some of mentions account not exist ");
    }
    const post = await this.postRepository.findOne({
      filter: { _id: postId, createdBy: user._id },
    });
    if (!post) {
      throw new NotFoundException("Invalid postId");
    }

    removeAttachments = removeAttachments.filter((ele) =>
      post.attachments.includes(ele),
    );
    const postAttachmentsLength =
      post.attachments.length + files.length - removeAttachments.length;
    if (postAttachmentsLength > 3) {
      throw new BadRequestException("post can't hold more tan 3 files ");
    }
    const postContent = content ?? post.content;
    const remainingAttachments = post.attachments.length - removeAttachments.length + files.length
    if (!postContent?.length && remainingAttachments <= 0) {
      throw new BadRequestException("sorry we can't hold an empty post  ");
    }
    if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
      throw new NotFoundException('some of mention account not exist')
    }
    let newAttachments: string[] = [];
    if (files.length) {
      newAttachments = await this.cloudService.uploadAssets({
        files,
        folder: `Post/${post.folderId}`,
      });
    }
    const uPost = await this.postRepository.findOneAndUpdate({
      filter: {
        _id: postId,
        createdBy: user._id,
        $expr: {
          $lte: [
            {
              $size: {
                $setUnion: [
                  {
                    $setDifference: ["$attachments", removeAttachments],
                  },
                  newAttachments,
                ],
              },
            },
            3,
          ],
        },
      },
      update: [
        {
          $set: {
            content: postContent,
            allowShare: allowShare ?? post.allowShare,
            privacy: privacy ?? post.privacy,
            mentions: {
              $setUnion: [
                {
                  $setDifference: [
                    "$mentions",
                    removeMentions.map((ele) => toObjectId(ele)),
                  ],
                },
                mentions.map((ele) => toObjectId(ele)),
              ],
            },
            attachments: {
              $setUnion: [
                {
                  $setDifference: ["$attachments", removeAttachments],
                },
                newAttachments,
              ],
            },
          },
        },
      ],
    });
    if (!uPost) {
      if (newAttachments?.length) {
        await this.cloudService.deleteAssets({ Keys: newAttachments })
      }
      throw new NotFoundException("Invalid postId");
    }
    if (removeAttachments?.length) {
      await this.cloudService.deleteAssets({ Keys: removeAttachments })
    }
    return uPost;
  }

  async findMine(user: HUser) {
    return await this.postRepository.find({
      filter: { owner: user._id },
      options: { sort: { createdAt: -1 } },
    });
  }

  async findFeed(page: number, limit: number) {
    return await this.postRepository.paginate({
      filter: {},
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "createdBy", select: "firstName lastName image" }],
      },
      page,
      limit,
    });
  }

  async findById(id: string) {
    const post = await this.postRepository.findById({ id: toPostId(id) });
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async getOnePost({ postId, user }: { postId: string, user: HUser }): Promise<IPost> {
    const post = await this.postRepository.findOne({
      filter: {
        _id: toPostId(postId),
        ...this.getPrivacy(user),
      },
      options: {
        populate: [
          {
            path: 'createdBy',
            populate: [{ path: 'friends' }]
          },
          {
            path: 'mentions'
          },
          {
            path: 'sharedBy'
          },
          {
            path: 'reactions.createdBy'
          },
        ]
      }
    });
    if (!post) throw new NotFoundException("Post not found");
    return post.toJSON();
  }

  async delete(id: string, user: HUser) {
    const post = await this.findById(id);
    if (!idsEqual(post.createdBy, user._id)) {
      throw new ForBiddenException("Only the post owner can delete it");
    }
    const comments = await this.commentRepository.find({
      filter: { post: post._id },
    });
    if (comments.length) {
      const commentIds = comments.map((comment) => comment._id);
      await this.notificationRepository.deleteMany({
        filter: { target_id: { $in: commentIds } },
      });
      await this.commentRepository.deleteMany({
        filter: { _id: { $in: commentIds } },
      });
    }
    await post.deleteOne();
  }

  async findComments(postId: string) {
    const post = await this.findById(postId);
    const comments = await this.commentRepository.find({
      filter: { post: post._id, parent_id: null },
      options: { sort: { createdAt: -1 } },
    });
    const replies = comments.length
      ? await this.commentRepository.find({
        filter: {
          post: post._id,
          parent_id: { $in: comments.map((comment) => comment._id) },
        },
        options: { sort: { createdAt: 1 } },
      })
      : [];

    return comments.map((comment) => ({
      ...comment.toObject(),
      replies: replies
        .filter((reply) => reply.commentId != comment._id)
        .map((reply) => reply.toObject()),
    }));
  }

  // async createComment(
  //   postId: string,
  //   content: string,
  //   user: HUser,
  //   parentId?: string,
  // ) {
  //   const post = await this.findById(postId);
  //   let parent;
  //   if (parentId) {
  //     if (!mongoose.isObjectIdOrHexString(parentId)) {
  //       throw new BadRequestException("Invalid parent comment ID");
  //     }
  //     parent = await this.commentRepository.findById({
  //       id: new mongoose.Types.ObjectId(parentId),
  //     });
  //     if (!parent || !parent.post.equals(post._id)) {
  //       throw new NotFoundException("Parent comment not found on this post");
  //     }
  //   }

  //   const comment = await this.commentRepository.createOne({
  //     data: {
  //       content,
  //       post: post._id,
  //       : user._id,
  //       parent_id: parent?._id ?? null,
  //     },
  //   });

  //   const recipientId = parent?.owner ?? post.createdBy;
  //   if (!idsEqual(recipientId, user._id)) {
  //     await this.notificationRepository.createOne({
  //       data: {
  //         recipient_id: recipientId,
  //         sender_id: user._id,
  //         type: "comment",
  //         target_id: comment._id,
  //       },
  //     });
  //   }
  //   return comment;
  // }
  private getPrivacy(user: HUser) {
    return {
      $or: [
        { privacy: PrivacyEnum.PUBLIC },
        { privacy: PrivacyEnum.ONLY_ME, createdBy: user._id },
        { privacy: PrivacyEnum.FRIENDS, createdBy: { $in: [user._id, ...user.friends] } },
      ]
    }
  }
  async list(user: HUser, { limit, page, search }: ListDto['query']): Promise<IPaginate<IPost>> {
    return await this.postRepository.paginate({
      filter: {
        ...this.getPrivacy(user)
      },
      page,
      limit
    })
  }
}

export const postService = new PostService();
