import { HUser } from './../../DB/model/user.model';
import { cloudService, CloudService } from './../../Common/service/cloud.service';
import { cacheService, CacheService } from './../../Common/service/cache.service';
import { ChatMessageRepository, ChatRepository, UserRepository } from "../../Common/repository";
import { ChatTypeEnum } from '../../Common/enum/chat.enum';
import { BadRequestException, NotFoundException } from '../../Common/exception';
import { toObjectId } from '../../Common/utils/objectId';
import mongoose from 'mongoose';

export class ChatService {
    private readonly userRepository: UserRepository;
    private readonly chatRepository: ChatRepository;
    private readonly chatMessageRepository: ChatMessageRepository;
    private readonly cacheService: CacheService;
    private readonly cloudService: CloudService;
    constructor() {
        this.userRepository = new UserRepository();
        this.chatRepository = new ChatRepository();
        this.chatMessageRepository = new ChatMessageRepository();
        this.cacheService = cacheService;
        this.cloudService = cloudService;
    }
    private validateReceiverId(receiverId: string): mongoose.Types.ObjectId {
        if (!mongoose.isValidObjectId(receiverId)) {
            throw new BadRequestException("Invalid receiver id");
        }
        return toObjectId(receiverId);
    }

    private async findDirectChat({
        senderId,
        receiverId,
    }: {
        senderId: mongoose.Types.ObjectId;
        receiverId: mongoose.Types.ObjectId;
    }) {
        return this.chatRepository.findOne({
            filter: {
                type: ChatTypeEnum.INDIVIDUAL,
                participants: { $all: [senderId, receiverId], $size: 2 },
            },
        });
    }

    async sendMessage(
        { content, sendTo }: { content: string; sendTo: string },
        user: HUser,
    ) {
        const receiverId = this.validateReceiverId(sendTo);
        const senderId = user._id;
        if (senderId.equals(receiverId)) {
            throw new BadRequestException("Cannot send a message to yourself");
        }
        if (typeof content !== "string" || content.trim().length < 5 || content.length > 50000) {
            throw new BadRequestException("Message content must contain between 5 and 50000 characters");
        }
        if (!await this.userRepository.findById({ id: receiverId })) {
            throw new NotFoundException("Receiver not found");
        }

        let chat = await this.findDirectChat({ senderId, receiverId });
        if (!chat) {
            chat = await this.chatRepository.createOne({
                data: {
                    createdBy: senderId,
                    participants: [senderId, receiverId],
                    type: ChatTypeEnum.INDIVIDUAL,
                },
            });
        }

        return this.chatMessageRepository.createOne({
            data: {
                chatId: chat._id,
                createdBy: senderId,
                content: content.trim(),
                attachments: [],
                mentions: [],
                reactions: [],
            },
        });
    }

    async getChatHistory(
        { receiverId }: { receiverId: string },
        user: HUser,
    ) {
        const receiverObjectId = this.validateReceiverId(receiverId);
        const senderId = user._id;
        if (senderId.equals(receiverObjectId)) {
            throw new BadRequestException("Cannot load a conversation with yourself");
        }
        if (!await this.userRepository.findById({ id: receiverObjectId })) {
            throw new NotFoundException("Receiver not found");
        }

        const chat = await this.findDirectChat({
            senderId,
            receiverId: receiverObjectId,
        });
        if (!chat) {
            return [];
        }

        return this.chatMessageRepository.find({
            filter: { chatId: chat._id },
            options: { sort: { createdAt: 1 } },
        });
    }
}


export const chatService = new ChatService()