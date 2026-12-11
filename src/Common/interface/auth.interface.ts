import { jWTpayloadtype } from './../service/token.service';
import { HUser } from './../../DB/model/user.model';
import { Socket } from 'socket.io';
export interface IAuth {
    user: HUser;
    payload: jWTpayloadtype;
    userId: string;
}

export interface IAuthSocket extends Socket {
    data: IAuth
}