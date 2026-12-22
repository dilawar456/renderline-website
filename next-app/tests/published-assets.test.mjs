import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validSamples } from "../src/lib/drawing-samples.ts";
const dir=new URL("../",import.meta.url);
const samples=JSON.parse(fs.readFileSync(new URL("src/lib/published-drawing-samples.json",dir),"utf8"));
function bytes(url){
 const parsed=new URL(url,"https://renderline.pk");
 assert.equal(parsed.hostname,"renderline.pk");
 assert.match(parsed.pathname,/^\/assets\/(portfolio|drawing-samples)\/2026-12-22\/[a-z0-9-]+\.(webp|pdf)$/);
 return fs.statSync(new URL("public"+parsed.pathname,dir)).size;
}
test("newly staged portfolio images are not included in the public build",()=>{
 assert.equal(fs.existsSync(new URL("src/lib/published-portfolio.json",dir)),false);
 const folder=new URL("public/assets/portfolio/2026-12-22/",dir);
 assert.ok(!fs.existsSync(folder)||fs.readdirSync(folder).length===0);
});
test("the three verified sample PDFs and each preview exist with validated metadata",()=>{
 assert.equal(validSamples(samples),true);
 assert.equal(samples.length,3);
 assert.ok(samples.some(s=>s.marla===20 && s.pageCount===30 && s.previews.length===9));
 for(const sample of samples){
  assert.equal(bytes(sample.pdf),sample.fileSizeBytes);
  assert.ok(sample.previews.length>0 && sample.previews.length<=sample.pageCount);
  for(const preview of sample.previews)assert.ok(bytes(preview)>0);
 }
});
