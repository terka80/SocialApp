"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = exports.UserResolver = void 0;
const gqlAuth_1 = require("./../../../Common/utils/gqlAuth");
const user_service_1 = require("./../user.service");
class UserResolver {
    userService;
    constructor() {
        this.userService = user_service_1.userService;
    }
    welcome = (parent, args, ctx) => {
        return { name: args.name };
    };
    profile = async (parent, args, ctx) => {
        const { user } = await (0, gqlAuth_1.getGQLAuthenticationCredentials)(ctx);
        await user.populate({ path: 'friends' });
        return user;
    };
}
exports.UserResolver = UserResolver;
exports.userResolver = new UserResolver();
