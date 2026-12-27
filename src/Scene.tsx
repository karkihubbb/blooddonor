@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
:root{--ink:#100207;--ink-2:#1b050c;--red:#a81730;--red-bright:#ef4058;--paper:#f3eee8;--paper-2:#e8ded5;--muted:#c9b8b7;--line:rgba(255,255,255,.16);font-family:'DM Sans',system-ui,sans-serif;color:var(--paper);background:var(--ink);font-synthesis:none;text-rendering:optimizeLegibility}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:90px}
body{font-size:16px;line-height:1.65;overflow-x:hidden}
a{color:inherit}button,input,select{font:inherit}ul,ol{list-style:none}
::selection{background:#ef4058;color:#fff}
.scene{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse at 70% 38%,#4b0b1b 0%,#21050e 35%,#100207 74%)}
.scene:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(16,2,7,.42),transparent 58%),linear-gradient(0deg,rgba(16,2,7,.3),transparent 45%);pointer-events:none}
.scene canvas{display:block}
main,footer{position:relative;z-index:1}
header{position:fixed;z-index:10;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;gap:2rem;padding:calc(1rem + env(safe-area-inset-top)) 6vw 1rem;background:linear-gradient(180deg,rgba(16,2,7,.94),rgba(16,2,7,.72));border-bottom:1px solid rgba(255,255,255,.1);backdrop-filter:blur(18px)}
.brand{font-family:Manrope,sans-serif;font-size:.9rem;font-weight:800;letter-spacing:-.035em;text-decoration:none;display:flex;align-items:center;gap:.75rem}
.brand:before{content:"";width:9px;height:9px;border-radius:50%;background:var(--red-bright);box-shadow:0 0 18px #ef405899}
nav{display:flex;gap:2.4rem;align-items:center}
nav a{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;color:#d9c9c9;transition:color .25s}
nav a:hover{color:#fff}
.menu{display:none}
.progress{position:fixed;z-index:12;left:0;top:0;height:2px;width:100%;transform-origin:left;background:var(--red-bright);box-shadow:0 0 12px #ef4058}
section{position:relative;min-height:100svh;padding:8rem 8vw 6rem;display:flex;flex-direction:column;justify-content:center;gap:1.7rem;scroll-margin-top:4rem}
h1,h2,h3{font-family:Manrope,'DM Sans',sans-serif;font-weight:600;letter-spacing:-.065em}
h1{font-size:clamp(4rem,10.5vw,10.8rem);line-height:.91;max-width:10ch}
h2{font-size:clamp(3rem,7.2vw,7.4rem);line-height:.96;max-width:12ch}
p{max-width:38rem;color:inherit}
.eyebrow,.section-index{font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;font-weight:700;color:#ff8794;display:flex;align-items:center;gap:.8rem}
.eyebrow:before{content:"";width:28px;height:1px;background:currentColor}
.hero{min-height:100svh;justify-content:flex-end;padding-bottom:12vh}
.hero h1{max-width:9ch;text-shadow:0 12px 54px #100207aa}
.hero h1>span{display:block;overflow:hidden;padding:0 0 .07em}
.hero h1 span span{display:block}
.hero>p{font-size:clamp(1rem,1.5vw,1.25rem);max-width:31rem;color:#e0cecf;margin-top:.3rem}
.hero-meta{position:absolute;right:8vw;bottom:14vh;display:grid;gap:.5rem;text-align:right;color:#e8cfd0}
.hero-meta strong{font-family:Manrope,sans-serif;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase}
.hero-meta span{font-size:.72rem;color:#bfa8aa}
.actions{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:.7rem}
.actions a,button{font-family:inherit;font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;min-height:54px;padding:1rem 1.55rem;border:1px solid rgba(255,255,255,.55);background:transparent;color:inherit;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:1.2rem;cursor:pointer;transition:background .3s,border-color .3s,color .3s,transform .3s}
.actions a:after{content:"↗";font-size:1rem;transition:transform .3s}
.actions a:hover:after{transform:translate(3px,-3px)}
.actions a:first-child,form button{background:var(--red);border-color:var(--red);color:#fff}
.actions a:hover,button:hover:enabled{background:#fff;color:var(--ink);border-color:#fff;transform:translateY(-2px)}
button:disabled{opacity:.45;cursor:not-allowed}
:focus-visible{outline:3px solid #ff8794;outline-offset:4px}
.story{min-height:115svh;background:linear-gradient(180deg,transparent,rgba(16,2,7,.5) 22%,rgba(16,2,7,.78) 75%,transparent);padding-left:15vw}
.story .story-label{margin-bottom:1.3rem}
.story p{max-width:19ch;font-family:Manrope,sans-serif;font-size:clamp(2.1rem,5.1vw,5.5rem);line-height:1.13;letter-spacing:-.055em;text-shadow:0 4px 30px #100207}
.story em{font-style:normal;color:#ff9aa5}
.paper{background:var(--paper);color:#211116}
.paper p{color:#6e5a5d}
.paper .eyebrow{color:var(--red)}
.paper h2{max-width:10ch}
.paper.alt{background:var(--red);color:#fff}
.paper.alt p{color:#f5dfe2}
.paper.alt .eyebrow{color:#ffd4d9}
.paper.alt button{background:var(--ink)!important;border-color:var(--ink)!important}
.paper.alt button:hover{background:#fff!important;color:var(--ink)!important}
.paper.trust{min-height:75svh;background:var(--paper-2)}
.paper.trust p{max-width:48rem}
.paper.trust p+p{border-top:1px solid #21111622;padding-top:1rem}
label{display:grid;gap:.45rem;font-size:.82rem;font-weight:700;color:inherit}
input,select{font:inherit;font-size:1rem;width:100%;min-height:54px;padding:.7rem .85rem;border:1px solid #c9bcb7;background:#fff;color:#211116;border-radius:0;outline:none}
input:focus,select:focus{border-color:var(--red);box-shadow:0 0 0 3px #a817301c}
.row{display:grid;grid-template-columns:1fr 1.5fr auto;gap:1rem;align-items:end}
.stack{display:grid;gap:1.1rem;max-width:38rem}
.check{display:flex;gap:.8rem;align-items:center;min-height:42px;font-weight:500}
.check input{width:20px;height:20px;min-height:20px;accent-color:var(--red)}
.note{border-left:3px solid var(--red);padding:.7rem 1rem;background:#a817300a;color:inherit!important;font-size:.9rem}
.paper.alt .note{border-color:#fff;background:#fff1}
#find ul{margin-top:1.5rem;border-top:1px solid #21111622}
#find ul li{display:grid;grid-template-columns:5rem 1fr auto;gap:1.2rem;align-items:center;padding:1.1rem 0;border-bottom:1px solid #21111622}
#find ul b{font-family:Manrope,sans-serif;font-size:2.4rem;letter-spacing:-.08em;color:var(--red)}
#find ul strong{font-size:1rem}
#find ul small{display:block;color:#806e70;font-size:.78rem}
#find ul a{font-size:.78rem;font-weight:700;color:var(--red)}
.how{overflow:hidden;min-height:100svh;background:linear-gradient(180deg,rgba(16,2,7,.15),rgba(16,2,7,.62));}
.how>h2{max-width:11ch}
.track{display:grid;grid-template-columns:repeat(4,minmax(220px,1fr));gap:2rem;margin-top:1.5rem}
.track li{border-top:1px solid #ffffff55;padding-top:1.4rem;min-height:290px;display:flex;flex-direction:column;gap:1rem}
.track i{font-family:Manrope,sans-serif;font-style:normal;font-size:clamp(4rem,9vw,8rem);font-weight:600;letter-spacing:-.1em;line-height:.95;color:transparent;-webkit-text-stroke:1px #ff8794}
.track h3{font-size:clamp(1.4rem,2.1vw,2rem);line-height:1.1;max-width:13ch}
.track p{font-size:.9rem;color:#d2bfc1;max-width:22rem}
.track.wide{display:flex;gap:8vw;width:max-content;padding-right:15vw}
.track.wide li{width:28vw;min-width:300px}
.close{align-items:center;text-align:center;min-height:90svh;background:radial-gradient(ellipse at center,rgba(100,7,26,.32),transparent 58%)}
.close h2{max-width:10ch}
.close .eyebrow{justify-content:center}
footer{display:flex;flex-wrap:wrap;align-items:center;gap:1.5rem;padding:3.2rem 8vw calc(3.2rem + env(safe-area-inset-bottom));background:#0b0104;color:#e9dadd;border-top:1px solid #ffffff1c}
footer strong{font-family:Manrope,sans-serif;margin-right:auto;letter-spacing:-.03em}
footer a{font-size:.78rem;color:#cbb9bc;text-decoration:none}
footer a:hover{color:#fff}
footer span{width:100%;padding-top:1.4rem;border-top:1px solid #ffffff1c;color:#9d888d;font-size:.75rem}
@media(max-width:900px){.hero-meta{display:none}.track{grid-template-columns:repeat(2,minmax(0,1fr))}.row{grid-template-columns:1fr 1fr}.row button{grid-column:1/-1}}
@media(max-width:700px){
 header{padding-left:5vw;padding-right:5vw}.brand{font-size:.78rem}
 .menu{display:inline-flex;min-height:42px;padding:.55rem 1rem}
 nav{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:flex-start;gap:1rem;padding:1.2rem 5vw 1.5rem;background:#100207f5;border-bottom:1px solid #ffffff22}
 nav.open{display:flex}
 nav a{font-size:.82rem}
 section{padding:7rem 7vw 4.5rem;min-height:88svh}
 .hero{min-height:100svh;padding-bottom:12vh}
 .hero h1{font-size:clamp(3.7rem,15vw,6.4rem)}
 .story{padding-left:9vw;min-height:100svh}
 .story p{font-size:clamp(2.15rem,9vw,3.6rem)}
 h2{font-size:clamp(2.8rem,12vw,5rem)}
 .row{grid-template-columns:1fr}
 .row button{grid-column:auto}
 #find ul li{grid-template-columns:3.8rem 1fr;gap:.8rem}
 #find ul b{font-size:2rem}
 #find ul a{grid-column:2}
 .track{grid-template-columns:1fr;gap:1.6rem}
 .track li{min-height:0;padding-bottom:1.4rem}
 .track i{font-size:5rem}
 .track.wide{display:grid;width:auto;padding-right:0}
 .close{min-height:75svh}
 footer{padding-left:7vw;padding-right:7vw}
 footer strong{width:100%}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
