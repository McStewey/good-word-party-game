import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import test from "node:test";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

test("Worker serves the actual Good Word home without a browser DOM", async (t) => {
  const root = resolve("dist/server");
  const files = readdirSync(root, {recursive:true}).filter(f=>f.endsWith(".js") && f !== "index.js");
  const worker = new Miniflare(convertV4MiniflareOptions({
    host:"127.0.0.1", port:0, modulesRoot:root,
    modules:["index.js", ...files].map(f=>({type:"ESModule",path:join(root,f)})),
    compatibilityDate:"2026-12-17", compatibilityFlags:["nodejs_compat"],
    assets:{directory:resolve("dist/client"),binding:"ASSETS",routerConfig:{has_user_worker:true}},
    outboundService:()=>new Response("Offline", {status:403})
  }));
  t.after(()=>worker.dispose());
  const response = await worker.dispatchFetch("http://localhost/", {headers:{accept:"text/html"}});
  assert.equal(response.status,200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  for (const label of ["Good Word", "HOST A GAME", "JOIN A ROOM"]) assert.ok(html.includes(label),label);
  const image = await worker.dispatchFetch("http://localhost/good-word-party-game/bible-scenes-backdrop.png");
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type") ?? "", /^image\/png/);
  assert.doesNotMatch(html,/codex-preview|Starter Project|SkeletonPreview/i);
});
