import { z } from "zod";

export const commentContent = () =>
  z.object({
    body: z.strictObject({
      content: z.string().trim().min(1).max(2000),
    }),
  });

export const createComment = () =>
  z.object({
    body: z.strictObject({
      content: z.string().trim().min(1).max(2000),
      parent_id: z
        .string()
        .regex(/^[a-f\d]{24}$/i)
        .optional(),
    }),
  });
