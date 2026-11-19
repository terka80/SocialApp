import { z } from "zod";

export const postContent = () =>
  z.object({
    body: z.strictObject({
      content: z.string().trim().min(1).max(5000),
    }),
  });

export const postFeedQuery = () =>
  z.object({
    query: z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    }),
  });
