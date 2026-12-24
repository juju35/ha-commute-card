export const MORE_STYLES = `
  .icon { width: var(--mdc-icon-size, 24px); height: var(--mdc-icon-size, 24px); fill: currentColor; flex: none; display: block; }
  .mi { --mdc-icon-size: 20px; } .sm { --mdc-icon-size: 15px; }
  .hour { font-size: 18px; font-weight: 500; line-height: 22px; white-space: nowrap; }
  .dial { flex: none; position: relative; width: 100px; height: 100px; } .dial > svg { width: 100%; height: 100%; }
  .dial .col { position: absolute; inset: 0; align-items: center; justify-content: center; font-size: 14px; line-height: 18px; white-space: nowrap; --mdc-icon-size: 32px; }
  .line { display: block; width: 100%; }
  .wet { fill: #1e88e5; fill-opacity: .15; }
  .segs { display: flex; gap: 3px; flex: 0 1 147px; min-width: 0; } .segs i { flex: 1 1 0; min-width: 0; height: 6px; border-radius: 3px; background: var(--trk); } .segs i.on { background: var(--c); }
  .key { width: 12px; height: 12px; border-radius: 3px; } .key.foot { background: #6b7278; } .key.wet { background: rgba(30,136,229,.35); } .key.late { background: #a3241b; } .key.goal { width: 0; border-left: 2.4px dashed #2e8b3d; border-radius: 0; }
  .scene .r { display: none; } .f-rain .scene .r { display: inline; }
  .drop { animation: drop 1s linear infinite; } @keyframes drop { from { transform: translateY(-2px); opacity: 1; } to { transform: translateY(6px); opacity: 0; } }
  /* Too narrow for the texts of the timeline: the list says the same. */
  @container (max-width: 340px) { .time { display: none; } }
  @container (max-width: 380px) { .dial { width: 76px; height: 76px; } .dial .col { font-size: 11px; line-height: 14px; --mdc-icon-size: 24px; } }
  @container (max-width: 250px) { .dial { display: none; } }
`;

