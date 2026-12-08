"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPost = exports.postFeedQuery = exports.updatePost = exports.list = exports.postContent = void 0;
const post_enum_1 = require("./../../Common/enum/post.enum");
const validation_1 = require("./../../Common/utils/validation");
const zod_1 = require("zod");
const postContent = (lang) => {
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().trim().min(1).max(5000).optional(),
            mentions: zod_1.z
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            allowShare: zod_1.z
                .stringbool({ truthy: ["true"], falsy: ["false"] })
                .default(true),
            privacy: zod_1.z.coerce
                .number()
                .pipe(zod_1.z.union([
                zod_1.z.literal(post_enum_1.PrivacyEnum.FRIENDS),
                zod_1.z.literal(post_enum_1.PrivacyEnum.ONLY_ME),
                zod_1.z.literal(post_enum_1.PrivacyEnum.PUBLIC),
            ]))
                .default(post_enum_1.PrivacyEnum.PUBLIC),
        }),
        files: zod_1.z.array(validation_1.generalValidationFields.file(lang).optional()).optional(),
    })
        .superRefine((data, ctx) => {
        if (!data.body?.content?.length && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ["content"],
                message: "content is required",
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.postContent = postContent;
const list = (lang) => {
    return zod_1.z
        .object({
        query: zod_1.z.strictObject({
            page: zod_1.z.coerce.number().min(1),
            limit: zod_1.z.coerce.number().min(1),
            search: zod_1.z.string().optional()
        }),
    });
};
exports.list = list;
const updatePost = (lang) => {
    return zod_1.z
        .object({
        params: zod_1.z.strictObject({
            postId: validation_1.generalValidationFields.id(lang)
        }),
        body: zod_1.z.strictObject({
            content: zod_1.z.string().trim().min(1).max(5000).optional(),
            mentions: zod_1.z
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            removeMentions: zod_1.z
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .optional(),
            removeAttachments: zod_1.z.array(zod_1.z.string()).min(1).optional(),
            allowShare: zod_1.z
                .stringbool({ truthy: ["true"], falsy: ["false"] })
                .default(true)
                .optional(),
            privacy: zod_1.z.coerce
                .number()
                .pipe(zod_1.z.union([
                zod_1.z.literal(post_enum_1.PrivacyEnum.FRIENDS),
                zod_1.z.literal(post_enum_1.PrivacyEnum.ONLY_ME),
                zod_1.z.literal(post_enum_1.PrivacyEnum.PUBLIC),
            ]))
                .optional(),
        }),
        files: zod_1.z.array(validation_1.generalValidationFields.file(lang).optional()).optional(),
    })
        .superRefine((data, ctx) => {
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
        if (data.body.removeMentions?.length) {
            data.body.removeMentions = [...new Set(data.body.removeMentions)];
        }
        if (data.body.removeAttachments?.length) {
            data.body.removeAttachments = [...new Set(data.body.removeAttachments)];
        }
    });
};
exports.updatePost = updatePost;
const postFeedQuery = () => zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.coerce.number().int().positive().default(1),
        limit: zod_1.z.coerce.number().int().min(1).max(50).default(20),
    }),
});
exports.postFeedQuery = postFeedQuery;
const getPost = (lang) => {
    return zod_1.z.strictObject({
        postId: validation_1.generalValidationFields.id(lang)
    });
};
exports.getPost = getPost;
