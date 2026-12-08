"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userType = exports.ProviderGQLEnum = exports.UserRoleGQLEnum = exports.GenderGQLEnum = exports.UserGQLAccountStatusEnum = exports.sayHiType = void 0;
const user_enum_1 = require("./../../../Common/enum/user.enum");
const graphql_1 = require("graphql");
exports.sayHiType = new graphql_1.GraphQLObjectType({
    name: "sayHiResponse",
    fields: {
        name: {
            type: graphql_1.GraphQLString
        }
    }
});
exports.UserGQLAccountStatusEnum = new graphql_1.GraphQLEnumType({
    name: 'UserGQLAccountStatusEnum',
    values: {
        ACTIVE: { value: user_enum_1.AccountStatusEnum.ACTIVE },
        ARCHIVE: { value: user_enum_1.AccountStatusEnum.ARCHIVE }
    }
});
exports.GenderGQLEnum = new graphql_1.GraphQLEnumType({
    name: 'GenderEnum',
    values: {
        FEMALE: { value: user_enum_1.GenderEnum.FEMALE },
        MALE: { value: user_enum_1.GenderEnum.MALE },
    }
});
exports.UserRoleGQLEnum = new graphql_1.GraphQLEnumType({
    name: 'RoleEnum',
    values: {
        ADMIN: { value: user_enum_1.RoleEnum.ADMIN },
        USER: { value: user_enum_1.RoleEnum.USER },
    }
});
exports.ProviderGQLEnum = new graphql_1.GraphQLEnumType({
    name: 'ProviderEnum',
    values: {
        GOOGLE: { value: user_enum_1.ProviderEnum.GOOGLE },
        SYSTEM: { value: user_enum_1.ProviderEnum.SYSTEM },
    }
});
exports.userType = new graphql_1.GraphQLObjectType({
    name: 'OneUserType',
    fields: () => {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            changeStatusAt: { type: graphql_1.GraphQLString },
            firstName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            lastName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            username: { type: graphql_1.GraphQLString },
            email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            password: { type: graphql_1.GraphQLString },
            phone: { type: graphql_1.GraphQLString },
            DOB: { type: graphql_1.GraphQLString },
            confirmEmail: { type: graphql_1.GraphQLString },
            image: { type: graphql_1.GraphQLString },
            coverImage: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
            changeCredentialsTime: { type: graphql_1.GraphQLString },
            createdAt: { type: graphql_1.GraphQLString },
            updatedAt: { type: graphql_1.GraphQLString },
            status: { type: new graphql_1.GraphQLNonNull(exports.UserGQLAccountStatusEnum) },
            gender: { type: new graphql_1.GraphQLNonNull(exports.GenderGQLEnum) },
            role: { type: new graphql_1.GraphQLNonNull(exports.UserRoleGQLEnum) },
            provider: { type: new graphql_1.GraphQLNonNull(exports.ProviderGQLEnum) },
            friends: { type: new graphql_1.GraphQLList(exports.userType) }
        };
    }
});
