import { userEvent, UserEvent } from './user.events';
import { Server } from 'socket.io';
import { IAuthSocket } from './../../../Common/interface/auth.interface';


export class UserGateway {
    private userEvent: UserEvent
    constructor() {
        this.userEvent = userEvent
    }


    registerEvents = (socket: IAuthSocket, io: Server) => {
        socket.on(
            'profile',
            async (data)=>{await this.userEvent.profile(data, socket, io)}
        )
    }
}

export const userGateway = new UserGateway()