"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postFeedQuery = exports.postContent = void 0;
const zod_1 = require("zod");
const postContent = () => zod_1.z.object({
    body: zod_1.z.strictObject({
        content: zod_1.z.string().trim().min(1).max(5000),
    }),
});
exports.postContent = postContent;
const postFeedQuery = () => zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.coerce.number().int().positive().default(1),
        limit: zod_1.z.coerce.number().int().min(1).max(50).default(20),
    }),
});
exports.postFeedQuery = postFeedQuery;
