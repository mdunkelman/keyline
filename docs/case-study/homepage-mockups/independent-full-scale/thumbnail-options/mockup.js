const {chromium,devices}=require('playwright');
const S=__dirname+'/out/';require('fs').mkdirSync(S,{recursive:true});
const FEAT=`<section class="home-work shell" id="independent"><header class="kl-intro"><span class="eyebrow">Independent work</span></header><div class="project-list">
<a class="home-project home-project-keyline" href="https://mdunkelman.github.io/keyline/case-study/"><div class="home-project-copy"><span class="eyebrow">Design systems &amp; engineering</span><h3>Keyline Design System</h3><p>An independent exploration of code-first design systems, connecting visual foundations, reusable components and working software.</p><span class="link">Explore project ↗</span></div><figure><img src="https://mdunkelman.github.io/keyline/case-study/img/hero.webp" alt="Keyline design system: wordmark, type, color tokens and components"></figure></a>
</div></section>`;
const VA=`#independent .home-project-keyline figure{order:1;background:none;overflow:visible}
#independent .home-project-keyline figure img{width:100%;height:100%;filter:drop-shadow(0 18px 28px rgba(23,23,20,.14))}`;
const VAm=`#independent .home-project-keyline figure img{width:100%;height:100%}`;
const VB=`#independent .home-project-keyline figure{order:1;background:#e7e6e2;padding:clamp(10px,1.2vw,18px)}
#independent .home-project-keyline figure img{width:100%;height:100%;filter:drop-shadow(0 16px 24px rgba(23,23,20,.12))}`;
const VBm=`#independent .home-project-keyline figure{padding:8px}#independent .home-project-keyline figure img{width:100%;height:100%}`;
const CSS=`
/* Independent work: same card as the PTC projects, image left */
#independent{padding-top:0}
.kl-intro{border-top:1px solid currentColor;padding-top:12px;margin-bottom:clamp(40px,6vh,72px)}
#independent .home-project.home-project-keyline{grid-template-columns:2.7fr 1fr}
#independent .home-project-keyline .home-project-copy{order:2}
${process.env.V==='a'?VA:VB}
@media (max-width:800px){
#independent .home-project.home-project-keyline{grid-template-columns:1fr}
#independent .home-project-keyline .home-project-copy{order:1}
#independent .home-project-keyline figure{order:2}
${process.env.V==='a'?VAm:VBm}}
`;
const prep=async(p)=>{await p.goto('https://mdunkelman.github.io/?v='+Date.now());await p.waitForTimeout(800);
await p.evaluate(([s,c])=>{document.querySelector('#work').insertAdjacentHTML('afterend',s);const st=document.createElement('style');st.textContent=c;document.head.append(st)},[FEAT,CSS]);
const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=300){await p.mouse.wheel(0,300);await p.waitForTimeout(80)}
await p.waitForTimeout(900);await p.evaluate(()=>{document.activeElement?.blur();document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Skip to work')a.style.display='none'});document.querySelectorAll('header').forEach(h=>{const ps=getComputedStyle(h).position;if(ps==='fixed'||ps==='sticky')h.style.position='static'});scrollTo(0,0)});await p.waitForTimeout(300);};
const region=p=>p.evaluate(()=>{const a=[...document.querySelectorAll('#work .home-project')].pop().getBoundingClientRect(),z=document.querySelector('#independent').getBoundingClientRect();return [a.top+scrollY-60,z.bottom+scrollY+40]});
(async()=>{const b=await chromium.launch();const report={};
for(const [n,ctx] of [['desktop',{viewport:{width:1440,height:900}}],['laptop',{viewport:{width:1280,height:800}}],['tablet-land',{viewport:{width:1024,height:768}}],['tablet',{viewport:{width:834,height:1112}}],['mobile',devices['iPhone 13']]]){
const W=ctx.viewport.width;const p=await (await b.newContext(ctx)).newPage();await prep(p);const r=await region(p);
await p.screenshot({path:S+`m11${process.env.V}-${n}.png`,fullPage:true,clip:{x:0,y:r[0],width:W,height:r[1]-r[0]}});
await p.locator('#work .home-project-sso figure').screenshot({path:S+`m11${process.env.V}-sso-${n}.png`});report[n]=await p.evaluate(()=>{const cards=[...document.querySelectorAll('#work .home-project')];const top=el=>Math.round(el.getBoundingClientRect().top+scrollY);
const rows=[[0,1],[2,3,4]].map(ix=>({fig:ix.map(i=>{const f=cards[i].querySelector('figure').getBoundingClientRect();return Math.round(f.width)+'x'+Math.round(f.height)+'@'+top(cards[i].querySelector('figure'))}),
h3:ix.map(i=>top(cards[i].querySelector('h3'))),p:ix.map(i=>top(cards[i].querySelector('p'))),cta:ix.map(i=>top(cards[i].querySelector('.link')))}));
const K=document.querySelector('.home-project-keyline'),P=document.querySelector('#work .home-project-sso'),m=el=>{const f=el.querySelector('figure').getBoundingClientRect(),h=getComputedStyle(el.querySelector('h3')),pp=getComputedStyle(el.querySelector('p'));return [Math.round(f.width)+'x'+Math.round(f.height),h.fontSize,h.marginTop,pp.fontSize,pp.lineHeight,pp.marginBottom].join(' ')};const kf={width:0,height:0};window.__cmp=[m(K),m(P)],ks=document.querySelector('#independent').getBoundingClientRect();return {cmp:window.__cmp,kl:Math.round(kf.width)+'x'+Math.round(kf.height),klSection:Math.round(ks.height),ow:document.documentElement.scrollWidth>innerWidth,rows}});}
// hover + keyboard on desktop
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await prep(p);
const order=[];await p.focus('body');for(let i=0;i<14;i++){await p.keyboard.press('Tab');const t=await p.evaluate(()=>{const a=document.activeElement;return a.closest('#work,#independent')?(a.querySelector('h3')?.textContent||a.textContent.trim().slice(0,30)):null});if(t)order.push(t)}
report.tabOrder=order;
const sso=p.locator('#work .home-project-sso');await sso.focus();await sso.scrollIntoViewIfNeeded();await p.waitForTimeout(300);
report.focusOutline=await p.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle+' '+getComputedStyle(document.activeElement).outlineWidth);
const bb=await sso.boundingBox();await p.screenshot({path:S+'m11'+process.env.V+'-focus.png',clip:{x:bb.x-20,y:bb.y-20,width:bb.width*2+80,height:bb.height+40}});
await p.locator('#work .home-project-devex').hover();await p.waitForTimeout(700);const db=await p.locator('#work .home-project-devex').boundingBox();
await p.screenshot({path:S+'m11'+process.env.V+'-hover.png',clip:{x:db.x-20,y:db.y-20,width:db.width+40,height:db.height+40}});
console.log(JSON.stringify(report,null,1));await b.close()})();
