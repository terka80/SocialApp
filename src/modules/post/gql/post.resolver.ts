import { GQLValidation } from './../../../middleware/validation.middleware';
import { RoleEnum } from './../../../Common/enum/user.enum';
import { GQLAuthorization } from './../../../middleware/authentication.middleware';
import { getGQLAuthenticationCredentials } from './../../../Common/utils/gqlAuth';
import { postService, PostService } from './../post.service';
import * as validators from '../post.validation'

export class PostResolver {
    private postService: PostService
    constructor() {
        this.postService = postService
    }
    getPost = async (parent: unknown, args: { postId: string }, ctx: any) => {
        const validationResult = await GQLValidation<{postId:string}>(validators.getPost, args, ctx)
        const { payload, user } = await getGQLAuthenticationCredentials(ctx)
        await GQLAuthorization(RoleEnum.ADMIN, user)
        return this.postService.getOnePost({ postId: validationResult.postId, user })
    }
}

export const postResolver = new PostResolver()