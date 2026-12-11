// Scoped styles for the redesigned invoice page (coin & network picker).
// Ported 1:1 from the approved demo. Same design tokens as the payment page's
// `.zpay`, but the root class and every inner class are renamed (.zinv / .zi-*)
// so the two style blocks can never collide. The demo's container queries are
// converted to viewport media queries for the real full-page render; the global
// MUI theme (@new-arzsepaar/theme-ui) is untouched.
export const INVOICE_CSS = `
.zinv{
  --bg:#F1F5F1; --card:#FFFFFF; --tint:#F7FAF7; --line:#E1E8E1; --ink:#132119; --mut:#65786C;
  --accent:#09BA69; --accent-deep:#078A4F; --accent-soft:#E3F6EC;
  --amber:#B45309; --amber-bg:#FBF3DF; --red:#DC2649; --red-bg:#FDEEF1;
  --mono:ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace;
  background:var(--bg); color:var(--ink);
  font-family:'Montserrat',-apple-system,'Segoe UI',Roboto,sans-serif;
  font-size:14px; line-height:1.55; -webkit-font-smoothing:antialiased;
  min-height:100vh; padding:clamp(16px,3vw,32px) clamp(12px,3.5vw,28px) 40px;
}
.zinv[data-theme='dark']{
  --bg:#0B130F; --card:#131E17; --tint:#16231B; --line:#243428; --ink:#EAF3EC; --mut:#8FA495;
  --accent:#12D37E; --accent-deep:#0FB86C; --accent-soft:#173626;
  --amber:#EDAA45; --amber-bg:#2A2214; --red:#F26389; --red-bg:#301820;
}
.zinv *{box-sizing:border-box}
.zinv a{text-decoration:none;color:inherit}
.zi-wrap{max-width:880px;margin:0 auto}

.zi-top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:2px 2px 14px}
.zi-shop{display:flex;align-items:center;gap:11px;min-width:0}
.zi-shopname{font-weight:800;font-size:22px;line-height:1.15;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis}
.zi-mark{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:var(--mut);flex:0 0 auto;text-decoration:none}
.zi-mark:hover{color:var(--ink)}
.zi-mark:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.zi-mark svg{width:18px;height:18px;display:block;color:var(--accent)}
.zi-top-right{display:flex;align-items:center;gap:12px;flex:0 0 auto}
.zi-langwrap{position:relative}
.zi-lang{display:flex;align-items:center;gap:5px;font:inherit;font-size:12px;font-weight:700;color:var(--mut);background:var(--card);border:1px solid var(--line);border-radius:99px;padding:5px 9px 5px 8px;cursor:pointer;line-height:1}
.zi-lang:hover{color:var(--ink);border-color:var(--accent)}
.zi-lang:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zi-lang svg{width:14px;height:14px;flex:0 0 auto}
.zi-lang .zi-chev{width:12px;height:12px;transition:transform .2s}
.zi-lang[aria-expanded='true'] .zi-chev{transform:rotate(180deg)}
.zi-langmenu{position:absolute;top:calc(100% + 6px);right:0;background:var(--card);border:1px solid var(--line);border-radius:11px;box-shadow:0 16px 40px -16px rgba(0,0,0,.45);padding:5px;width:max-content;max-width:calc(100vw - 24px);z-index:12;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}
.zi-langmenu button{display:flex;width:100%;min-width:0;align-items:center;justify-content:space-between;gap:10px;background:transparent;border:0;font:inherit;font-size:13.5px;color:var(--ink);padding:9px 11px;border-radius:8px;cursor:pointer;text-align:left;white-space:nowrap}
.zi-langmenu button span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.zi-langmenu button:hover{background:var(--tint)}
.zi-langmenu button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.zi-langmenu button.on{color:var(--accent-deep);font-weight:700;background:var(--accent-soft)}
.zinv[data-theme='dark'] .zi-langmenu button.on{color:var(--accent)}
.zi-langmenu button .lc{font-size:10px;color:var(--mut);font-weight:700;letter-spacing:.05em}

.zi-card{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}
.zi-inner{padding:clamp(18px,3.2vw,28px)}

/* order summary strip */
.zi-order{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid var(--line)}
.zi-lbl{font-size:10.5px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--mut);margin:0 0 8px}
.zi-total{font-family:var(--mono);font-variant-numeric:tabular-nums;font-size:clamp(26px,4vw,34px);font-weight:600;line-height:1;letter-spacing:-.01em}
.zi-total small{font-size:.5em;font-weight:600;color:var(--mut);margin-left:4px}
.zi-order-meta{text-align:right;font-size:12.5px;color:var(--mut);line-height:1.6}
.zi-order-meta b{color:var(--ink);font-weight:600}

/* steps header */
.zi-pick-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:18px 0 12px;flex-wrap:wrap}
.zi-step-title{font-size:15px;font-weight:800;letter-spacing:-.005em;display:flex;align-items:center;gap:9px}
.zi-stepnum{width:22px;height:22px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800;flex:0 0 auto}
.zinv[data-theme='dark'] .zi-stepnum{color:#06130C}
.zi-back{appearance:none;border:0;background:transparent;color:var(--mut);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:4px 6px;border-radius:7px}
.zi-back:hover{color:var(--ink);background:var(--tint)}
.zi-back:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zi-back svg{width:13px;height:13px}

/* filters + search */
.zi-filters{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap;align-items:center}
.zi-chipbtn{appearance:none;font:inherit;font-size:12px;font-weight:700;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:99px;padding:7px 14px;cursor:pointer}
.zi-chipbtn:hover{color:var(--ink);border-color:var(--accent)}
.zi-chipbtn:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.zi-chipbtn.on{background:var(--accent-soft);color:var(--accent-deep);border-color:var(--accent)}
.zinv[data-theme='dark'] .zi-chipbtn.on{color:var(--accent)}
.zi-search{flex:1;min-width:170px;position:relative}
.zi-search svg{position:absolute;left:11px;top:50%;transform:translateY(-50%);width:14px;height:14px;color:var(--mut);pointer-events:none}
.zi-search input{width:100%;font:inherit;font-size:13px;color:var(--ink);background:var(--tint);border:1px solid var(--line);border-radius:99px;padding:9px 13px 9px 32px}
.zi-search input::placeholder{color:var(--mut);opacity:.7}
.zi-search input:focus{outline:2px solid var(--accent);outline-offset:-1px}

/* coin grid */
.zi-coins{display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:10px}
.zi-coin{appearance:none;font:inherit;text-align:left;display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;cursor:pointer;min-height:60px;transition:border-color .15s,transform .12s;min-width:0}
.zi-coin-txt{min-width:0;overflow:hidden}
/* Buttons do NOT inherit text color (UA default is ButtonText = black regardless
   of theme); indistinguishable from --ink in light mode, invisible in dark mode. */
.zinv button{color:inherit}
.zi-coin-name,.zi-coin-sub{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zi-coin:hover{border-color:var(--accent)}
.zi-coin:active{transform:scale(.98)}
.zi-coin:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zi-coin img{width:34px;height:34px;border-radius:50%;flex:0 0 auto}
.zi-coinbadge{width:34px;height:34px;flex:0 0 auto;border-radius:50%;background:var(--accent-soft);color:var(--accent-deep);display:grid;place-items:center;font-weight:800;font-size:11px;letter-spacing:-.02em;text-transform:uppercase}
.zinv[data-theme='dark'] .zi-coinbadge{color:var(--accent)}
.zi-coin-name{font-weight:700;font-size:13.5px;line-height:1.2}
.zi-coin-sub{font-size:11px;color:var(--mut);margin-top:2px}
.zi-coin .zi-nets-badge{margin-left:auto;font-size:10px;font-weight:700;color:var(--mut);background:var(--tint);border:1px solid var(--line);border-radius:99px;padding:3px 7px;white-space:nowrap;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;max-width:46%}

/* network list */
.zi-nets{display:flex;flex-direction:column;gap:9px}
.zi-net-opt{appearance:none;font:inherit;text-align:left;display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 14px;cursor:pointer;transition:border-color .15s}
.zi-net-opt:hover{border-color:var(--accent)}
.zi-net-opt:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zi-net-opt.on{border-color:var(--accent);background:var(--accent-soft)}
.zi-net-radio{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);flex:0 0 auto;display:grid;place-items:center}
.zi-net-ico{width:30px;height:30px;border-radius:50%;flex:0 0 auto}
.zi-net-opt.on .zi-net-radio{border-color:var(--accent)}
.zi-net-opt.on .zi-net-radio::after{content:'';width:9px;height:9px;border-radius:50%;background:var(--accent)}
.zi-net-txt{min-width:0}
.zi-net-name{display:block;font-weight:700;font-size:13.5px}
.zi-net-sub{display:block;font-size:11.5px;color:var(--mut);margin-top:2px}
.zi-net-speed{margin-left:auto;font-size:11px;font-weight:600;color:var(--accent-deep);background:var(--accent-soft);border-radius:99px;padding:4px 10px;white-space:nowrap}
.zinv[data-theme='dark'] .zi-net-speed{color:var(--accent)}

/* CTA */
.zi-ctabar{margin-top:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.zi-cta{appearance:none;font:inherit;font-weight:800;font-size:14.5px;border:0;border-radius:11px;padding:14px 26px;cursor:pointer;background:var(--accent);color:#fff;display:inline-flex;align-items:center;gap:9px;min-height:48px;transition:background .15s;flex:1;justify-content:center}
.zinv[data-theme='dark'] .zi-cta{color:#06130C}
.zi-cta:hover{background:var(--accent-deep)}
.zi-cta:disabled{opacity:.55;cursor:default}
.zi-cta:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zi-cta svg{width:16px;height:16px}
.zi-cta .spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;animation:zispin 0.9s linear infinite}
.zinv[data-theme='dark'] .zi-cta .spin{border-color:rgba(6,19,12,.35);border-top-color:#06130C}
@keyframes zispin{to{transform:rotate(360deg)}}
.zi-cta-hint{font-size:11.5px;color:var(--mut);flex-basis:100%;text-align:center}

/* skeleton / empty */
.zi-skel{border-radius:12px;background:linear-gradient(90deg,var(--tint) 25%,var(--line) 50%,var(--tint) 75%);background-size:200% 100%;animation:zishimmer 1.3s infinite;min-height:60px}
@keyframes zishimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes zifade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.zi-empty{text-align:center;padding:26px 10px;color:var(--mut);font-size:13px}
.zi-empty b{color:var(--ink)}
.zi-empty button{appearance:none;font:inherit;font-size:12.5px;font-weight:700;color:var(--accent-deep);background:var(--accent-soft);border:0;border-radius:99px;padding:8px 16px;margin-top:10px;cursor:pointer}
.zi-empty button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.zinv[data-theme='dark'] .zi-empty button{color:var(--accent)}

.zi-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 4px 0;flex-wrap:wrap}
.zi-foot-brand{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--mut);text-decoration:none}
.zi-foot-brand svg{width:15px;height:15px;opacity:.9;color:var(--accent)}
.zi-foot-brand b{color:var(--ink);font-weight:700}
.zi-foot-brand:hover b{text-decoration:underline}
.zi-foot-brand:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.zi-foot nav{display:flex;gap:16px}
.zi-foot nav a{color:var(--mut);font-size:11.5px;font-weight:500;text-decoration:none}
.zi-foot nav a:hover{color:var(--ink)}

@media (max-width:719px){
  .zi-coins{grid-template-columns:1fr;gap:8px}
  .zi-coin{min-height:56px}
  .zi-order{flex-direction:column;align-items:flex-start}
  .zi-order-meta{text-align:left}
  .zi-ctabar{position:sticky;bottom:8px;background:var(--card);padding:10px;border:1px solid var(--line);border-radius:14px;box-shadow:0 -8px 30px -18px rgba(0,0,0,.4)}
  .zi-top{flex-wrap:wrap}
  .zi-top-right{margin-left:auto}
  .zi-shopname{font-size:20px}
}
/* phones: the lang button is not flush right (the brand mark follows it), so a
   button-anchored 2-column menu (~364px) would run off the left edge below ~510px.
   Here it is anchored to the header (.zi-top, position:relative) instead and spans
   its full width, 6px below the last header row. */
@media (max-width:560px){
  .zi-langwrap{position:static}
  .zi-langmenu{top:calc(100% - 8px);left:0;right:0;width:auto;max-width:none}
  .zi-langmenu button{font-size:13px;padding:9px 8px;gap:6px}
}
/* narrow phones (360px class): drop the redundant code badge so full names fit */
@media (max-width:374px){
  .zi-langmenu button .lc{display:none}
}
@media (prefers-reduced-motion:reduce){
  .zinv *,.zinv *::before,.zinv *::after{animation:none!important;transition:none!important}
}
`;
