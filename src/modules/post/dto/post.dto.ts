import {  list, postContent, updatePost } from './../post.validation';
import z from "zod";




export type createPostDto = z.infer<ReturnType<typeof postContent>>
export type updatePostDto = z.infer<ReturnType<typeof updatePost>>
export type ListDto = z.infer<ReturnType<typeof list>>
