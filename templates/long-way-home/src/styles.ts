export const styles = `
.lwh{--ink:#122f38;--sheet:#fbf5e5;background:var(--sheet);color:var(--ink);min-height:100vh;font:16px Arial,sans-serif;position:relative;isolation:isolate}
.lwh:after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.026;background-image:radial-gradient(#3e2911 .55px,transparent .8px),radial-gradient(#5d3625 .6px,transparent 1px);background-size:3px 5px,5px 4px;background-position:0 0,1px 2px;mix-blend-mode:multiply}
.lwh header,.lwh figcaption,.lwh .reading{margin:0 4.2%}
.lwh header{height:70px;border-bottom:1px solid;z-index:6;font-size:15px}
.lwh .mast{font: bold 25px 'Times New Roman',serif;letter-spacing:-1.2px}
.lwh .small{text-transform:uppercase;font:bold 12px 'Courier New',monospace;letter-spacing:.13em}
.lwh .edition{position:absolute;left:50%;transform:translateX(-50%)}
.lwh button{cursor:pointer;min-height:44px}
.lwh button:hover{text-decoration:underline;text-underline-offset:4px}
.lwh :focus-visible{outline:3px solid #9e2c15;outline-offset:3px}
.lwh nav{position:absolute;top:100%;right:0;background:var(--sheet);border:1px solid;width:min(290px,90vw);box-shadow:4px 5px var(--ink)}
.lwh nav button{display:block;width:100%;text-align:left;padding:14px 18px;border-bottom:1px solid}
.lwh nav button:hover,.lwh nav button[aria-current]{background:var(--ink);color:var(--sheet)}
.lwh .intro{padding:clamp(28px,3vw,60px) 0 1vw}
.lwh h1{font:normal 8.55vw/.99 'Times New Roman',serif;letter-spacing:-.052em}
.lwh h1 em{letter-spacing:-.055em}
.lwh .intro p{font:clamp(17px,1.58vw,30px)/1.35 Georgia,serif;margin:1.1vw auto 0}

.lwh .plate{background:var(--sheet);position:absolute;height:100%;bottom:0}
.lwh .pin{position:absolute;transform:translate(-50%,-150%);border-radius:50%;background:var(--ink);color:var(--sheet);font:bold 15px monospace;border:2px solid;box-shadow:0 1px 4px #14252266;width:44px;z-index:1}
.lwh .pin:hover{background:#a73621;text-decoration:none}
.lwh .pin:after{content:"";position:absolute;top:100%;left:50%;height:24px;width:2px;background:var(--ink);box-shadow:0 0 0 1px var(--sheet)}
.lwh .seam{position:absolute;width:48px;height:100%;transform:translateX(-50%);top:0;z-index:2;display:grid;place-items:center;pointer-events:none}
.lwh .seam:before{content:"";position:absolute;inset:0 calc(50% - 1px);background:var(--sheet);box-shadow:0 0 0 1px var(--ink)}
.lwh .grip{position:absolute;top:58%;transform:translate(-50%,-50%);z-index:2;pointer-events:none}
.lwh .grip span{border-radius:50%;width:50px;height:50px;display:grid;place-items:center;background:var(--sheet);border:2px solid;box-shadow:0 2px 4px #102a3238}
.lwh input{appearance:none;inset:0;width:100%;height:100%;position:absolute;opacity:0;pointer-events:auto;cursor:ew-resize;touch-action:pan-y}
.lwh input::-webkit-slider-thumb{appearance:none;width:1px;height:1px}
.lwh input::-moz-range-thumb{width:1px;height:1px}
.lwh input:focus-visible~.grip span,.lwh input:hover~.grip span{color:var(--sheet);background:var(--ink);outline:3px solid var(--sheet)}
.lwh figcaption{height:76px;border-bottom:1px solid}
.lwh figcaption button,.lwh .turn button{display:flex;gap:10px;align-items:center;justify-content:center}
.lwh .era{font-size:16px;font-weight:600}
.lwh .era b{font:bold 15px monospace;border:1px solid;padding:4px 8px;border-radius:3px}
.lwh .yard{color:#174a86}
.lwh .garden{color:#10493d;flex-direction:row-reverse}
.lwh .era[aria-pressed=true] b{color:var(--sheet);background:var(--ink)}
.lwh .compare{position:absolute;left:50%;transform:translateX(-50%);font-size:14px}
.lwh .chapter{display:grid;grid-template-columns:29% 1fr auto;gap:4%;align-items:start;padding:36px 0 20px}
.lwh .folio{color:#a4361f;margin:3px 0 10px}
.lwh h2{font:normal clamp(32px,3.1vw,69px)/1 'Times New Roman',serif;letter-spacing:-.05em}
.lwh blockquote{font:italic clamp(22px,1.93vw,40px)/1.18 Georgia,serif;letter-spacing:-.025em;max-width:44ch}
.lwh .source{font:600 14px Arial;margin-top:14px}
.lwh .source:before{content:"";display:inline-block;width:24px;height:1px;background:currentColor;vertical-align:middle;margin-right:10px}
.lwh .turn button{border:1px solid;border-radius:40px;padding:0 18px;font-size:14px;font-weight:bold}
.lwh .turn button[aria-label="Previous chapter"]{padding:0;width:44px}
.lwh .turn button:hover{background:var(--ink);color:var(--sheet);text-decoration:none}
.lwh .report{margin-top:20px;max-width:55ch;padding:0 0 20px;font:20px/1.55 Georgia,serif}
@media(max-width:960px){
.lwh .chapter{grid-template-columns:1fr 1.5fr;gap:24px}
.lwh .turn{grid-row:2}

}
@media(max-width:740px){
.lwh header{height:58px;font-size:14px}
.lwh .mast{font-size:21px}
.lwh .intro{padding:24px 0 12px}
.lwh h1{font-size:14vw;line-height:.91;max-width:8em;margin:auto;text-wrap:balance}
.lwh .intro p{max-width:30ch;margin-top:14px;padding:0 6px}

.lwh .chapter{display:flex;flex-direction:column;gap:19px;padding-top:24px}
.lwh .report{font-size:18px;padding:0}
.lwh .era,.lwh .garden{flex-direction:column;font-size:13px;gap:4px}
.lwh .era b{font-size:13px}
.lwh .compare{flex-direction:column;gap:6px;font-size:12px}
.lwh figcaption{height:78px}
.lwh .pin{transform:translate(-50%,-130%)}
.lwh .pin:after{height:15px}
}
`;
