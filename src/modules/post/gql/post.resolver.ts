import { GQLValidation } from './../../../middleware/validation.middleware';
import { RoleEnum } from './../../../Common/enum/user.enum';
import { GQLAuthorization } from './../../../middleware/authentication.middleware';
import { getGQLAuthenticationCredentials } from './../../../Common/utils/gqlAuth';
import { postService, PostService } from './../post.service';
import * as validators from '../post.validation'
import { BadRequestException } from '../../../Common/exception';
import { toGQLError } from '../../../Common/exception/gql.exception';

export class PostResolver {
    private postService: PostService
    constructor() {
        this.postService = postService
    }
    getPost = async (parent: unknown, args: { postId: string }, ctx: any) => {
        const validationResult = await GQLValidation<{ postId: string }>(validators.getPost, args, ctx)
        const { payload, user } = await getGQLAuthenticationCredentials(ctx)
        await GQLAuthorization(RoleEnum.ADMIN, user)
        return this.postService.getOnePost({ postId: validationResult.postId, user })
    }

    feed = async (
        _parent: unknown,
        args: { page?: number; limit?: number },
        ctx: any,
    ) => {
        await getGQLAuthenticationCredentials(ctx);
        const page = args.page ?? 1;
        const limit = args.limit ?? 20;
        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
            toGQLError(new BadRequestException("Invalid feed pagination"));
        }
        return this.postService.findFeed(page, limit);
    }
}

export const postResolver = new PostResolver()