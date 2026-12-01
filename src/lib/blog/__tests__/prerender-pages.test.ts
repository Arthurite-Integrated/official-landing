import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {afterEach, describe, expect, it} from "vite-plus/test";

import {getBlogPrerenderPages} from "#/lib/blog/prerender-pages.ts";

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "blog-prerender-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, {recursive: true, force: true});
  }
});

describe("getBlogPrerenderPages", () => {
  it("returns an empty list when the posts directory does not exist", () => {
    expect(getBlogPrerenderPages(join(tmpdir(), "nonexistent-blog-posts-dir"))).toEqual([]);
  });

  it("discovers root and dated-folder mdx posts as /blog/:slug pages", () => {
    const dir = createTempDir();
    writeFileSync(join(dir, "first-post.mdx"), "");
    mkdirSync(join(dir, "2026", "10", "01"), {recursive: true});
    writeFileSync(join(dir, "2026", "10", "01", "second-post.mdx"), "");
    writeFileSync(join(dir, "2026", "10", "01", "notes.txt"), "");

    expect(getBlogPrerenderPages(dir)).toEqual([{path: "/first-post"}, {path: "/second-post"}]);
  });
});
