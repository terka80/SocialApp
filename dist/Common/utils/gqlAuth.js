"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGQLAuthenticationCredentials = exports.GQLAuthentication = void 0;
const security_enum_1 = require("./../enum/security.enum");
const authentication_middleware_1 = require("../../middleware/authentication.middleware");
const GQLAuthentication = async ({ ctx, tokenType = security_enum_1.tokenTypeEnum.ACCESS }) => {
    await (0, authentication_middleware_1.bearerAuth)({ req: ctx.req });
    const { user, payload } = ctx.req;
    return { user, payload };
};
exports.GQLAuthentication = GQLAuthentication;
const getGQLAuthenticationCredentials = async (ctx) => {
    const { user, payload } = ctx.req.raw;
    return { user, payload };
};
exports.getGQLAuthenticationCredentials = getGQLAuthenticationCredentials;
