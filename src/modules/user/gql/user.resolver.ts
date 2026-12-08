import { getGQLAuthenticationCredentials } from './../../../Common/utils/gqlAuth';
import { userService, UserService } from './../user.service';
export class UserResolver {
    private userService: UserService
    constructor() {
        this.userService = userService
    }

    welcome = (parent: unknown, args: { name: string } , ctx:any) => {

        return {name:args.name}
    }
    profile = async (parent: unknown, args: { name: string } , ctx:any) => {
        const {user} = await getGQLAuthenticationCredentials(ctx)
        await user.populate({path:'friends'})
        return user
    }
}

export const userResolver = new UserResolver()