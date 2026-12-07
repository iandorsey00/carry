#!/usr/bin/env node
"use strict";
// Take static snapshots of Carry's own overview figures and rendered worked
// examples. This is optional; source text is always exported independently.
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");
const { loadCurriculum } = require("./load-curriculum");

async function main() {
  const [output, executablePath] = process.argv.slice(2);
  if (!output) throw new Error("Usage: node scripts/capture-education-figures.js <new directory> [chromium executable]");
  await fs.mkdir(output);
  const port = 4195;
  const server = spawn(process.execPath,[path.join(__dirname,"test-server.js")],{
    env:{...process.env,PORT:String(port)},stdio:["ignore","pipe","inherit"]
  });
  let browser;
  try {
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error("Server did not start")),10000);
      server.once("error",error=>{clearTimeout(timer);reject(error);});
      server.once("exit",code=>{clearTimeout(timer);reject(new Error("Server exited: "+code));});
      server.stdout.once("data",()=>{clearTimeout(timer);resolve();});
    });
    browser = await chromium.launch(executablePath ? {executablePath} : {});
    const { groups,registry,overview,slugify }=loadCurriculum();
    const jobs=groups.flatMap(group=>group.sections.flatMap(section=>section.lessons.map(lesson=>({group,lesson}))));
    const results={};
    let next=0;
    await Promise.all(Array.from({length:3},async()=>{
      const context=await browser.newContext({viewport:{width:1100,height:900},deviceScaleFactor:1.5,colorScheme:"light"});
      const page=await context.newPage();
      try {
        while(next<jobs.length) {
          const {group,lesson}=jobs[next++];
          const surface=lesson.id.startsWith("physics.")?"physics":"math";
          await page.goto(`http://127.0.0.1:${port}/${surface}/${slugify(group.name)}/${slugify(lesson.title)}`);
          const title=await page.locator("#lessonTitle").textContent();
          if(title?.trim()!==lesson.title) throw new Error(`Unexpected route for ${lesson.id}: ${title}`);
          const intro=page.locator("#introCopy");
          await intro.waitFor({state:"visible"});
          const figures=intro.locator(".intro-figures");
          const record={};
          if(await figures.count() && await figures.isVisible()){
            const filename=lesson.id+"-figure.png";
            await figures.screenshot({path:path.join(output,filename),animations:"disabled"});
            const text=(await figures.innerText()).replace(/\s+/g," ").trim();
            record.figure={file:filename,description:"Static Carry overview illustration for "+lesson.title+". "+text.slice(0,600)};
          }
          const workspace=registry[lesson.id];
          const rows=workspace.overview?.workedRows?.length?workspace.overview.workedRows:overview.introWorkedExampleRows(workspace);
          if(rows?.some(row=>/\\[a-zA-Z]|\^|_/.test(row.math))){
            const formatted=intro.locator(".intro-section").filter({has:page.getByRole("heading",{name:"Worked example",exact:true})});
            const filename=lesson.id+"-example.png";
            await formatted.screenshot({path:path.join(output,filename),animations:"disabled"});
            record.example={file:filename,description:"Typeset view of Carry’s original worked example for "+lesson.title+". The same steps are given in accessible text on this card."};
          }
          results[lesson.id]=record;
        }
      } finally {await context.close();}
    }));
    await fs.writeFile(path.join(output,"figures.json"),JSON.stringify(results,null,2)+"\n",{flag:"wx"});
    console.log(`Captured ${Object.values(results).filter(r=>r.figure).length} overview illustrations and ${Object.values(results).filter(r=>r.example).length} typeset worked examples.`);
  } finally {
    await browser?.close();
    server.kill();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
