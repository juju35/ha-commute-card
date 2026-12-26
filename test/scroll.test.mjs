// The page does not move when a card is drawn again (skipped without Chromium or a build): scrolled to its end, it stays
// there, although <ha-card> renders its slot after the card's own layout reads, and the focused button keeps the focus.
// Without the browser's scroll anchoring, which hides the jump in Chromium.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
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
        const control = [...el.shadowRoot.querySelectorAll('button, [tabindex="0"]')].find((c) => c.getClientRects().length);
        control?.focus({ preventScroll: true });
        const state = () => [window.scrollY, el.offsetHeight, el.shadowRoot.activeElement?.outerHTML];
        const before = state();
        el._draw();
        const redrawn = !drawn.isConnected;
        await frames(4);
        return { redrawn, before, after: state() };
      },
    );
    assert.ok(out.redrawn && out.before[0] > 0, `${tag}: drawn again, on a scrolled page`);
    assert.deepEqual(out.after, out.before, tag);
    await page.close();
  }
});
