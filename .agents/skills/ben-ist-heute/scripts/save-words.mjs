// Save the word timings of an ElevenLabs speech generation.
// creative_get_flow_run_status returns media[0].words (text/start/end, incl.
// [tags]); write that array to a file and run, in the episode dir:
//   node <skill>/scripts/save-words.mjs words-raw.json
// -> scripts/words.json ([text, start, end] per spoken word, tags dropped)
//    and a sentence list to copy into CAPS in assets/timeline.js.
import fs from "node:fs";

const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const words = raw.filter((w) => !/^\[.*\]$/.test(w.text)).map((w) => [w.text, w.start, w.end]);
fs.mkdirSync("scripts", { recursive: true });
fs.writeFileSync("scripts/words.json", JSON.stringify(words) + "\n");
let cur = [];
const out = [];
for (const w of words) {
  cur.push(w);
  if (/[.!?]$/.test(w[0])) {
    out.push(
      `    [${cur[0][1]}, ${cur.at(-1)[2]}, ${JSON.stringify(cur.map((x) => x[0]).join(" "))}],`,
    );
    cur = [];
  }
}
if (cur.length)
  out.push(
    `    [${cur[0][1]}, ${cur.at(-1)[2]}, ${JSON.stringify(cur.map((x) => x[0]).join(" "))}],`,
  );
console.log(`${words.length} words, last ends at ${words.at(-1)[2]} s (orig). Sentences for CAPS:`);
console.log(out.join("\n"));
