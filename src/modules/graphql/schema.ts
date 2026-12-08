import { postGQLSchema } from './../post/gql/post.schema.gql';
import { userGqlSchema } from "../user";
import {

    GraphQLObjectType,
    GraphQLSchema,
} from "graphql";

const query = new GraphQLObjectType({
    name: "Root_Schema_Query",
    description: "Optional to describe object",
    fields: {
        ...userGqlSchema.registerQuery(),
        ...postGQLSchema.registerQuery()
    },
});
const mutation = new GraphQLObjectType({
    name: "Root_Schema_Mutation",
    description: "",
    fields: {
        ...userGqlSchema.registerMutation(),
        ...postGQLSchema.registerMutation()

    },
});
export const schema = new GraphQLSchema({ query, mutation });
