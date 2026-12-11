import { userService, UserService } from './../user.service';
import { Server } from 'socket.io';
import { IAuthSocket } from '../../../Common/interface/auth.interface';


export class UserEvent {
    private userService : UserService
    constructor() { 
        this.userService= userService
    }

    profile = async (data: any, socket: IAuthSocket, io: Server) => {
        try {
            const profileData= await this.userService.profile(socket.data.user)
            socket.emit(
                'BE TO FE',
                profileData
            )
        } catch (error) {
            socket.emit('custom_error', error)
        }
    }
}


export const userEvent = new UserEvent()