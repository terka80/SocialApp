import { ChatGateway, chatGateway } from './../chat/realtime/chat.gateway';
import { UserGateway, userGateway } from './../user/realtime/user.gateway';
import { IAuthSocket } from './../../Common/interface';
import { UnAuthorizedException } from './../../Common/exception/domain.exception';
import { realtimeService, RealtimeService, TokenService } from './../../Common/service';
import { Server, Socket } from "socket.io";
import { Server as httpServerType } from "node:http";


export class RealtimeGateway {
    private io!: Server
    private tokenService: TokenService
    private realtimeService: RealtimeService
    private userGateway: UserGateway
    private chatGateway: ChatGateway

    constructor() {
        this.tokenService = new TokenService()
        this.realtimeService = realtimeService
        this.userGateway = userGateway
        this.chatGateway = chatGateway
    }

    authentication = async (socket: Socket, next: Function) => {
        try {
            const token = socket.handshake?.auth?.token
            if (typeof token !== "string" || !token) {
                throw new UnAuthorizedException()
            }
            const credentials = await this.tokenService.decodeToken({ authorization: token })
            socket.data = {
                ...credentials,
                userId: credentials.user._id.toString(),
            }
            await socket.join(`user:${socket.data.userId}`)
            await this.realtimeService.AddSocket({ userId: socket.data.user._id, socket: socket.id })
            next()
        } catch (error) {
            next(error)
        }
    }

    initializeIo(httpServer: httpServerType) {
        this.io = new Server(httpServer, { cors: { origin: '*' } })
        this.io.use(this.authentication)

        this.io.on('connection', async (socket: IAuthSocket) => {
            userGateway.registerEvents(socket, this.io)
            chatGateway.registerEvents(socket, this.io)
            this.io.emit('user_online', { userId: socket.data.userId })
            socket.on(
                'disconnect',
                async () => {
                    await this.realtimeService.removeSocket({ userId: socket.data.user._id, socket: socket.id })
                    const connectedSockets = await this.realtimeService.getSockets({ userId: socket.data.user._id }) || []
                    if (!connectedSockets?.length) {
                        this.io.emit('user_offline', { userId: socket.data.userId })
                    }
                }

            )

        })
    }
}


export const realtimeGateway = new RealtimeGateway()