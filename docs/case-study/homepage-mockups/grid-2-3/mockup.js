const {chromium,devices}=require('playwright');
const S=__dirname+'/out/';require('fs').mkdirSync(S,{recursive:true});
const FEAT=`<section class="home-work shell" id="independent"><header class="kl-intro"><span class="eyebrow">Independent work</span></header>
<a class="kl-row" href="https://mdunkelman.github.io/keyline/case-study/"><figure><img src="https://mdunkelman.github.io/keyline/case-study/img/hero.webp" alt="Keyline design system: wordmark, type, color tokens and components"></figure><div class="kl-copy"><span class="eyebrow">Design systems &amp; engineering</span><h3>Keyline Design System</h3><p>An independent exploration of code-first design systems, connecting visual foundations, reusable components and working software.</p><span class="link">Explore project ↗</span></div></a></section>`;
const CSS=`
/* 2–3 grid with aligned text rows (subgrid) */
@media (min-width:801px){
#work{padding-bottom:10vh}
#work .section-intro{margin-bottom:8vh}
#work .project-list{grid-template-columns:repeat(6,minmax(0,1fr));column-gap:clamp(20px,2.2vw,32px);row-gap:0}
#work .project-list .home-project,#work .project-list .home-project:nth-child(2n){display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid;grid-row:span 5;grid-column:span 2;gap:0;align-items:start}
#work .project-list .home-project:nth-child(-n+2){grid-column:span 3}
#work .project-list .home-project:nth-child(-n+2) .link{margin-bottom:clamp(56px,7vw,88px)}
#work .project-list .home-project .home-project-copy{display:contents}
#work .project-list .home-project figure{grid-row:1;width:100%;order:0!important;margin:0 0 22px;aspect-ratio:16/10}
#work .project-list .home-project .eyebrow{grid-row:2}
#work .project-list .home-project h3{grid-row:3;font-size:clamp(28px,2.4vw,40px);margin:12px 0 10px}
#work .project-list .home-project:nth-child(-n+2) h3{font-size:clamp(34px,3.2vw,52px)}
#work .project-list .home-project p{grid-row:4;font-size:15px;margin:0 0 18px}
#work .project-list .home-project .link{grid-row:5;justify-self:start}
}
/* SSO gets a defined panel like the other thumbnails */
#work .home-project.home-project-sso figure{background:#e4e1ee}
#work .home-project.home-project-sso figure img{width:92%;height:88%;filter:drop-shadow(0 18px 24px rgba(40,30,90,.14))}
@media (min-width:801px){#work .home-project.home-project-sso figure img{transform:scale(1.12)}#work .home-project.home-project-sso:hover figure img{transform:scale(1.14)}}
/* keyboard focus on the whole card, no box otherwise */
#work .home-project:focus-visible,.kl-row:focus-visible{outline:2px solid currentColor;outline-offset:8px}
#work .home-project:hover .link,#work .home-project:focus-visible .link{text-decoration:none;opacity:.7}
/* Independent work: compact horizontal row */
#independent{padding-top:0;padding-bottom:12vh}
.kl-intro{border-top:1px solid currentColor;padding-top:12px;margin-bottom:clamp(24px,3vw,36px)}
.kl-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));column-gap:clamp(20px,2.2vw,32px);align-items:center;color:inherit;text-decoration:none}
.kl-row figure{grid-column:span 2;margin:0;aspect-ratio:16/10;background:#192029;display:flex;align-items:center;justify-content:center;overflow:hidden}
.kl-row figure img{width:84%;height:auto;transform:rotate(-2deg);filter:drop-shadow(0 14px 22px rgba(0,0,0,.45));transition:transform .6s}
.kl-row:hover figure img{transform:rotate(-2deg) scale(1.03)}
.kl-row .kl-copy{grid-column:span 3}
.kl-row h3{font:400 clamp(28px,2.4vw,40px)/1.05 'Instrument Serif',Georgia,serif;letter-spacing:-.035em;color:rgb(23,23,20);margin:12px 0 10px}
.kl-row p{font-size:15px;line-height:1.65;color:rgb(62,64,60);max-width:460px;margin:0 0 18px}
.kl-row:hover .link,.kl-row:focus-visible .link{text-decoration:none;opacity:.7}
.kl-row:focus-visible{outline:2px solid currentColor;outline-offset:8px}
@media (min-width:1300px){.kl-row .kl-copy{grid-column:span 4}.kl-row h3{font-size:clamp(40px,3.2vw,50px);margin:14px 0 12px}.kl-row p{font-size:17px;max-width:600px;margin-bottom:22px}}
@media (max-width:1024px){.kl-row .kl-copy{grid-column:span 4}}
@media (max-width:800px){#work{padding-bottom:9vh}#work .project-list{gap:64px}
.kl-row{grid-template-columns:minmax(0,38%) minmax(0,1fr);column-gap:16px;align-items:start}
.kl-row figure,.kl-row .kl-copy{grid-column:auto}
.kl-row figure{aspect-ratio:4/3}.kl-row figure img{width:92%}
.kl-row .eyebrow{font-size:10px}.kl-row h3{font-size:24px;margin:6px 0}.kl-row p{font-size:14px;line-height:1.55;margin:0 0 10px}}
`;
const prep=async(p)=>{await p.goto('https://mdunkelman.github.io/?v='+Date.now());await p.waitForTimeout(800);
await p.evaluate(([s,c])=>{const L=document.querySelector('#work .project-list'),sso=L.querySelector('.home-project-sso'),dx=L.querySelector('.home-project-devex');L.insertBefore(sso,dx);
const e1=sso.querySelector('.eyebrow'),e2=dx.querySelector('.eyebrow');e1.textContent=e1.textContent.replace('02','01');e2.textContent=e2.textContent.replace('01','02');
document.querySelector('#work').insertAdjacentHTML('afterend',s);const st=document.createElement('style');st.textContent=c;document.head.append(st)},[FEAT,CSS]);
const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=300){await p.mouse.wheel(0,300);await p.waitForTimeout(80)}
await p.waitForTimeout(900);await p.evaluate(()=>{document.activeElement?.blur();document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Skip to work')a.style.display='none'});document.querySelectorAll('header').forEach(h=>{const ps=getComputedStyle(h).position;if(ps==='fixed'||ps==='sticky')h.style.position='static'});scrollTo(0,0)});await p.waitForTimeout(300);};
const region=p=>p.evaluate(()=>{const a=document.querySelector('#work').getBoundingClientRect(),z=document.querySelector('#independent').getBoundingClientRect();return [a.top+scrollY,z.bottom+scrollY+40]});
(async()=>{const b=await chromium.launch();const report={};
for(const [n,ctx] of [['desktop',{viewport:{width:1440,height:900}}],['laptop',{viewport:{width:1280,height:800}}],['tablet-land',{viewport:{width:1024,height:768}}],['tablet',{viewport:{width:834,height:1112}}],['mobile',devices['iPhone 13']]]){
const W=ctx.viewport.width;const p=await (await b.newContext(ctx)).newPage();await prep(p);const r=await region(p);
await p.screenshot({path:S+`m8-${n}.png`,fullPage:true,clip:{x:0,y:r[0],width:W,height:r[1]-r[0]}});
await p.locator('#work .home-project-sso figure').screenshot({path:S+`m8-sso-${n}.png`});report[n]=await p.evaluate(()=>{const cards=[...document.querySelectorAll('#work .home-project')];const top=el=>Math.round(el.getBoundingClientRect().top+scrollY);
const rows=[[0,1],[2,3,4]].map(ix=>({fig:ix.map(i=>{const f=cards[i].querySelector('figure').getBoundingClientRect();return Math.round(f.width)+'x'+Math.round(f.height)+'@'+top(cards[i].querySelector('figure'))}),
h3:ix.map(i=>top(cards[i].querySelector('h3'))),p:ix.map(i=>top(cards[i].querySelector('p'))),cta:ix.map(i=>top(cards[i].querySelector('.link')))}));
const kf=document.querySelector('.kl-row figure').getBoundingClientRect(),ks=document.querySelector('#independent').getBoundingClientRect();return {kl:Math.round(kf.width)+'x'+Math.round(kf.height),klSection:Math.round(ks.height),ow:document.documentElement.scrollWidth>innerWidth,rows}});}
// hover + keyboard on desktop
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await prep(p);
const order=[];await p.focus('body');for(let i=0;i<14;i++){await p.keyboard.press('Tab');const t=await p.evaluate(()=>{const a=document.activeElement;return a.closest('#work,#independent')?(a.querySelector('h3')?.textContent||a.textContent.trim().slice(0,30)):null});if(t)order.push(t)}
report.tabOrder=order;
const sso=p.locator('#work .home-project-sso');await sso.focus();await sso.scrollIntoViewIfNeeded();await p.waitForTimeout(300);
report.focusOutline=await p.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle+' '+getComputedStyle(document.activeElement).outlineWidth);
const bb=await sso.boundingBox();await p.screenshot({path:S+'m8-focus.png',clip:{x:bb.x-20,y:bb.y-20,width:bb.width*2+80,height:bb.height+40}});
await p.locator('#work .home-project-devex').hover();await p.waitForTimeout(700);const db=await p.locator('#work .home-project-devex').boundingBox();
await p.screenshot({path:S+'m8-hover.png',clip:{x:db.x-20,y:db.y-20,width:db.width+40,height:db.height+40}});
console.log(JSON.stringify(report,null,1));await b.close()})();
