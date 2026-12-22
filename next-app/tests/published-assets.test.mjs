import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validSamples } from "../src/lib/drawing-samples.ts";
const dir=new URL("../",import.meta.url);
const portfolio=JSON.parse(fs.readFileSync(new URL("src/lib/published-portfolio.json",dir),"utf8"));
const samples=JSON.parse(fs.readFileSync(new URL("src/lib/published-drawing-samples.json",dir),"utf8"));
function bytes(url){
 const parsed=new URL(url,"https://renderline.pk");
 assert.equal(parsed.hostname,"renderline.pk");
 assert.match(parsed.pathname,/^\/assets\/(portfolio|drawing-samples)\/2026-12-22\/[a-z0-9-]+\.(webp|pdf)$/);
 return fs.statSync(new URL("public"+parsed.pathname,dir)).size;
}
test("the curated catalogue contains anonymous unique public records and every static WebP exists",()=>{
 assert.ok(portfolio.length>30);assert.equal(new Set(portfolio.map(i=>i.id)).size,portfolio.length);
 for(const item of portfolio){
  assert.match(item.id,/^rl-20261222-\d+$/);
  assert.ok(["exterior","interior","commercial","floorplan"].includes(item.category));
  assert.equal(bytes(item.image_url),item.bytes);
  assert.ok(item.width>0&&item.height>0);
  assert.equal(item.variants.length,2);
  for(const variant of item.variants)assert.equal(bytes(variant.url),variant.bytes);
 }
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
