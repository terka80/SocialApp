import { jWTpayloadtype } from './../service/token.service';
import { HUser } from './../../DB/model/user.model';
import { tokenTypeEnum } from './../enum/security.enum';
import { bearerAuth } from '../../middleware/authentication.middleware';
import { Request } from 'express';
import { ApplicationException } from '../exception/application.exception';
import { toGQLError } from '../exception/gql.exception';
import { UnAuthorizedException } from '../exception/domain.exception';

export interface GQLRequest {
        raw: Request;
}

export const createGQLContext = async (request: GQLRequest) => {
        try {
                if (request.raw.headers.authorization) {
                        await bearerAuth({ req: request.raw });
                }
        } catch (error) {
                if (error instanceof ApplicationException) {
                        toGQLError(error);
                }
                throw error;
        }
        return { req: request };
};

export const GQLAuthentication = async ({ ctx, tokenType = tokenTypeEnum.ACCESS }: { ctx: any, tokenType?: tokenTypeEnum }): Promise<{ user: HUser, payload: jWTpayloadtype }> => {
        await bearerAuth({ req: ctx.req })
        const { user, payload } = ctx.req
        return { user, payload }
}
export const getGQLAuthenticationCredentials = async (ctx: any): Promise<{ user: HUser, payload: jWTpayloadtype }> => {
        const { user, payload } = ctx.req.raw
        if (!user || !payload) {
                toGQLError(new UnAuthorizedException("Authentication required"));
        }
        return { user, payload }
}