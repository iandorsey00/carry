"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { loadCurriculum } = require("../load-curriculum");
const { exportCourses, convertProblem } = require("../export-education-courses");

test("the shared curriculum includes every real workspace and all long-operation problems", () => {
  const { groups, registry } = loadCurriculum();
  const lessons = groups.flatMap(g => g.sections.flatMap(s => s.lessons));
  assert.equal(groups.length, 25);
  assert.equal(lessons.length, 151);
  assert.equal(lessons.reduce((n,l) => n + registry[l.id].problems.length,0), 1249);
  assert.equal(lessons.filter(l => ["addition","subtraction","multiplication","division"].includes(registry[l.id].type)).length,5);
});

test("portable responses preserve choice labels and avoid false equivalence claims", () => {
  const item = convertProblem({type:"concept"},{prompt:"Derivative?",answer:"2x",answers:["2*x"],hint:"Power rule"});
  assert.equal(item.parts[0].kind,"self-assessment");
  assert.match(item.parts[0].referenceAnswer,/2\*x/);
  const choice = convertProblem({type:"concept"},{prompt:"Which?",answer:"pi",choices:[{value:"π",label:"π"},"2"],hint:"Recall π."});
  assert.equal(choice.parts[0].kind,"single-choice");
  assert.deepEqual(choice.parts[0].correct,["option-1"]);
  const inequality = convertProblem({type:"inequality"},{a:-2,b:0,c:8,relation:">="});
  assert.equal(inequality.parts[0].referenceAnswer,"x ≤ -4");
  const division = convertProblem({type:"division",allowsRemainder:true},{top:865,bottom:4});
  assert.deepEqual(division.parts.map(part=>part.accepted),[["216"],["1"]]);
  const matrix = convertProblem({type:"matrix-operation"},{prompt:"Multiply",operation:"multiply",left:[[1,2],[3,4]],right:[[5,6],[7,8]]});
  assert.equal(matrix.parts[0].referenceAnswer,"[[19, 22], [43, 50]]");
});

test("all source lessons, worked examples, questions and transfer problems reach packages", () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(),"carry-courses-"));
  const dest = path.join(parent,"courses");
  try {
    const manifest = exportCourses(dest);
    const { registry } = loadCurriculum();
    assert.deepEqual(manifest.totals,{courses:25,lessons:151,problems:1249,newProblems:25,cards:1602});
    for (const entry of manifest.courses) {
      const directory=path.join(dest,entry.slug);
      const course=JSON.parse(fs.readFileSync(path.join(directory,"course.json")));
      const bank=JSON.parse(fs.readFileSync(path.join(directory,"questions.json")));
      assert.equal(course.format,"education-course/0.2");
      assert.equal(bank.items.length,entry.problems+1);
      assert.equal(course.lessons.length,entry.lessons.length+2);
      for (const source of entry.lessons) {
        const lesson=course.lessons.find(l=>l.id===source.id);
        assert.ok(lesson);
        assert.ok(lesson.cards.some(card=>card.id===source.id+".example"));
        const practice=bank.items.filter(item=>item.id.startsWith(source.id+".problem-"));
        assert.equal(practice.length,registry[source.id].problems.length);
        assert.equal(lesson.cards.filter(card=>card.blocks.some(block=>block.type==="questions")).length,practice.length);
        assert.ok(practice.every(item=>item.explanationCard===source.id+".example"));
        const example=fs.readFileSync(path.join(directory,"reading",source.id+"-example.md"),"utf8");
        assert.match(example,/Worked example from Carry/);
        assert.match(example,/Study a practice example/);
      }
    }
    assert.throws(()=>exportCourses(dest),{code:"EEXIST"});
  } finally {
    fs.rmSync(parent,{recursive:true,force:true});
  }
});
