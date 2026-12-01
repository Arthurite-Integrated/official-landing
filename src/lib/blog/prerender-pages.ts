import {existsSync, readdirSync} from "node:fs";
import {join, relative} from "node:path";

import {slugFromPath} from "#/lib/blog/posts.ts";

const DEFAULT_POSTS_DIR = "content/blog/posts";
const MDX_EXTENSION = ".mdx";

function collectMdxPaths(rootDir: string, currentDir: string, results: string[]): void {
  for (const entry of readdirSync(currentDir, {withFileTypes: true})) {
    const fullPath = join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectMdxPaths(rootDir, fullPath, results);
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(MDX_EXTENSION)) {
      results.push(relative(rootDir, fullPath).replaceAll("\\", "/"));
    }
  }
}

/** Discovers all blog post routes so TanStack Start prerenders every paginated post, not just page 1. */
export function getBlogPrerenderPages(postsDir = DEFAULT_POSTS_DIR): Array<{path: string}> {
  if (!existsSync(postsDir)) {
    return [];
  }

  const relativePaths: string[] = [];
  collectMdxPaths(postsDir, postsDir, relativePaths);

  return relativePaths
    .map((filePath) => `/${slugFromPath(filePath)}`)
    .sort()
    .map((path) => ({path}));
}
