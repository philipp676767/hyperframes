const { chromium } = require("playwright");
(async () => {
  const [, , page_, out, ...times] = process.argv;
  const b = await chromium.launch({ args: ["--disable-dev-shm-usage"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("file://" + page_, { waitUntil: "domcontentloaded" });
  for (const t of times) {
    const r = await Promise.race([
      (async () => {
        await p.evaluate((t) => {
          window.__timelines.main.seek(+t, false);
          return document.body.offsetHeight;
        }, t);
        await p.screenshot({ path: `${out}/f_${String(t).padStart(6, "0")}.png` });
        return "ok";
      })(),
      new Promise((r) => setTimeout(() => r("HANG"), 12000)),
    ]);
    console.log(t, r);
    if (r === "HANG") break;
  }
  process.exit(0);
})();
