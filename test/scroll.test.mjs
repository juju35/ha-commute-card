// The page does not move when a card is drawn again (skipped without Chromium or a build): scrolled to its end, it stays
// there, although <ha-card> renders its slot after the card's own layout reads, and the focused button keeps the focus.
// Without the browser's scroll anchoring, which hides the jump in Chromium.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { after, test } from "node:test";

let harness;
let list;
try {
  harness = await import("../scripts/screenshots/harness.mjs");
  list = await import("../scripts/screenshots/list.mjs");
} catch {}
const built = existsSync(new URL("../dist/commute-card.js", import.meta.url));
const browser = built ? await harness?.launch({ anyChromium: true }).catch(() => null) : null;
after(() => browser?.close());

test("a redraw keeps the scroll position and the focus", { skip: !browser && (built ? "no Chromium" : "not built") }, async () => {
  for (const tag of ["commute-card", "commute-mini-card"]) {
    const page = await harness.openPage(browser, { theme: "light", width: 460 });
    await page.setViewportSize({ width: 500, height: 400 });
    await harness.mountCard(page, { tag, config: list.SHOTS.find((s) => s.tag === tag).config });
    const out = await page.evaluate(
      async () => {
        const frames = async (n) => {
          while (n--) await new Promise(requestAnimationFrame);
        };
        document.scrollingElement.style.overflowAnchor = "none";
        const el = document.querySelector("#root > *");
        el.insertAdjacentHTML("beforebegin", '<div style="height: 900px"></div>');
        await frames(4);
        window.scrollTo(0, 1e6);
        await frames(2);
        const drawn = el.shadowRoot.querySelector("ha-card").firstElementChild;
        // Drawn again in place: the same node, without the mark that no markup has.
        drawn.setAttribute("data-was", "");
        const control = [...el.shadowRoot.querySelectorAll('button, [tabindex="0"]')].find((c) => c.getClientRects().length);
        control?.focus({ preventScroll: true });
        const state = () => [window.scrollY, el.offsetHeight, el.shadowRoot.activeElement?.outerHTML];
        const before = state();
        el._draw();
        const redrawn = drawn.isConnected && !drawn.hasAttribute("data-was");
        await frames(4);
        return { redrawn, before, after: state() };
      },
    );
    assert.ok(out.redrawn && out.before[0] > 0, `${tag}: drawn again, on a scrolled page`);
    assert.deepEqual(out.after, out.before, tag);
    await page.close();
  }
});

test("a drawing in place keeps the nodes and the focus, and binds each listener once", { skip: !browser && (built ? "no Chromium" : "not built") }, async () => {
  const source = readFileSync(new URL("../src/in-place-redraw.js", import.meta.url), "utf8");
  const code = source.match(/\/\/ ── In-place redraw ──[\s\S]*?rcMorphChildren\(el, next\.content\);\n\};/)[0].replace(/^export /gm, "");
  const page = await browser.newPage();
  await page.addScriptTag({ content: `${code}\nwindow.rc = { rcMorph, rcOn };` });
  const out = await page.evaluate(() => {
    const { rcMorph, rcOn } = window.rc;
    const card = document.body;
    let taps = 0;
    const draw = (rows) => {
      rcMorph(card, rows.map(([id, text]) => `<button data-id="${id}">${text}</button>`).join(""));
      for (const el of card.querySelectorAll("button:not([data-rc-own])")) rcOn(el, "click", () => (taps += 1));
    };
    draw([["a", 1], ["b", 2]]);
    const b = card.querySelector('[data-id="b"]');
    b.focus();
    const own = document.createElement("button");
    own.setAttribute("data-rc-own", "");
    card.append(own);
    draw([["a", 1], ["b", 3]]);
    draw([["c", 0], ["a", 1], ["b", 4]]);
    const focused = document.activeElement === b;
    b.click();
    return { taps, focused, kept: b.isConnected, own: own.isConnected, text: [...card.children].map((el) => el.textContent).join() };
  });
  assert.deepEqual(out, { taps: 1, focused: true, kept: true, own: true, text: "0,1,4," });
  await page.close();
});
