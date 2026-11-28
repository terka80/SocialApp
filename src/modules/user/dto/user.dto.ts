import { sendFriendRequest, acceptFriendRequest } from './../user.validation';
import z from "zod";



export type SendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>['body']
export type AcceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>['params']