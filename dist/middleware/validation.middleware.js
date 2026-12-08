"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLValidation = exports.validation = void 0;
const gql_exception_1 = require("./../Common/exception/gql.exception");
const exception_1 = require("./../Common/exception");
const security_enum_1 = require("./../Common/enum/security.enum");
const validation = (schema) => {
    return (req, res, next) => {
        const lang = Number(req.headers["accept-language"] ?? security_enum_1.languageEnum.EN);
        const validationSchema = typeof schema === "function" ? schema(lang) : schema;
        const validationResult = validationSchema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
            files: req.files,
            file: req.file
        });
        if (!validationResult.success) {
            throw new exception_1.BadRequestException("validation error", validationResult.error.issues);
        }
        req.validate = validationResult.data;
        next();
    };
};
exports.validation = validation;
const GQLValidation = async (schema, args, ctx) => {
    const lang = Number(ctx.req.headers["accept-language"] || security_enum_1.languageEnum.EN);
    const validationResult = schema(lang).safeParse(args);
    if (!validationResult.success) {
        throw (0, gql_exception_1.toGQLError)(new exception_1.BadRequestException("validation error", validationResult.error.issues));
    }
    return validationResult.data;
};
exports.GQLValidation = GQLValidation;
;
