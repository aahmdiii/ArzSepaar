// Scoped styles for the redesigned checkout payment page.
// Ported 1:1 from the approved demo (`.zpay` block). Every rule is scoped under
// the `.zpay` root so nothing leaks into the rest of the app; the global MUI
// theme (@new-arzsepaar/theme-ui) is untouched. Container queries from the demo
// preview are converted to viewport media queries for the real full-page render.
export const PAYMENT_CSS = `
.zpay{
  --bg:#F1F5F1; --card:#FFFFFF; --tint:#F7FAF7; --line:#E1E8E1; --ink:#132119; --mut:#65786C;
  --accent:#09BA69; --accent-deep:#078A4F; --accent-soft:#E3F6EC;
  --amber:#B45309; --amber-bg:#FBF3DF; --red:#DC2649; --red-bg:#FDEEF1; --wait:#E8890C;
  --mono:ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace;
  background:var(--bg); color:var(--ink);
  font-family:'Montserrat',-apple-system,'Segoe UI',Roboto,sans-serif;
  font-size:14px; line-height:1.55; -webkit-font-smoothing:antialiased;
  min-height:100vh; padding:clamp(16px,3vw,32px) clamp(12px,3.5vw,28px) 40px;
}
.zpay[data-theme='dark']{
  --bg:#0B130F; --card:#131E17; --tint:#16231B; --line:#243428; --ink:#EAF3EC; --mut:#8FA495;
  --accent:#12D37E; --accent-deep:#0FB86C; --accent-soft:#173626;
  --amber:#EDAA45; --amber-bg:#2A2214; --red:#F26389; --red-bg:#301820;
}
.zpay *{box-sizing:border-box}
.zpay a{text-decoration:none;color:inherit}
.zp-wrap{max-width:1040px;margin:0 auto}

.zp-top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:2px 2px 14px}
.zp-shop{display:flex;align-items:center;gap:11px;min-width:0}
.zp-shopname{font-weight:800;font-size:22px;line-height:1.15;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis}
.zp-shopsub{font-size:12px;color:var(--mut);margin-top:1px}
.zp-mark{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:var(--mut);flex:0 0 auto;text-decoration:none}
.zp-mark:hover{color:var(--ink)}
.zp-mark:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.zp-mark svg{width:18px;height:18px;display:block;color:var(--accent)}
.zp-top-right{display:flex;align-items:center;gap:12px;flex:0 0 auto}
.zp-langwrap{position:relative}
.zp-lang{display:flex;align-items:center;gap:5px;font:inherit;font-size:12px;font-weight:700;color:var(--mut);background:var(--card);border:1px solid var(--line);border-radius:99px;padding:5px 9px 5px 8px;cursor:pointer;line-height:1}
.zp-lang:hover{color:var(--ink);border-color:var(--accent)}
.zp-lang:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zp-lang svg{width:14px;height:14px;flex:0 0 auto}
.zp-lang .zp-chev{width:12px;height:12px;transition:transform .2s}
.zp-lang[aria-expanded='true'] .zp-chev{transform:rotate(180deg)}
.zp-langmenu{position:absolute;top:calc(100% + 6px);right:0;background:var(--card);border:1px solid var(--line);border-radius:11px;box-shadow:0 16px 40px -16px rgba(0,0,0,.45);padding:5px;width:max-content;max-width:calc(100vw - 24px);z-index:12;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}
.zp-langmenu button{display:flex;width:100%;min-width:0;align-items:center;justify-content:space-between;gap:10px;background:transparent;border:0;font:inherit;font-size:13.5px;color:var(--ink);padding:9px 11px;border-radius:8px;cursor:pointer;text-align:left;white-space:nowrap}
.zp-langmenu button span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.zp-langmenu button:hover{background:var(--tint)}
.zp-langmenu button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.zp-langmenu button.on{color:var(--accent-deep);font-weight:700;background:var(--accent-soft)}
.zpay[data-theme='dark'] .zp-langmenu button.on{color:var(--accent)}
.zp-langmenu button .lc{font-size:10px;color:var(--mut);font-weight:700;letter-spacing:.05em}

.zp-card{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;position:relative}
.zp-timebar{height:4px;background:var(--line);position:relative}
.zp-timebar i{position:absolute;inset:0 auto 0 0;background:var(--accent);width:72%;transition:width 1s linear,background .4s}
.zp-timebar.low i{background:var(--amber)}
.zp-timebar.crit i{background:var(--red)}
.zp-grid{display:grid;grid-template-columns:1.35fr 1fr}
.zp-action{padding:clamp(18px,3.2vw,30px)}
.zp-info{background:var(--tint);border-left:1px solid var(--line);padding:clamp(18px,3.2vw,26px);display:flex;flex-direction:column;gap:20px}

.zp-lbl{font-size:10.5px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--mut);margin:0 0 8px}
.zp-amt-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.zp-coinbadge{width:34px;height:34px;flex:0 0 auto;border-radius:50%;background:var(--accent-soft);color:var(--accent-deep);display:grid;place-items:center;font-weight:800;font-size:12px;letter-spacing:-.02em;text-transform:uppercase}
.zpay[data-theme='dark'] .zp-coinbadge{color:var(--accent)}
.zp-coinicon{width:34px;height:34px;flex:0 0 auto;border-radius:50%;display:block}
.zp-amt{font-family:var(--mono);font-variant-numeric:tabular-nums;font-size:clamp(26px,4vw,34px);font-weight:600;letter-spacing:-.01em;line-height:1}
.zp-amt small{font-size:.55em;font-weight:600;color:var(--mut);margin-left:6px}
.zp-usd{font-size:13px;color:var(--mut);font-family:var(--mono)}
.zp-net{display:inline-flex;align-items:center;gap:6px;background:var(--accent-soft);color:var(--accent-deep);font-size:11.5px;font-weight:700;border-radius:99px;padding:4px 11px;margin-top:10px}
.zpay[data-theme='dark'] .zp-net{color:var(--accent)}
.zp-net::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
.zp-payrow{display:flex;gap:clamp(14px,2.6vw,24px);margin-top:22px;align-items:stretch}
.zp-qr{flex:0 0 auto;width:148px;position:relative;padding:10px;background:#fff;border-radius:12px;border:1px solid var(--line);align-self:flex-start}
.zp-qr svg{display:block;width:100%;height:auto}
.zp-qr::before,.zp-qr::after{content:'';position:absolute;width:16px;height:16px;border:2.5px solid var(--accent);border-radius:2px}
.zp-qr::before{top:-5px;left:-5px;border-right:0;border-bottom:0}
.zp-qr::after{bottom:-5px;right:-5px;border-left:0;border-top:0}
.zp-addr-col{flex:1;min-width:0;display:flex;flex-direction:column}
.zp-addr{font-family:var(--mono);font-size:13.5px;line-height:1.5;word-break:break-all;background:var(--tint);border:1px solid var(--line);border-radius:9px;padding:10px 12px}
.zp-btns{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.zp-btn{appearance:none;font:inherit;font-weight:700;font-size:13px;border-radius:9px;padding:10px 16px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;border:1px solid transparent;transition:background .15s}
.zp-btn svg{width:14px;height:14px}
.zp-btn.pri{background:var(--accent);color:#fff}
.zpay[data-theme='dark'] .zp-btn.pri{color:#06130C}
.zp-btn.pri:hover{background:var(--accent-deep)}
.zp-btn.gho{background:transparent;color:var(--ink);border-color:var(--line)}
.zp-btn.gho:hover{background:var(--tint)}
.zp-btn:disabled{cursor:default;opacity:.85}
.zp-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.zpay a.zp-btn{text-decoration:none}
.zp-warn{margin-top:22px;background:var(--amber-bg);border-radius:10px;padding:13px 15px;display:flex;flex-direction:column;gap:7px}
.zp-warn div{display:flex;gap:9px;font-size:12.5px;line-height:1.5;color:var(--ink)}
.zp-warn div::before{content:'';flex:0 0 5px;height:5px;border-radius:50%;background:var(--amber);margin-top:7px}
.zp-warn b{font-weight:700}

.zp-state{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:6px 0 2px}
.zp-sicon{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;margin-bottom:4px}
.zp-sicon svg{width:26px;height:26px}
.zp-sicon.ok{background:var(--accent);color:#fff}
.zp-sicon.wait{background:var(--accent-soft);color:var(--accent-deep);position:relative}
.zp-sicon.wait::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--accent);border-top-color:transparent;animation:zspin 1.1s linear infinite}
.zpay[data-theme='dark'] .zp-sicon.wait{color:var(--accent)}
.zp-sicon.warn{background:var(--amber-bg);color:var(--amber)}
.zp-sicon.err{background:var(--red-bg);color:var(--red)}
@keyframes zspin{to{transform:rotate(360deg)}}
.zp-stitle{font-size:20px;font-weight:800;letter-spacing:-.01em}
.zp-sbody{color:var(--mut);font-size:13.5px;max-width:46ch;margin:0}
.zp-sbody b{color:var(--ink);font-weight:700}
.zp-receipt{width:100%;margin-top:10px;border:1px dashed var(--line);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.zp-receipt div{display:flex;justify-content:space-between;gap:12px;font-size:12.5px}
.zp-receipt dt{color:var(--mut)}
.zp-receipt dd{margin:0;font-family:var(--mono);font-variant-numeric:tabular-nums;text-align:right;word-break:break-all}

.zp-timer{display:flex;flex-direction:column;gap:6px}
.zp-timer-num{font-family:var(--mono);font-variant-numeric:tabular-nums;font-size:30px;font-weight:600;line-height:1}
.zp-timer-num.low{color:var(--amber)}
.zp-timer-num.crit{color:var(--red)}
.zp-live{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--mut)}
.zp-live i{width:7px;height:7px;border-radius:50%;background:var(--accent);animation:zpulse 1.6s ease-in-out infinite}
@keyframes zpulse{0%,100%{opacity:1}50%{opacity:.25}}
.zp-steps{display:flex;flex-direction:column;gap:0}
.zp-step{display:flex;gap:11px;position:relative;padding-bottom:18px}
.zp-step:last-child{padding-bottom:0}
.zp-step::before{content:'';position:absolute;left:9px;top:20px;bottom:0;width:2px;background:var(--line)}
.zp-step:last-child::before{display:none}
.zp-step.done::before{background:var(--accent)}
.zp-dot{width:20px;height:20px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;border:2px solid var(--line);background:var(--card);z-index:1}
.zp-dot svg{width:10px;height:10px}
.zp-step.done .zp-dot{background:var(--accent);border-color:var(--accent);color:#fff}
.zp-step.act .zp-dot{border-color:var(--accent)}
.zp-step.act .zp-dot::after{content:'';width:8px;height:8px;border-radius:50%;background:var(--accent);animation:zpulse 1.6s ease-in-out infinite}
.zp-step.warn .zp-dot{border-color:var(--amber);background:var(--amber);color:#fff}
.zp-step.err .zp-dot{border-color:var(--red);background:var(--red);color:#fff}
.zp-step-t{font-size:13px;font-weight:600;line-height:20px}
.zp-step-s{font-size:11.5px;color:var(--mut);line-height:1.45;margin-top:1px}
.zp-step.mut .zp-step-t{color:var(--mut);font-weight:500}
.zp-ordr{border-top:1px solid var(--line);padding-top:16px;display:flex;flex-direction:column;gap:7px;margin:0}
.zp-ordr div{display:flex;justify-content:space-between;gap:14px;font-size:12.5px}
.zp-ordr dt{color:var(--mut);flex:0 0 auto}
.zp-ordr dd{margin:0;font-weight:600;text-align:right;min-width:0}
.zp-ordr dd.mono{font-family:var(--mono);font-weight:500;font-variant-numeric:tabular-nums}
.zp-faq{border-top:1px solid var(--line);padding-top:6px}
.zp-faq details{padding:7px 0}
.zp-faq details+details{border-top:1px solid var(--line)}
.zp-faq summary{font-size:12.5px;font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px}
.zp-faq summary::-webkit-details-marker{display:none}
.zp-faq summary::after{content:'+';font-weight:600;color:var(--mut);font-size:15px}
.zp-faq details[open] summary::after{content:'–'}
.zp-faq p{font-size:12px;color:var(--mut);margin:7px 0 3px;line-height:1.55}
.zp-supbtn{margin-top:16px;width:100%;justify-content:center}

.zp-modal{position:fixed;inset:0;background:rgba(6,14,9,.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:50}
.zp-dlg{background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:430px;max-height:100%;overflow:auto;padding:20px 20px 18px;box-shadow:0 24px 60px -24px rgba(0,0,0,.55)}
.zp-dlg-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.zp-dlg-title{font-size:16px;font-weight:800}
.zp-x{appearance:none;border:0;background:var(--tint);color:var(--mut);width:28px;height:28px;border-radius:8px;cursor:pointer;font-size:16px;line-height:1;font-weight:600}
.zp-x:hover{color:var(--ink)}
.zp-x:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.zp-dlg-sub{font-size:12px;color:var(--mut);margin:5px 0 12px}
.zp-ctx{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.zp-ctx span{font-family:var(--mono);font-size:10.5px;background:var(--tint);border:1px solid var(--line);border-radius:99px;padding:3px 9px;color:var(--mut)}
.zp-chan{display:flex;gap:8px;margin-bottom:14px}
.zp-chan a{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--line);border-radius:9px;padding:9px 10px;font-size:12.5px;font-weight:700;color:var(--ink)}
.zp-chan a:hover{background:var(--tint)}
.zp-chan a:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.zp-chan svg{width:15px;height:15px;color:var(--accent)}
.zp-or{display:flex;align-items:center;gap:10px;font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.1em;font-weight:700;margin-bottom:12px}
.zp-or::before,.zp-or::after{content:'';flex:1;height:1px;background:var(--line)}
.zp-field{display:flex;flex-direction:column;gap:5px;margin-bottom:11px}
.zp-field label{font-size:11px;font-weight:700;color:var(--mut)}
.zp-inp{font:inherit;font-size:13px;color:var(--ink);background:var(--tint);border:1px solid var(--line);border-radius:9px;padding:9px 11px;width:100%}
.zp-inp::placeholder{color:var(--mut);opacity:.7}
.zp-inp:focus{outline:2px solid var(--accent);outline-offset:-1px;border-color:var(--accent)}
.zp-inp textarea,textarea.zp-inp{resize:vertical;min-height:76px;font-family:inherit}
.zp-sent{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:16px 6px 6px}
.zp-sent .zp-sbody{max-width:36ch}

.zp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 4px 0;flex-wrap:wrap}
.zp-foot-brand{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--mut);text-decoration:none}
.zp-foot-brand svg{width:15px;height:15px;opacity:.9;color:var(--accent)}
.zp-foot-brand b{color:var(--ink);font-weight:700}
.zp-foot-brand:hover b{text-decoration:underline}
.zp-foot-brand:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.zp-foot nav{display:flex;gap:16px}
.zp-foot nav a,.zp-foot nav button{color:var(--mut);font-size:11.5px;font-weight:500;background:none;border:0;cursor:pointer;font-family:inherit;padding:0}
.zp-foot nav a:hover,.zp-foot nav button:hover{color:var(--ink)}

@media (max-width:719px){
  .zp-grid{grid-template-columns:1fr}
  .zp-info{border-left:0;border-top:1px solid var(--line)}
  .zp-payrow{flex-direction:column;align-items:center}
  .zp-qr{width:172px;align-self:center}
  .zp-addr-col{width:100%}
  .zp-btns{flex-direction:column}
  .zp-btns .zp-btn{width:100%;justify-content:center}
  .zp-top{flex-wrap:wrap}
  .zp-top-right{margin-left:auto}
  .zp-shopname{font-size:20px}
}
/* phones: the lang button is not flush right (the brand mark follows it), so a
   button-anchored 2-column menu (~364px) would run off the left edge below ~510px.
   Here it is anchored to the header (.zp-top, position:relative) instead and spans
   its full width, 6px below the last header row. */
@media (max-width:560px){
  .zp-langwrap{position:static}
  .zp-langmenu{top:calc(100% - 8px);left:0;right:0;width:auto;max-width:none}
  .zp-langmenu button{font-size:13px;padding:9px 8px;gap:6px}
}
/* narrow phones (360px class): drop the redundant code badge so full names fit */
@media (max-width:374px){
  .zp-langmenu button .lc{display:none}
}
@media (prefers-reduced-motion:reduce){
  .zpay *,.zpay *::before,.zpay *::after{animation:none!important;transition:none!important}
}
`;
