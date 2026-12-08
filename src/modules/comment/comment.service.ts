import {
  BadRequestException,
  ForBiddenException,
  NotFoundException,
} from "../../Common/exception";
import {
  CommentRepository,
  NotificationRepository,
  PostRepository,
} from "../../Common/repository";
import { HUser } from "../../DB/model/user.model";
import mongoose from "mongoose";

const toCommentId = (id: string): mongoose.Types.ObjectId => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestException("Invalid comment ID");
  }
  return new mongoose.Types.ObjectId(id);
};

const getReferenceId = (reference: unknown): string | undefined => {
  if (reference instanceof mongoose.Types.ObjectId) {
    return reference.toString();
  }
  if (reference && typeof reference === "object" && "_id" in reference) {
    return String((reference as { _id: unknown })._id);
  }
  return undefined;
};

const idsEqual = (left: unknown, right: unknown): boolean =>
  getReferenceId(left) === getReferenceId(right);

export class CommentService {
  private readonly commentRepository = new CommentRepository();
  private readonly postRepository = new PostRepository();
  private readonly notificationRepository = new NotificationRepository();

  async findById(id: string) {
    const comment = await this.commentRepository.findById({
      id: toCommentId(id),
    });
    if (!comment) throw new NotFoundException("Comment not found");
    return comment;
  }

  async update(id: string, content: string, user: HUser) {
    const comment = await this.findById(id);
    if (!idsEqual(comment.createdBy, user._id)) {
      throw new ForBiddenException("Only the comment owner can update it");
    }
    comment.content = content;
    return await comment.save();
  }

  async delete(id: string, user: HUser) {
    const comment = await this.findById(id);
    if (!idsEqual(comment.createdBy, user._id)) {
      const postId = getReferenceId(comment.postId);
      if (!postId) throw new NotFoundException("Post not found");
      const post = await this.postRepository.findById({
        id: new mongoose.Types.ObjectId(postId),
      });
      if (!post) throw new NotFoundException("Post not found");
      if (!idsEqual(post.createdBy, user._id)) {
        throw new ForBiddenException(
          "Only the comment or post owner can delete it",
        );
      }
    }

    const postId = getReferenceId(comment.postId);
    if (!postId) throw new NotFoundException("Post not found");
    const postComments = await this.commentRepository.find({
      filter: { postId: new mongoose.Types.ObjectId(postId) },
    });
    const descendants = new Set<string>([comment._id.toString()]);
    let parentIds = [comment._id];
    while (parentIds.length) {
      const children = postComments.filter((candidate) =>
        parentIds.some((parentId) => idsEqual(candidate.commentId, parentId)),
      );
      const newChildren = children.filter(
        (child) => !descendants.has(child._id.toString()),
      );
      newChildren.forEach((child) => descendants.add(child._id.toString()));
      parentIds = newChildren.map((child) => child._id);
    }

    const commentIds = postComments
      .filter((candidate) => descendants.has(candidate._id.toString()))
      .map((candidate) => candidate._id);
    await this.notificationRepository.deleteMany({
      filter: { target_id: { $in: commentIds } },
    });
    await this.commentRepository.deleteMany({
      filter: { _id: { $in: commentIds } },
    });
  }
}

export const commentService = new CommentService();
