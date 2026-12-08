import { userResolver, UserResolver } from './user.resolver';
import * as UserGQLTypes from './user.types.gql';
import * as UserGqlArgs from './user.args.gql';
import { GraphQLString } from "graphql";

export class UserGqlSchema{
    private userResolver :UserResolver 
    constructor(){
        this.userResolver = userResolver
    }


    registerQuery(){
        return {
            sayHi:{
                type:GraphQLString,
                args:{name:{type:GraphQLString}},
                resolve:(parent:unknown , args:{name:string})=>{
                    return args.name
                }
            },
            profile:{
                type:UserGQLTypes.userType,
                resolve:this.userResolver.profile
            }
        }
    }
    registerMutation(){
        return {
            welcome:{
                type:UserGQLTypes.sayHiType,
                args:UserGqlArgs.sayHi,
                resolve:userResolver.welcome
            },
            
        }
    }
}

export const userGqlSchema= new UserGqlSchema()