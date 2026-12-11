import { GraphQLID, GraphQLInt, GraphQLNonNull } from "graphql";

export const getPost = {
    postId: { type: new GraphQLNonNull(GraphQLID) }
}

export const feed = {
    page: { type: GraphQLInt, defaultValue: 1 },
    limit: { type: GraphQLInt, defaultValue: 20 },
}