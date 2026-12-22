import { test } from "node:test";
import assert from "node:assert/strict";
import { portfolioDescription } from "../src/lib/services.ts";
test("public portfolio description never repeats private historical filename",()=>{
 assert.equal(portfolioDescription({id:1,title:"client-name.jpg",image_url:"https://example.org",category:"interior"}),"Interior visualization");
 assert.equal(portfolioDescription({id:2,title:"Residential exterior: Modern courtyard house",image_url:"https://example.org",category:"exterior"}),"Residential exterior: Modern courtyard house");
 assert.equal(portfolioDescription({id:3,title:"neo classic elevation.jpg",image_url:"https://example.org",category:"exterior"}),"Neoclassical front elevation");
});
