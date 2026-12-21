import { BlogPost } from '../domain/models';
import posts from '../content/blog-posts.json';
import { resolveAssets } from './media';

/** Journal posts, newest first. Edited from /admin (Tạp chí) or src/content/blog-posts.json. */
export const INITIAL_BLOG_POSTS: BlogPost[] = resolveAssets(posts as BlogPost[]);
