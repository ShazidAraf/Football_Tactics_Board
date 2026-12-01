/* Tests for the Tactics folder: importing a file or a folder, opening it like a
   lesson, keeping it after a reload, and deleting.
   Runs index.html in jsdom:  npm i jsdom  &&  node tests/tactics-import.test.js   */
const fs = require("fs");
const path = require("path");
const {JSDOM} = require("jsdom");

const HTML = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let fails = 0;
const ok = (name, cond, extra) => { console.log((cond ? "PASS  " : "FAIL  ") + name + (cond || extra === undefined ? "" : "  → " + extra)); if (!cond) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function boot(storage){
  const dom = new JSDOM(HTML, {
    runScripts:"dangerously", pretendToBeVisual:true, url:"https://example.test/",
    beforeParse(w){
      w.HTMLElement.prototype.scrollIntoView = function(){};
      w.matchMedia = w.matchMedia || (() => ({matches:false, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){}}));
      if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
      w.console.error = () => {};
    }
  });
  const w = dom.window;
  return {w, $: id => w.document.getElementById(id), ev: src => w.eval(src)};
}
function file(w, name, data, rel){
  const f = new w.File([typeof data === "string" ? data : JSON.stringify(data)], name, {type:"application/json"});
  if (rel) Object.defineProperty(f, "webkitRelativePath", {value:rel});
  return f;
}
function pick(w, input, files){
  Object.defineProperty(input, "files", {value:files, configurable:true});
  input.dispatchEvent(new w.Event("change"));
}

