"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const post_schema_gql_1 = require("./../post/gql/post.schema.gql");
const user_1 = require("../user");
const graphql_1 = require("graphql");
const query = new graphql_1.GraphQLObjectType({
    name: "Root_Schema_Query",
    description: "Optional to describe object",
    fields: {
        ...user_1.userGqlSchema.registerQuery(),
        ...post_schema_gql_1.postGQLSchema.registerQuery()
    },
});
const mutation = new graphql_1.GraphQLObjectType({
    name: "Root_Schema_Mutation",
    description: "",
    fields: {
        ...user_1.userGqlSchema.registerMutation(),
        ...post_schema_gql_1.postGQLSchema.registerMutation()
    },
});
exports.schema = new graphql_1.GraphQLSchema({ query, mutation });
