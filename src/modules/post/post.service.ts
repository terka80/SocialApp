import {
  ForBiddenException,
  NotFoundException,
  BadRequestException,
} from "../../Common/exception";
import {
  CommentRepository,
  NotificationRepository,
  PostRepository,
} from "../../Common/repository";
import { HUser } from "../../DB/model/user.model";
import mongoose from "mongoose";

const toPostId = (id: string): mongoose.Types.ObjectId => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestException("Invalid post ID");
  }
  return new mongoose.Types.ObjectId(id);
};

export class PostService {
  private readonly postRepository = new PostRepository();
  private readonly commentRepository = new CommentRepository();
  private readonly notificationRepository = new NotificationRepository();

  async create(content: string, user: HUser) {
    return await this.postRepository.createOne({
      data: { content, owner: user._id },
    });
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
        populate: [{ path: "owner", select: "firstName lastName image" }],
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

  async update(id: string, content: string, user: HUser) {
    const post = await this.findById(id);
    if (!post.owner.equals(user._id)) {
      throw new ForBiddenException("Only the post owner can update it");
    }
    post.content = content;
    return await post.save();
  }

  async delete(id: string, user: HUser) {
    const post = await this.findById(id);
    if (!post.owner.equals(user._id)) {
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
        .filter((reply) => reply.parent_id?.equals(comment._id))
        .map((reply) => reply.toObject()),
    }));
  }

  async createComment(
    postId: string,
    content: string,
    user: HUser,
    parentId?: string,
  ) {
    const post = await this.findById(postId);
    let parent;
    if (parentId) {
      if (!mongoose.isObjectIdOrHexString(parentId)) {
        throw new BadRequestException("Invalid parent comment ID");
      }
      parent = await this.commentRepository.findById({
        id: new mongoose.Types.ObjectId(parentId),
      });
      if (!parent || !parent.post.equals(post._id)) {
        throw new NotFoundException("Parent comment not found on this post");
      }
    }

    const comment = await this.commentRepository.createOne({
      data: {
        content,
        post: post._id,
        owner: user._id,
        parent_id: parent?._id ?? null,
      },
    });

    const recipientId = parent?.owner ?? post.owner;
    if (!recipientId.equals(user._id)) {
      await this.notificationRepository.createOne({
        data: {
          recipient_id: recipientId,
          sender_id: user._id,
          type: "comment",
          target_id: comment._id,
        },
      });
    }
    return comment;
  }
}

export const postService = new PostService();
