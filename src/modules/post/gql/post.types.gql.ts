import { userType } from './../../user/gql/user.types.gql';
import { PrivacyEnum, ReactionEnum } from './../../../Common/enum/post.enum';
import { GraphQLBoolean, GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql"

export const PrivacyGQLEnum = new GraphQLEnumType({
    name: 'PrivacyEnum',
    values: {
        PUBLIC: { value: PrivacyEnum.PUBLIC },
        FRIENDS: { value: PrivacyEnum.FRIENDS },
        ONLY_ME: { value: PrivacyEnum.ONLY_ME },
    }
})
export const EmojiGQLEnum = new GraphQLEnumType({
    name: 'EmojiEnum',
    values: {
        HAPPY: { value: ReactionEnum.HAPPY },
        LIKE: { value: ReactionEnum.LIKE },
        LOVE: { value: ReactionEnum.LOVE },
        SAD: { value: ReactionEnum.SAD },
    }
})


const oneReactionType = new GraphQLObjectType({
    name: 'OneReactionResponse',
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        createdBy: { type: new GraphQLNonNull(userType) },
        emoji: { type: new GraphQLNonNull(EmojiGQLEnum) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
    }
})
export const onePostType = new GraphQLObjectType({
    name: 'OnePostResponse',
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        assetsId: { type: new GraphQLNonNull(GraphQLString) },
        content: { type: GraphQLString },
        attachments: { type: new GraphQLList(GraphQLString) },
        createdBy: { type: new GraphQLNonNull(userType) },
        mentions: { type: new GraphQLList(userType) },
        sharedBy: { type: new GraphQLList(userType) },
        allowShare: { type: new GraphQLNonNull(GraphQLBoolean) },
        privacy: { type: new GraphQLNonNull(PrivacyGQLEnum) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
        reactions: { type: new GraphQLList(oneReactionType) }
    }
})

export const postFeedType = new GraphQLObjectType({
    name: 'PostFeedResponse',
    fields: {
        count: { type: new GraphQLNonNull(GraphQLInt) },
        limit: { type: new GraphQLNonNull(GraphQLInt) },
        pages: { type: new GraphQLNonNull(GraphQLInt) },
        currentPage: { type: new GraphQLNonNull(GraphQLInt) },
        docs: { type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(onePostType))) },
    },
})