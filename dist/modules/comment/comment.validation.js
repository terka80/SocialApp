"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createComment = exports.commentContent = void 0;
const zod_1 = require("zod");
const commentContent = () => zod_1.z.object({
    body: zod_1.z.strictObject({
        content: zod_1.z.string().trim().min(1).max(2000),
    }),
});
exports.commentContent = commentContent;
const createComment = () => zod_1.z.object({
    body: zod_1.z.strictObject({
        content: zod_1.z.string().trim().min(1).max(2000),
        parent_id: zod_1.z
            .string()
            .regex(/^[a-f\d]{24}$/i)
            .optional(),
    }),
});
exports.createComment = createComment;
