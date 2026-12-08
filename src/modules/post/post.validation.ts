import { PrivacyEnum } from "./../../Common/enum/post.enum";
import { generalValidationFields } from "./../../Common/utils/validation";
import { languageEnum } from "./../../Common/enum/security.enum";
import { boolean, z } from "zod";

export const postContent = (lang: languageEnum) => {
  return z
    .object({
      body: z.strictObject({
        content: z.string().trim().min(1).max(5000).optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .default(true),
        privacy: z.coerce
          .number()
          .pipe(
            z.union([
              z.literal(PrivacyEnum.FRIENDS),
              z.literal(PrivacyEnum.ONLY_ME),
              z.literal(PrivacyEnum.PUBLIC),
            ]),
          )
          .default(PrivacyEnum.PUBLIC),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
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
export const list = (lang: languageEnum) => {
  return z
    .object({
      query: z.strictObject({
      page:z.coerce.number().min(1),
      limit:z.coerce.number().min(1),
      search:z.string().optional()
      }),
    })
   
};
export const updatePost = (lang: languageEnum) => {
  return z
    .object({
      params: z.strictObject({
        postId:generalValidationFields.id(lang)
      }),
      body: z.strictObject({
        content: z.string().trim().min(1).max(5000).optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        removeMentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .optional(),
        removeAttachments: z.array(z.string()).min(1).optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .default(true)
          .optional(),
        privacy: z.coerce
          .number()
          .pipe(
            z.union([
              z.literal(PrivacyEnum.FRIENDS),
              z.literal(PrivacyEnum.ONLY_ME),
              z.literal(PrivacyEnum.PUBLIC),
            ]),
          )
          .optional(),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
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

export const postFeedQuery = () =>
  z.object({
    query: z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    }),
  });


  export const getPost=(lang:languageEnum)=>{
    return z.strictObject({
            postId:generalValidationFields.id(lang)
        
    })
}