// ── Styles ───────────────────────────────────────────────────────────────────
export const STYLES = `
  :host { display: block; min-width: 0; }
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
  ha-card { overflow: hidden; container-type: inline-size; position: relative; --tl: var(--secondary-background-color, #f1f1f1); --tx: var(--primary-text-color, #212121); --mu: var(--secondary-text-color, #5c6166); --dv: var(--divider-color, rgba(127,127,127,.25)); --trk: color-mix(in srgb, var(--tx) 18%, transparent); color: var(--tx); }
  .lt { --okt: #1f6b2c; --wat: #805000; --alt: #a3241b; --int: #0b5c93; } .dk { --okt: #8fd79a; --wat: #ffcb6b; --alt: #ff9c92; --int: #8cc8f5; }
  .ok { --c: #43a047; --ct: var(--okt); } .wa { --c: #f59b00; --ct: var(--wat); } .al { --c: #db4437; --ct: var(--alt); } .in { --c: #1e88e5; --ct: var(--int); } .na { --c: #8d9399; --ct: var(--mu); }
  button { font: inherit; color: inherit; }
  .bod { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; align-items: center; gap: 8px; min-width: 0; } .wrap { flex-wrap: wrap; } .sb { justify-content: space-between; } .end { justify-content: flex-end; }
  .col { display: flex; flex-direction: column; min-width: 0; } .gr { flex: 1 1 auto; }
  .g2, .g3 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .g3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tl { background: var(--tl); border-radius: 10px; padding: 10px; min-width: 0; box-sizing: border-box; }
  button.tl { all: unset; box-sizing: border-box; background: var(--tl); border-radius: 10px; padding: 10px; min-width: 0; cursor: pointer; }
  button.tl.row { display: flex; align-items: center; gap: 10px; width: 100%; }
  button.tl:hover { background: color-mix(in srgb, var(--c, #1e88e5) 10%, var(--tl)); }
  .tlo, button.tlo { box-shadow: inset 0 0 0 1.5px var(--c); background: color-mix(in srgb, var(--c) 9%, var(--tl)); }
  .ci { position: relative; flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 17%, transparent); color: var(--ct); --mdc-icon-size: 22px; }
  .ci > b { position: absolute; right: -1px; bottom: -1px; width: 10px; height: 10px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px var(--tl); }
  .nm { font-size: 14px; font-weight: 500; line-height: 18px; overflow-wrap: anywhere; } .sm { font-size: 12px; line-height: 16px; color: var(--mu); overflow-wrap: anywhere; }
  .bg { font-size: 22px; font-weight: 700; line-height: 26px; } .xl { font-size: 38px; font-weight: 700; line-height: 42px; }
  .ctx { color: var(--ct); } .sec { font-size: 12px; font-weight: 500; color: var(--mu); padding: 4px 2px 0; }
  .hint { border-radius: 10px; padding: 10px 12px; background: var(--tl); font-size: 13px; color: var(--mu); }
  .pl { flex: none; display: inline-flex; align-items: center; gap: 5px; box-sizing: border-box; max-width: 100%; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--ct); }
  .pl > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; } .pl i, .dt { flex: none; display: block; width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
  .bt { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid color-mix(in srgb, var(--c) 60%, var(--dv)); background: none; color: var(--ct); border-radius: 18px; padding: 7px 13px; font-size: 13px; font-weight: 500; line-height: 16px; cursor: pointer; text-decoration: none; --mdc-icon-size: 16px; }
  .bt:hover { background: color-mix(in srgb, var(--c) 10%, transparent); }
  .lk { all: unset; display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 14px; font-weight: 500; --mdc-icon-size: 22px; }
  :is(button, a, input, select):focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 1px; }
  .chev { flex: none; color: var(--mu); --mdc-icon-size: 20px; }
  svg text { font-family: inherit; }
  .mi { padding: 10px 12px; display: flex; align-items: center; gap: 10px; min-width: 0; } .mi:empty { display: none; }
  /* Illustrated header: 90 px, a 10 px strip of ground at the bottom. */
  .banner { position: relative; height: 90px; overflow: hidden; background: linear-gradient(#ffe3bf, #fdf1dd); --bt: #10273b; --bs: #33495c; --ic: color-mix(in srgb, var(--c) 80%, #10273b); --sw: 240px; --sc: 1; }
  .banner.night { background: linear-gradient(#141d38, #3a3556); --bt: #fff; --bs: #d5dde6; --ic: color-mix(in srgb, var(--c) 60%, #fff); }
  .scene { position: absolute; right: 0; bottom: 10px; width: 520px; height: 80px; overflow: visible; transform: scale(var(--sc)); transform-origin: 100% 100%; }
  .gnd { position: absolute; right: 0; bottom: 0; width: 520px; height: 10px; overflow: visible; }
  .night :is(.scene, .gnd) { filter: brightness(.62) saturate(.9); }
  .banner .n { display: none; } .night .n { display: inline; } .night .d { display: none; }
  .head { position: relative; z-index: 1; height: 80px; box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 0 var(--sw) 0 12px; }
  .badge { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--ic); background: rgba(255,255,255,.72); box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); --mdc-icon-size: 24px; }
  .night .badge { background: rgba(10,18,32,.5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
  .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .title { flex: 0 1 auto; min-width: 0; font-size: 16px; font-weight: 500; line-height: 20px; color: var(--bt); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .subt { font-size: 12px; line-height: 16px; color: var(--bs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bpill { flex: none; display: inline-flex; align-items: center; gap: 4px; box-sizing: border-box; overflow: hidden; white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px; background: rgba(255,255,255,.8); color: #10273b; }
  .night .bpill { background: rgba(8,18,38,.6); color: #fff; }
  .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [data-wrap] .trow { display: contents; }
  [data-wrap] .bpill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
  [data-dot] .bpill { padding: 0; background: none; }
  [data-dot] .bpt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .zoom { all: unset; position: absolute; z-index: 2; top: 6px; right: 6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: #33506b; background: rgba(255,255,255,.78); --mdc-icon-size: 16px; }
  .night .zoom { color: #fff; background: rgba(8,18,38,.6); }
  @container (max-width: 500px) { .banner { --sw: 192px; --sc: .8; } }
  @container (max-width: 400px) { .banner { --sw: 150px; --sc: .62; } .xl { font-size: 30px; line-height: 34px; } }
  @container (max-width: 330px) { .banner { --sw: 104px; --sc: .43; } .g3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (max-width: 250px) { .banner { --sw: 8px; } .banner > .scene { display: none; } .g2, .g3 { grid-template-columns: minmax(0, 1fr); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
${MORE_STYLES}`;
