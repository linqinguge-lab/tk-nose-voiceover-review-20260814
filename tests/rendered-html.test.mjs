import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("renders the voiceover review desk", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>TK 鼻饰口播重写表<\/title>/);
  assert.match(html, /VOICEOVER EDIT DESK/);
  assert.match(html, /BS-06242/);
  assert.match(html, /BS-39985/);
  assert.match(html, /下载填写结果/);
  assert.doesNotMatch(html, /Your site is taking shape|codex-preview/);
});

test("ships exactly one playable final video for every listed SKU", async () => {
  const [files, source] = await Promise.all([
    readdir(new URL("../public/videos/", import.meta.url)),
    readFile(new URL("../app/products.ts", import.meta.url), "utf8"),
  ]);
  const videos = files.filter((file) => /^BS-\d+\.mp4$/.test(file)).sort();
  const skus = [...source.matchAll(/sku: "(BS-\d+)"/g)].map((match) => `${match[1]}.mp4`).sort();
  assert.equal(videos.length, 28);
  assert.deepEqual(videos, skus);
});
