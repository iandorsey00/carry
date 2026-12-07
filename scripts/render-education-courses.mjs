#!/usr/bin/env node
// Keep the independently maintained Education Kit as the only renderer and
// validator. No kit implementation is copied or vendored into Carry.
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [kit, packages, output, ...extra] = process.argv.slice(2);
if (!kit || !packages || !output || extra.length) {
  console.error("Usage: node scripts/render-education-courses.mjs <kit checkout> <course packages> <new reader directory>");
  process.exit(2);
}
const load = file => import(pathToFileURL(path.resolve(kit, file)).href);
const { renderCourse } = await load("reader/render.mjs");
const { validatePackage } = await load("toolkit/package.mjs");
const manifest = JSON.parse(await fs.readFile(path.join(packages,"coverage.json"),"utf8"));
const escape = text => String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

await fs.mkdir(output);
for (const course of manifest.courses) {
  if (!/^[a-z0-9-]+$/.test(course.slug)) throw new Error("Invalid course slug");
  const directory = path.join(packages,course.slug);
  const result = await validatePackage(directory);
  if (!result.valid) throw new Error(course.slug + ": " + result.issues.join("\n"));
  await fs.writeFile(path.join(output,course.slug+".html"),await renderCourse(directory),{flag:"wx"});
  console.log("Validated and exported " + course.topic);
}
const group = (title,courses) => `<section><h2>${escape(title)}</h2><ul>${courses.map(c=>`<li><a href="${c.slug}.html"><strong>${escape(c.topic)}</strong><span>${c.lessons.length} lessons · ${c.problems} original exercises · 1 new transfer exercise</span></a></li>`).join("")}</ul></section>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title>Carry course library</title>
<style>
:root{font:18px/1.55 system-ui,sans-serif;color-scheme:light dark;--accent:#206c62;--line:#d4dddb;--surface:#f1f6f5}
@media(prefers-color-scheme:dark){:root{--accent:#a4e0d7;--line:#425854;--surface:#182827}}
body{max-width:62rem;margin:auto;padding:2rem 1rem 4rem}h1{font-size:clamp(2rem,5vw,3.6rem);line-height:1.13;letter-spacing:-.045em}h2{margin-top:2.2rem}p{max-width:65ch}a{color:var(--accent)}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.7rem}li a{display:block;padding:1rem;border:1px solid var(--line);border-radius:10px;text-decoration:none;background:var(--surface)}a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}li a:hover strong{text-decoration:underline}span{display:block;font-size:.83rem;color:CanvasText;margin-top:.25rem}.summary{font-weight:600;color:var(--accent)}footer{margin-top:2rem;border-top:1px solid var(--line);font-size:.85rem;padding-top:1rem}
</style></head><body><header><p class="summary">Carry · Portable learning library</p><h1>Learn it. Remember it. Use it.</h1><p>Choose any subject to begin. Each course opens in its own offline reader; it works without an account or internet connection. Keep this file together with the course HTML files.</p><p class="summary">${manifest.totals.courses} courses · ${manifest.totals.lessons} original lessons · ${manifest.totals.problems} original practice problems · ${manifest.totals.newProblems} new transfer exercises</p></header><main>
${group("Foundations and core mathematics",manifest.courses.slice(0,6))}
${group("Calculus and university mathematics",manifest.courses.slice(6,10))}
${group("Proofs, structures and data",manifest.courses.slice(10,19))}
${group("Physics",manifest.courses.slice(19))}
</main><footer><p><strong>Review path:</strong> jump to a lesson and attempt a question first. <strong>Learning path:</strong> read the core ideas, study worked examples and then try the questions. Save the reader’s practice record to resume later.</p><p>Derived from Carry, MIT license. Subject courses include original content and new practice. These are supplemental learning resources, not accredited courses. Some symbolic and visual interactions remain available only in Carry proper.</p><p>Source baseline: ${escape(manifest.sourceRevision)}${manifest.sourceModified ? " (local content edits included)" : ""}.</p></footer></body></html>`;
await fs.writeFile(path.join(output,"index.html"),html,{flag:"wx"});
await fs.copyFile(path.join(packages,"coverage.json"),path.join(output,"coverage.json"));
console.log("Library index: " + path.resolve(output,"index.html"));
