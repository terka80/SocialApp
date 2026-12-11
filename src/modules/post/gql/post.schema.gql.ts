import * as postArgs from './post.args.gql';
import * as postTypes from './post.types.gql';

import { postResolver } from './post.resolver';



export class PostGQLSchema {
    constructor() {

    }

    registerQuery() {
        return {
            getPost: {
                type: postTypes.onePostType,

                args: postArgs.getPost,

                resolve: postResolver.getPost
            },
            feed: {
                type: postTypes.postFeedType,
                args: postArgs.feed,
                resolve: postResolver.feed,
            },

        }
    }
    registerMutation() {
        return {

        }
    }
}

export const postGQLSchema = new PostGQLSchema()