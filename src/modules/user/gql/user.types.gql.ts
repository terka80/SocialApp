import { IUser } from './../../../Common/interface/user.interface';
import { AccountStatusEnum, GenderEnum, RoleEnum, ProviderEnum } from './../../../Common/enum/user.enum';
import { GraphQLEnumType, GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";

export const sayHiType = new GraphQLObjectType({
    name: "sayHiResponse",
    fields: {
        name: {
            type: GraphQLString
        }
    }
})

export const UserGQLAccountStatusEnum = new GraphQLEnumType({
    name: 'UserGQLAccountStatusEnum',
    values: {
        ACTIVE: { value: AccountStatusEnum.ACTIVE },
        ARCHIVE: { value: AccountStatusEnum.ARCHIVE }
    }
})
export const GenderGQLEnum = new GraphQLEnumType({
    name: 'GenderEnum',
    values: {
        FEMALE: { value: GenderEnum.FEMALE },
        MALE: { value: GenderEnum.MALE },
    }
})
export const UserRoleGQLEnum = new GraphQLEnumType({
    name: 'RoleEnum',
    values: {
        ADMIN: { value: RoleEnum.ADMIN },
        USER: { value: RoleEnum.USER },
    }
})
export const ProviderGQLEnum = new GraphQLEnumType({
    name: 'ProviderEnum',
    values: {
        GOOGLE: { value: ProviderEnum.GOOGLE },
        SYSTEM: { value: ProviderEnum.SYSTEM },
    }
})


export const userType: GraphQLObjectType = new GraphQLObjectType({
    name: 'OneUserType',
    fields: () => {
        return {
            _id: { type: new GraphQLNonNull(GraphQLID) },
            changeStatusAt: { type: GraphQLString },
            firstName: { type: new GraphQLNonNull(GraphQLString) },
            lastName: { type: new GraphQLNonNull(GraphQLString) },
            username: { type: GraphQLString },
            email: { type: new GraphQLNonNull(GraphQLString) },
            password: { type: GraphQLString },
            phone: { type: GraphQLString },
            DOB: { type: GraphQLString },
            confirmEmail: { type: GraphQLString },
            image: { type: GraphQLString },
            coverImage: { type: new GraphQLList(GraphQLString) },
            changeCredentialsTime: { type: GraphQLString },
            createdAt: { type: GraphQLString },
            updatedAt: { type: GraphQLString },
            status: { type: new GraphQLNonNull(UserGQLAccountStatusEnum) },
            gender: { type: new GraphQLNonNull(GenderGQLEnum) },
            role: { type: new GraphQLNonNull(UserRoleGQLEnum) },
            provider: { type: new GraphQLNonNull(ProviderGQLEnum) },
            friends: { type: new GraphQLList(userType) }
        }
    }
})