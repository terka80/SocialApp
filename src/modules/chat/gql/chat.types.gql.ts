import {
    GraphQLID,
    GraphQLInputObjectType,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLString,
} from "graphql";

export const sendMessageInput = new GraphQLInputObjectType({
    name: "SendMessageInput",
    fields: {
        receiverId: { type: new GraphQLNonNull(GraphQLID) },
        content: { type: new GraphQLNonNull(GraphQLString) },
    },
});

export const chatMessageType = new GraphQLObjectType({
    name: "ChatMessage",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        chatId: { type: new GraphQLNonNull(GraphQLID) },
        createdBy: { type: new GraphQLNonNull(GraphQLID) },
        content: { type: GraphQLString },
        attachments: { type: new GraphQLList(GraphQLString) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
    },
});
