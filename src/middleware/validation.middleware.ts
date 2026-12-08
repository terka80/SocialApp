import { toGQLError } from './../Common/exception/gql.exception';
import { BadRequestException } from './../Common/exception';
import { languageEnum } from './../Common/enum/security.enum';
import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { GraphQLError } from 'graphql';
type ValidationSchemaType= (lang:languageEnum)=> ZodType
export const validation = (schema:ValidationSchemaType) => {
  return (req:Request, res:Response, next:NextFunction):void => {
    const lang = Number(req.headers["accept-language"] ?? languageEnum.EN);
    const validationSchema =
      typeof schema === "function" ? schema(lang) : schema;
    const validationResult = validationSchema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
      files:req.files,
      file:req.file
    });

    if (!validationResult.success) {
      throw new  BadRequestException("validation error", validationResult.error.issues);
    }
    req.validate = validationResult.data;
    next();
  };
};
export const GQLValidation =async<T> (schema:ValidationSchemaType ,args:T, ctx:any):Promise<T> => {
    const lang = Number(ctx.req.headers["accept-language"] || languageEnum.EN);
    const validationResult = schema(lang).safeParse(args);

    if (!validationResult.success) {
      throw toGQLError(new  BadRequestException("validation error", validationResult.error.issues))
    }
    return validationResult.data as T;
   };
;