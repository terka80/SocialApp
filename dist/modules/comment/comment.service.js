"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = exports.CommentService = void 0;
const exception_1 = require("../../Common/exception");
const repository_1 = require("../../Common/repository");
const mongoose_1 = __importDefault(require("mongoose"));
const toCommentId = (id) => {
    if (!mongoose_1.default.isObjectIdOrHexString(id)) {
        throw new exception_1.BadRequestException("Invalid comment ID");
    }
    return new mongoose_1.default.Types.ObjectId(id);
};
const getReferenceId = (reference) => {
    if (reference instanceof mongoose_1.default.Types.ObjectId) {
        return reference.toString();
    }
    if (reference && typeof reference === "object" && "_id" in reference) {
        return String(reference._id);
    }
    return undefined;
};
const idsEqual = (left, right) => getReferenceId(left) === getReferenceId(right);
class CommentService {
    commentRepository = new repository_1.CommentRepository();
    postRepository = new repository_1.PostRepository();
    notificationRepository = new repository_1.NotificationRepository();
    async findById(id) {
        const comment = await this.commentRepository.findById({
            id: toCommentId(id),
        });
        if (!comment)
            throw new exception_1.NotFoundException("Comment not found");
        return comment;
    }
    async update(id, content, user) {
        const comment = await this.findById(id);
        if (!idsEqual(comment.createdBy, user._id)) {
            throw new exception_1.ForBiddenException("Only the comment owner can update it");
        }
        comment.content = content;
        return await comment.save();
    }
    async delete(id, user) {
        const comment = await this.findById(id);
        if (!idsEqual(comment.createdBy, user._id)) {
            const postId = getReferenceId(comment.postId);
            if (!postId)
                throw new exception_1.NotFoundException("Post not found");
            const post = await this.postRepository.findById({
                id: new mongoose_1.default.Types.ObjectId(postId),
            });
            if (!post)
                throw new exception_1.NotFoundException("Post not found");
            if (!idsEqual(post.createdBy, user._id)) {
                throw new exception_1.ForBiddenException("Only the comment or post owner can delete it");
            }
        }
        const postId = getReferenceId(comment.postId);
        if (!postId)
            throw new exception_1.NotFoundException("Post not found");
        const postComments = await this.commentRepository.find({
            filter: { postId: new mongoose_1.default.Types.ObjectId(postId) },
        });
        const descendants = new Set([comment._id.toString()]);
        let parentIds = [comment._id];
        while (parentIds.length) {
            const children = postComments.filter((candidate) => parentIds.some((parentId) => idsEqual(candidate.commentId, parentId)));
            const newChildren = children.filter((child) => !descendants.has(child._id.toString()));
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
exports.CommentService = CommentService;
exports.commentService = new CommentService();
