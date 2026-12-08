"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPost = exports.onePostType = exports.EmojiGQLEnum = exports.PrivacyGQLEnum = void 0;
const user_types_gql_1 = require("./../../user/gql/user.types.gql");
const post_enum_1 = require("./../../../Common/enum/post.enum");
const graphql_1 = require("graphql");
exports.PrivacyGQLEnum = new graphql_1.GraphQLEnumType({
    name: 'PrivacyEnum',
    values: {
        PUBLIC: { value: post_enum_1.PrivacyEnum.PUBLIC },
        FRIENDS: { value: post_enum_1.PrivacyEnum.FRIENDS },
        ONLY_ME: { value: post_enum_1.PrivacyEnum.ONLY_ME },
    }
});
exports.EmojiGQLEnum = new graphql_1.GraphQLEnumType({
    name: 'EmojiEnum',
    values: {
        HAPPY: { value: post_enum_1.ReactionEnum.HAPPY },
        LIKE: { value: post_enum_1.ReactionEnum.LIKE },
        LOVE: { value: post_enum_1.ReactionEnum.LOVE },
        SAD: { value: post_enum_1.ReactionEnum.SAD },
    }
});
const oneReactionType = new graphql_1.GraphQLObjectType({
    name: 'OneReactionResponse',
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        createdBy: { type: new graphql_1.GraphQLNonNull(user_types_gql_1.userType) },
        emoji: { type: new graphql_1.GraphQLNonNull(exports.EmojiGQLEnum) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    }
});
exports.onePostType = new graphql_1.GraphQLObjectType({
    name: 'OnePostResponse',
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        assetsId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        content: { type: graphql_1.GraphQLString },
        attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        createdBy: { type: new graphql_1.GraphQLNonNull(user_types_gql_1.userType) },
        mentions: { type: new graphql_1.GraphQLList(user_types_gql_1.userType) },
        sharedBy: { type: new graphql_1.GraphQLList(user_types_gql_1.userType) },
        allowShare: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLBoolean) },
        privacy: { type: new graphql_1.GraphQLNonNull(exports.PrivacyGQLEnum) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
        reactions: { type: new graphql_1.GraphQLList(oneReactionType) }
    }
});
exports.getPost = new graphql_1.GraphQLObjectType({
    name: 'OnePostResponse',
    fields: {
        content: { type: graphql_1.GraphQLString }
    },
});
