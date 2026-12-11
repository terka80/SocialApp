import { ChatEvent, chatEvent } from './chat.events';
import { Server } from 'socket.io';
import { IAuthSocket } from '../../../Common/interface/auth.interface';


export class ChatGateway {
    private chatEvent: ChatEvent
    constructor() {
        this.chatEvent = chatEvent
    }


    registerEvents = (socket: IAuthSocket, io: Server) => {
        socket.on(
            'send_message',
            async (data) => { await this.chatEvent.sendMessage(data, socket, io) }
        )
        socket.on(
            'typing',
            (data) => { this.chatEvent.typing(data, socket, io) }
        )
    }
}

export const chatGateway = new ChatGateway()