(async () => {
  /* 1. make three real board exports from built-in lessons, plus a plain drawn sequence */
  let B = boot();
  const exportOf = id => { B.ev(`loadLesson(${JSON.stringify(id)})`); return JSON.parse(JSON.stringify(B.ev("boardJSON()"))); };
  const exB1 = exportOf("b1"), exF1 = exportOf("f1"), exF2 = exportOf("f2");
  ok("FC 27 lessons are present", B.ev("LESSONS.filter(l => l.group === 'f').length") === 5);
  ok("lesson exports carry their lesson title", exF1.lesson && /Curved run/.test(exF1.lesson.title));
  const plain = JSON.parse(JSON.stringify(exB1));
  delete plain.lesson; plain.captions = {};                 // an older export: drawings only, no lesson or captions
  ok("button is called Tactics", /Tactics/.test(B.$("lessonBtn").textContent) && !/Lessons/.test(B.$("lessonBtn").textContent));

  /* 2. Import opens a menu: a file or a folder */
  B.$("importBtn").click();
  ok("Import opens the file-or-folder menu", B.$("impMenu").hidden === false);
  B.w.document.body.click();
  ok("clicking away closes it", B.$("impMenu").hidden === true);

  /* 3. a single file opens like a lesson and is saved under Tactics */
  pick(B.w, B.$("importFile"), [file(B.w, "pep-build-up.json", plain)]);
  await sleep(150);
  let L = B.ev("LESSON");
  ok("single file opens in the lesson bar", L && !B.$("lessonBar").hidden && B.$("lbTag").textContent === "TACTIC", B.$("lbTag").textContent);
  ok("title comes from the file name when the file has none", L && L.title === "Pep build up", L && L.title);
  ok("plays every drawn phase, plus the last picture", L && L.last === B.ev("userMaxPhase()") + 1, L && L.last);
  ok("step counter reads STEP 1 OF n", /^STEP 1 OF \d+$/.test(B.$("lbStep").textContent), B.$("lbStep").textContent);
  B.$("lbNext").click();
  ok("Next moves to step 2", B.ev("userPhase") === 2);
  ok("file is stored in this browser", JSON.parse(B.w.localStorage.getItem("ftb.tactics")).items.length === 1);

  /* 4. a folder: every board .json becomes a tactic, in natural order, other files skipped */
  const dir = "Pep Guardiola";
  pick(B.w, B.$("importDir"), [
    file(B.w, "10-counter.json", exF2, dir + "/10-counter.json"),
    file(B.w, "2-curved-run.json", exF1, dir + "/2-curved-run.json"),
    file(B.w, "notes.txt", "hello", dir + "/notes.txt"),
    file(B.w, "broken.json", "{not json", dir + "/broken.json"),
    file(B.w, ".DS_Store", "x", dir + "/.DS_Store"),
    file(B.w, "1-build-up.json", plain, dir + "/1-build-up.json"),
  ]);
  await sleep(200);
  const items = B.ev("TAC.items");
  const folder = items.find(it => it.kind === "folder");
  ok("folder lands under Tactics with its name", folder && folder.name === dir);
  ok("only the 3 board files are kept", folder && folder.files.length === 3, folder && folder.files.length);
  ok("files sorted 1, 2, 10", folder && folder.files.map(f => f.name).join() === "1-build-up.json,2-curved-run.json,10-counter.json",
     folder && folder.files.map(f => f.name).join());
  ok("toast reports the skipped files", /skipped 2 files/.test(B.$("toast").textContent), B.$("toast").textContent);
  L = B.ev("LESSON");
  ok("first file of the folder opens", L && L.id === folder.files[0].id && L.title === dir + " · 1 build up", L && L.title);

  /* 5. the Tactics sheet: Default first, then the folder and the single file */
  B.$("lessonBtn").click();
  const tops = [...B.$("lessonList").children];
  const names = tops.map(li => li.classList.contains("tac-folder") ? "folder:" + li.querySelector(".tac-name").textContent : "file:" + li.querySelector(".nm3").textContent);
  ok("sheet shows Default, the file and the folder, in import order", names.join("|") === "folder:Default|file:Pep build up|folder:" + dir, names.join("|"));
  ok("Default holds all 16 built-in lessons", B.$("lessonList").querySelectorAll('[data-folder="default"] .lesson-row').length === 16);
  const dirLi = B.$("lessonList").querySelector(`[data-folder="${folder.id}"]`);
  ok("new folder is open", dirLi.classList.contains("open"));
  dirLi.querySelectorAll("[data-load]")[1].click();
  L = B.ev("LESSON");
  ok("a lesson export keeps its title, captions and question", L.title === dir + " · " + exF1.lesson.title && L.ask === exF1.lesson.ask && /high line/.test(B.$("lbCap").value));
  ok("…and its step count", L.last === exF1.lesson.last, L.last + " vs " + exF1.lesson.last);
  ok("loading closes the sheet", B.$("lessonModal").hidden);

  /* 6. built-in lessons still load as before */
  B.ev('loadLesson("f3")');
  ok("built-in lesson still loads with the LESSON tag", B.$("lbTag").textContent === "LESSON" && B.ev("LESSON.id") === "f3");

  /* 7. a reload keeps everything */
  const saved = {"ftb.tactics": B.w.localStorage.getItem("ftb.tactics")};
  B.w.close();
  B = boot(saved);
  B.$("lessonBtn").click();
  ok("imports survive a reload", B.ev("TAC.items.length") === 2 && B.$("lessonList").querySelectorAll(".tac-folder").length === 2);

  /* 8. delete needs two clicks: a file inside a folder, a single file, a whole folder, a default lesson */
  const delOf = id => B.$("lessonList").querySelector(`[data-del="${id}"]`);
  const fold = B.ev("TAC.items").find(it => it.kind === "folder");
  const inner = fold.files[2].id;
  delOf(inner).click();
  ok("first click only asks", B.ev(`!!findTac(${JSON.stringify(inner)})`) && delOf(inner).textContent === "Delete?");
  delOf(inner).click();
  ok("second click deletes the file inside the folder", !B.ev(`findTac(${JSON.stringify(inner)})`) && B.ev("TAC.items.find(i => i.kind === 'folder').files.length") === 2);
  const single = B.ev("TAC.items.find(i => i.kind === 'file').id");
  delOf(single).click(); delOf(single).click();
  ok("single file deleted", !B.ev("TAC.items.some(i => i.kind === 'file')"));
  delOf("b1").click(); delOf("b1").click();
  ok("a default lesson can be removed", B.$("lessonList").querySelectorAll('[data-folder="default"] .lesson-row').length === 15 && !B.$("tacRestore").hidden);
  delOf("default").click(); delOf("default").click();
  ok("the whole Default folder can be removed", !B.$("lessonList").querySelector('[data-folder="default"]'));
  delOf(fold.id).click(); delOf(fold.id).click();
  ok("a whole imported folder can be removed", B.ev("TAC.items.length") === 0);
  ok("empty sheet says what to do", /Nothing here yet/.test(B.$("lessonList").textContent));
  ok("deletes are kept in this browser", JSON.parse(B.w.localStorage.getItem("ftb.tactics")).items.length === 0);
  B.$("tacRestore").click();
  ok("Restore Default brings all 16 back", B.$("lessonList").querySelectorAll('[data-folder="default"] .lesson-row').length === 16 && B.$("tacRestore").hidden);

  /* 9. not a board file */
  pick(B.w, B.$("importFile"), [file(B.w, "random.json", {hello:1})]);
  await sleep(100);
  ok("a non-board file is refused and not saved", /Couldn't read/.test(B.$("toast").textContent) && B.ev("TAC.items.length") === 0);

  /* 10. Export still works on an imported tactic */
  pick(B.w, B.$("importFile"), [file(B.w, "again.json", exF2)]);
  await sleep(100);
  const ex = B.ev("boardJSON()");
  ok("Export of an imported tactic keeps its lesson and drawings", ex.lesson && ex.lesson.title === exF2.lesson.title && ex.drawings.length === exF2.drawings.length);

  console.log(fails ? `\n${fails} FAILED` : "\nALL TESTS PASSED");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
