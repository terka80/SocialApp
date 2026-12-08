import { generalValidationFields } from './../../Common/utils/validation';
import z from 'zod';
import { languageEnum } from './../../Common/enum/security.enum';



export const sendFriendRequest = (lang:languageEnum)=>{
    return z.object({
        body:z.strictObject({
            receiverId:generalValidationFields.id(lang),
            note:z.string().optional
        })
    })
}
export const acceptFriendRequest = (lang:languageEnum)=>{
    return z.object({
        params:z.strictObject({
            friendRequestId:generalValidationFields.id(lang),
        })
    })
}
