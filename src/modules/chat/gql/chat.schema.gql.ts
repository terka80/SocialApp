import { GraphQLID, GraphQLList, GraphQLNonNull } from 'graphql';
import { chatResolver } from './chat.resolver';
import { chatMessageType, sendMessageInput } from './chat.types.gql';

export class ChatGqlSchema {
    registerQuery() {
        return {
            chatHistory: {
                type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(chatMessageType))),
                args: {
                    receiverId: { type: new GraphQLNonNull(GraphQLID) },
                },
                resolve: chatResolver.chatHistory,
            },
        };
    }

    registerMutation() {
        return {
            sendMessage: {
                type: new GraphQLNonNull(chatMessageType),
                args: {
                    input: { type: new GraphQLNonNull(sendMessageInput) },
                },
                resolve: chatResolver.sendMessage,
            },
        };
    }
}

export const chatGqlSchema = new ChatGqlSchema();
