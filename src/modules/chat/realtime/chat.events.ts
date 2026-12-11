import { chatService, ChatService } from './../chat.service';
import { Server } from 'socket.io';
import { IAuthSocket } from '../../../Common/interface/auth.interface';


export class ChatEvent {
    private chatService: ChatService
    constructor() {
        this.chatService = chatService
    }

    sendMessage = async ({ content, sendTo }: { content: string, sendTo: string }, socket: IAuthSocket, io: Server) => {
        try {
            const result = await this.chatService.sendMessage({ content, sendTo }, socket.data.user)
            io.to(`user:${sendTo}`).emit('new_message', result)
        } catch (error) {
            socket.emit('custom_error', error)
        }
    }

    typing = (
        { sendTo, isTyping }: { sendTo: string; isTyping: boolean },
        socket: IAuthSocket,
        io: Server,
    ) => {
        try {
            if (typeof sendTo !== 'string' || typeof isTyping !== 'boolean') {
                throw new TypeError('Invalid typing event')
            }
            io.to(`user:${sendTo}`).emit('user_typing', {
                userId: socket.data.userId,
                isTyping,
            })
        } catch (error) {
            socket.emit('custom_error', error)
        }
    }
}


export const chatEvent = new ChatEvent()