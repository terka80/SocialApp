import { jWTpayloadtype } from './../service/token.service';
import { HUser } from './../../DB/model/user.model';
import { tokenTypeEnum } from './../enum/security.enum';
import { bearerAuth } from '../../middleware/authentication.middleware';


export const GQLAuthentication= async ({ctx, tokenType=tokenTypeEnum.ACCESS}:{ctx:any , tokenType?:tokenTypeEnum}):Promise<{user:HUser , payload:jWTpayloadtype}> => {
     await bearerAuth({ req: ctx.req })
        const { user , payload } = ctx.req
        return {user, payload}
}
export const getGQLAuthenticationCredentials= async (ctx:any ):Promise<{user:HUser , payload:jWTpayloadtype}> => {
        const { user , payload } = ctx.req.raw
        return {user, payload}
}