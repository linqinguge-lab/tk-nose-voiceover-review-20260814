import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("GitHub Pages build contains every final video and the review workflow", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const videos = [...html.matchAll(/\.\/public\/videos\/(BS-\d+)\.mp4/g)].map((match) => match[1]);

  assert.equal(new Set(videos).size, 28);
  assert.match(html, /TK 鼻饰口播字幕填写表/);
  assert.match(html, /localStorage/);
  assert.match(html, /下载填写结果/);
});
