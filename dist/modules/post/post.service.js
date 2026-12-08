"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const objectId_1 = require("./../../Common/utils/objectId");
const otp_1 = require("./../../Common/utils/otp");
const cloud_service_1 = require("./../../Common/service/cloud.service");
const exception_1 = require("../../Common/exception");
const repository_1 = require("../../Common/repository");
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../../Common/enum");
const toPostId = (id) => {
    if (!mongoose_1.default.isObjectIdOrHexString(id)) {
        throw new exception_1.BadRequestException("Invalid post ID");
    }
    return new mongoose_1.default.Types.ObjectId(id);
};
const idsEqual = (left, right) => {
    const leftId = typeof left === "object" && left !== null && "_id" in left
        ? left._id
        : left;
    const rightId = typeof right === "object" && right !== null && "_id" in right
        ? right._id
        : right;
    return leftId?.toString() === rightId?.toString();
};
class PostService {
    postRepository = new repository_1.PostRepository();
    userRepository = new repository_1.UserRepository();
    commentRepository = new repository_1.CommentRepository();
    notificationRepository = new repository_1.NotificationRepository();
    cloudService;
    constructor() {
        this.cloudService = cloud_service_1.cloudService;
    }
    async create({ allowShare, privacy, content, mentions }, user, files = []) {
        const folderId = (0, otp_1.createOtp)();
        let attachments = [];
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions.length) {
            throw new exception_1.NotFoundException("some of mentions account not exist ");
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
    async update({ postId }, { allowShare, privacy, content, mentions = [], removeAttachments = [], removeMentions = [], }, user, files = []) {
        if (mentions?.length &&
            (await this.userRepository.find({ filter: { _id: { $in: mentions } } }))
                .length != mentions.length) {
            throw new exception_1.NotFoundException("some of mentions account not exist ");
        }
        const post = await this.postRepository.findOne({
            filter: { _id: postId, createdBy: user._id },
        });
        if (!post) {
            throw new exception_1.NotFoundException("Invalid postId");
        }
        removeAttachments = removeAttachments.filter((ele) => post.attachments.includes(ele));
        const postAttachmentsLength = post.attachments.length + files.length - removeAttachments.length;
        if (postAttachmentsLength > 3) {
            throw new exception_1.BadRequestException("post can't hold more tan 3 files ");
        }
        const postContent = content ?? post.content;
        const remainingAttachments = post.attachments.length - removeAttachments.length + files.length;
        if (!postContent?.length && remainingAttachments <= 0) {
            throw new exception_1.BadRequestException("sorry we can't hold an empty post  ");
        }
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new exception_1.NotFoundException('some of mention account not exist');
        }
        let newAttachments = [];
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
                                        removeMentions.map((ele) => (0, objectId_1.toObjectId)(ele)),
                                    ],
                                },
                                mentions.map((ele) => (0, objectId_1.toObjectId)(ele)),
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
                await this.cloudService.deleteAssets({ Keys: newAttachments });
            }
            throw new exception_1.NotFoundException("Invalid postId");
        }
        if (removeAttachments?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachments });
        }
        return uPost;
    }
    async findMine(user) {
        return await this.postRepository.find({
            filter: { owner: user._id },
            options: { sort: { createdAt: -1 } },
        });
    }
    async findFeed(page, limit) {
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
    async findById(id) {
        const post = await this.postRepository.findById({ id: toPostId(id) });
        if (!post)
            throw new exception_1.NotFoundException("Post not found");
        return post;
    }
    async getOnePost({ postId, user }) {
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
        if (!post)
            throw new exception_1.NotFoundException("Post not found");
        return post.toJSON();
    }
    async delete(id, user) {
        const post = await this.findById(id);
        if (!idsEqual(post.createdBy, user._id)) {
            throw new exception_1.ForBiddenException("Only the post owner can delete it");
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
    async findComments(postId) {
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
    getPrivacy(user) {
        return {
            $or: [
                { privacy: enum_1.PrivacyEnum.PUBLIC },
                { privacy: enum_1.PrivacyEnum.ONLY_ME, createdBy: user._id },
                { privacy: enum_1.PrivacyEnum.FRIENDS, createdBy: { $in: [user._id, ...user.friends] } },
            ]
        };
    }
    async list(user, { limit, page, search }) {
        return await this.postRepository.paginate({
            filter: {
                ...this.getPrivacy(user)
            },
            page,
            limit
        });
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
