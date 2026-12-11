import { getGQLAuthenticationCredentials } from '../../../Common/utils/gqlAuth';
import { chatService, ChatService } from '../chat.service';

export class ChatResolver {
    private readonly chatService: ChatService;

    constructor() {
        this.chatService = chatService;
    }

    chatHistory = async (
        _parent: unknown,
        args: { receiverId: string },
        ctx: unknown,
    ) => {
        const { user } = await getGQLAuthenticationCredentials(ctx);
        return this.chatService.getChatHistory({ receiverId: args.receiverId }, user);
    };

    sendMessage = async (
        _parent: unknown,
        args: { input: { receiverId: string; content: string } },
        ctx: unknown,
    ) => {
        const { user } = await getGQLAuthenticationCredentials(ctx);
        return this.chatService.sendMessage(
            { content: args.input.content, sendTo: args.input.receiverId },
            user,
        );
    };
}

export const chatResolver = new ChatResolver();
