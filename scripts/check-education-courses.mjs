#!/usr/bin/env node
// Validate course packages with the kit, exercise Author Review in Chromium,
// and smoke-test the learner library without contacting an external service.
import fs from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const [kit, packages, reader, executablePath] = process.argv.slice(2);
if (!kit || !packages || !reader) {
  console.error("Usage: node scripts/check-education-courses.mjs <kit checkout> <packages> <reader> [chromium executable]");
  process.exit(2);
}
const { renderCourse } = await import(pathToFileURL(path.resolve(kit,"reader/render.mjs")).href);
const manifest = JSON.parse(await fs.readFile(path.join(packages,"coverage.json"),"utf8"));
const slugs = new Set(manifest.courses.map(course=>course.slug));
if (slugs.size !== manifest.courses.length || [...slugs].some(slug => !/^[a-z0-9-]+$/.test(slug))) {
  throw new Error("Invalid or duplicate course slug in manifest");
}
const server = http.createServer(async (request,response)=>{
  try {
    const url = new URL(request.url,"http://localhost");
    const [,view,file,...rest]=url.pathname.split("/");
    const slug = file?.replace(/\.html$/,"");
    if (rest.length || !file?.endsWith(".html") || !(slugs.has(slug) || (view==="learner" && slug==="index"))) {
      response.writeHead(404); response.end(); return;
    }
    let content;
    if (view==="qa") content = await renderCourse(path.join(packages,slug),{authorReview:true});
    else if (view==="learner") content = await fs.readFile(path.join(reader,file),"utf8");
    else { response.writeHead(404); response.end(); return; }
    response.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});
    response.end(content);
  } catch (error) {
    response.writeHead(500); response.end(String(error));
  }
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://127.0.0.1:"+server.address().port;
let browser;
try{
  browser=await chromium.launch(executablePath?{executablePath}:{});
  const report=[];
  let next=0;
  await Promise.all(Array.from({length:3},async()=>{
    const context=await browser.newContext({viewport:{width:1000,height:800}});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage();
    try {
      while(next<manifest.courses.length) {
        const course=manifest.courses[next++];
        const errors=[];
        const listen=error=>errors.push(String(error));
        page.on("pageerror",listen);
        const result=await page.goto(origin+"/qa/"+course.slug+".html");
        assert.equal(result.status(),200);
        await page.locator("#review-run").click();
        assert.deepEqual(await page.locator(".qa-fail").allTextContents(),[],course.slug);
        assert.deepEqual(errors,[],course.slug);
        const summary=await page.locator("#qa-status").textContent();
        page.off("pageerror",listen);
        assert.match(summary,/0 failed/);
        report.push({slug:course.slug,summary});
        console.log(course.slug+": "+summary);
      }
    } finally { await context.close(); }
  }));

  // The actual learner edition (not Author Review) should list every course,
  // navigate to a known lesson and complete the supported guided widget.
  const context=await browser.newContext({viewport:{width:400,height:850}});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",error=>errors.push(String(error)));
  await page.goto(origin+"/learner/index.html");
  assert.equal(await page.locator("main a").count(),manifest.courses.length);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Mobile library overflows viewport");
  await page.getByRole("link",{name:/Arithmetic/}).click();
  await page.locator("#course-contents summary").click();
  assert.ok(await page.getByRole("link",{name:"Long addition — Guided digit grid",exact:true}).isVisible());
  await page.getByRole("link",{name:"Long addition — Guided digit grid",exact:true}).click();
  const activity=page.locator(".addition");
  assert.ok(await activity.isVisible());
  for(const [slot,digit] of [["Sum-3","2"],["Carry-2","1"],["Sum-2","5"],["Carry-1","1"],["Sum-1","8"]]) {
    await activity.locator(`[data-slot="${slot}"]`).fill(digit);
    await activity.locator('[type="submit"]').click();
  }
  assert.match(await activity.locator(".addition-status").textContent(),/852/);
  assert.deepEqual(errors,[]);
  await context.close();
  const checkCount=report.reduce((total,course)=>total+Number(course.summary.match(/^(\d+) checks passed/)[1]),0);
  console.log(`PASSED: ${report.length} course Author Review runs, ${checkCount} checks; mobile library and guided 367 + 485 completed.`);
} finally {
  await browser?.close();
  server.close();
}
