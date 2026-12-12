export const styles = /* css */ `
.fault {
 --bg:#0b0d16; --surface:#111420; --line:#282c3b; --ink:#f2f3fa; --muted:#a1a8be;
 --accent:#b59aff; --signal:#52e3d1; --amber:#ffb75d;
 background:var(--bg); color:var(--muted); font:14px/1.45 system-ui,sans-serif;
 font-variant-numeric:tabular-nums; padding-bottom:50px;
}
.fault :focus-visible { outline:2px solid var(--accent);outline-offset:3px;z-index:5;position:relative }
.fault button:not(:disabled){cursor:pointer}
.fl-wrap{width:min(92%,1440px);margin:auto}
.fault header{border-bottom:1px solid var(--line);background:#0f111c}
.fault header .fl-wrap{height:72px}
.fault h1,.fault h2{color:var(--ink);font-weight:600;letter-spacing:-.035em;font-size:21px}
.fault h1{font-size:22px;font-weight:700}
.fl-service{border-left:1px solid #353747;padding-left:22px;margin-left:10px;font:14px monospace;color:#c7cbe0}
.fl-env,.fl-date{font-size:13px}
.fl-env i{width:7px;height:7px;background:var(--signal);border-radius:100%;box-shadow:0 0 0 4px #52e3d112}
.fl-date{border-left:1px solid var(--line);padding-left:20px}
.fl-tools{margin:30px 0 20px}
.fl-key span{display:flex;align-items:center;gap:7px;font-size:13px}
.fl-key i:not(.fl-gap),.fl-tick{height:10px;width:3px;background:var(--amber);border-radius:1px}
.fl-key .fl-gap{width:16px;height:12px;border:1px solid #50566b;border-radius:2px}
.fl-controls button,.fl-time {border:1px solid #363a4e;border-radius:7px;background:#161925}
.fl-controls button{height:36px;width:36px;display:grid;place-items:center;color:var(--ink)}
.fl-controls button.fl-apply{width:54px;font-size:13px;font-weight:600;background:var(--accent);color:#18102c;border:none}
.fl-time button{border:none;background:none;height:34px;width:33px}
.fl-time input{color:var(--ink);font:14px monospace;width:64px;text-align:center;outline-offset:0!important}
.fl-controls button:not(:disabled):hover{background:#41405c;color:white}
.fl-controls button:disabled{opacity:.32}
.fl-controls [role=alert]{position:absolute;right:0;top:100%;background:#361f26;color:#ffd4bf;padding:8px;font-size:13px;z-index:6}
.fl-grid{display:grid;grid-template-columns:clamp(160px,14vw,210px) minmax(0,1fr) clamp(188px,16vw,240px);background:var(--surface);border:1px solid #303447;border-radius:12px;overflow:hidden;isolation:isolate}
.fl-grid>.fl-caption{padding-left:22px}
.fl-caption,.fl-mobile thead{font-size:10.5px;text-transform:uppercase;font-weight:600;letter-spacing:.105em}
.fl-region,.fl-values:not(.fl-caption),.fl-wave{border-top:1px solid var(--line)}
.fl-region{padding-left:22px;color:var(--ink);font-weight:550;font-size:15px}
.fl-region small{display:block;color:var(--muted);font:12px monospace;margin-top:5px}
.fl-region[aria-pressed=false]{color:var(--muted)}
.fl-box{background:var(--accent);color:#201536;width:16px;height:16px;border-radius:4px;display:grid;place-items:center}
[aria-pressed=false] .fl-box{background:transparent;border:1px solid var(--muted)}
.fl-region:not(:disabled):hover,.fl-log button:hover{background:#1b1e2f}
.fault .fl-region:focus-visible,.fault .fl-log button:focus-visible{outline-offset:-3px}
.fl-values{display:grid;grid-template-columns:1fr 1fr;text-align:right;align-items:center;padding:0 22px 0 12px}
.fl-values:not(.fl-caption){font:16px monospace;color:var(--ink)}
.fl-values small,.fl-mobile small{font-size:12px;color:var(--muted)}
.fl-amber{color:var(--amber)}
.fl-wave{background-color:#0e111d;background-image:linear-gradient(to right,#272b3a 1px,transparent 1px),linear-gradient(to top,#272b3a80 1px,transparent 1px);background-size:calc(100% / 12) 100%,100% 25%;border-right:1px solid var(--line)}
.fl-gap{background:repeating-linear-gradient(125deg,#222635,#222635 3px,#414659 3px,#414659 4px)}
.fl-tick{position:absolute;bottom:3px;transform:translateX(-50%)}
.fl-tick[data-active=true]{outline:2px solid white;outline-offset:2px}
.fl-plot{position:relative;grid-column:2;cursor:crosshair;touch-action:pan-y;user-select:none;z-index:1}
.fl-range,.fl-marker{position:absolute;inset-block:0}
.fl-range{background:#a383ff14;box-shadow:inset 1px 0 var(--accent),inset -1px 0 var(--accent)}
.fl-range:before,.fl-range:after{content:"";position:absolute;top:calc(50% - 13px);width:9px;height:26px;border-radius:3px;background:linear-gradient(#443865,#443865) center/1px 12px no-repeat var(--accent);cursor:ew-resize}
.fl-range:before{left:-4px}.fl-range:after{right:-4px}
.fl-marker{width:1px;background:white;top:-10px}
.fl-release{position:absolute;bottom:10px;transform:translateX(-50%);background:#eceef8;color:#161824;font:600 11px monospace;white-space:nowrap;border-radius:4px;padding:4px 8px}
.fl-axis{height:40px;border-top:1px solid var(--line);font:12px monospace}
.fl-grid{grid-template-rows:48px repeat(var(--lanes,3),clamp(100px,13vh,156px)) 40px}
.fl-axis span{position:absolute;top:12px;transform:translateX(-50%)}
.fl-foot{font-size:12px;margin:10px 1px 0}
.fl-log{margin-top:30px}
.fl-log h2 span{font:13px monospace;letter-spacing:0;background:#232638;color:#d4d6e6;border-radius:5px;padding:3px 7px}
.fl-entry{display:grid;grid-template-columns:14% 17% 27% 1fr 12% 32px;align-items:center;padding:0 12px;min-height:48px;border-bottom:1px solid var(--line)}
.fl-entry.fl-caption{margin-top:7px;min-height:40px}
.fl-log button{font-size:13px;color:#d4d8e9}
.fl-entry time,.fl-entry>:nth-child(5){font-family:monospace}
.fl-entry time:before{content:"";display:inline-block;background:var(--amber);height:9px;width:3px;margin-right:11px}
.fl-entry>:nth-child(5){text-align:right}
.fl-entry b{background:#ffb75d15;color:var(--amber);padding:2px 5px;border-radius:4px;font:12px monospace}
.fl-entry svg{justify-self:end;color:var(--muted)}
.fl-log [aria-expanded=true],.fl-detail{background:#1b1a2e;color:var(--ink)}
.fl-log [aria-expanded=true] svg{transform:rotate(180deg)}
.fl-detail{font-size:14px;padding:16px 24px;overflow-wrap:anywhere}
.fl-detail div{color:#c4badf}
@media(max-width:1020px){
.fl-axis span:nth-child(even){display:none}
.fl-entry{grid-template-columns:16% 16% 28% 1fr 10% 24px}
.fl-entry code{font-size:11px}
.fl-grid>.fl-caption,.fl-region{padding-left:12px}
.fl-values{padding:0 12px}
}
@media(max-width:767px){
.fault header .fl-wrap{height:58px}
.fault h1,.fault h2{font-size:18px}
.fl-tick{width:1.5px;height:7px;bottom:1px}
.fl-service,.fl-values,.fl-region small,.fl-entry>:nth-child(4),.fl-entry>:nth-child(3) span{display:none}
.fl-tools{margin:16px 0}
.fl-tools>div:first-child{width:100%;justify-content:space-between;gap:8px}
.fl-key{gap:10px}.fl-key span{font-size:11px;gap:4px}
.fl-controls{width:100%}.fl-time{flex:1;justify-content:space-between}
.fl-controls button{height:42px;width:40px}.fl-time button{height:40px}
.fl-time input{width:51px}
.fl-grid{grid-template-columns:104px minmax(0,1fr);grid-template-rows:40px repeat(var(--lanes,3),74px) 34px;padding-right:12px}
.fl-region{font-size:12px;gap:6px;padding-left:8px}
.fl-axis span:not(:nth-child(3n+1)){display:none}
.fl-axis span:nth-child(3n+1){display:block}
.fl-axis span:first-child{transform:none}.fl-axis span:last-child{transform:translateX(-100%)}
.fl-axis{font-size:10px}
.fl-foot{font-size:11px}
.fl-mobile{margin-top:14px;color:#d4d8e9;font-size:13px}
.fl-mobile th,.fl-mobile td{padding:7px 4px;border-bottom:1px solid var(--line);font-weight:500}
.fl-mobile :is(th,td):not(:first-child){text-align:right}
.fl-log{margin-top:22px}
.fl-entry{grid-template-columns:32% 36% 1fr 18px;padding:0 5px}
.fl-entry>:nth-child(5){display:none}
.fl-log button{font-size:12px}
}
@media(max-width:390px){.fl-controls{gap:4px}.fl-time button{width:31px}.fl-axis span:nth-child(4),.fl-axis span:nth-child(10){display:none}}
`;
