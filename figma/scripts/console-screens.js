const page=figma.root.children.find(p=>p.name==="Console");const comp=figma.root.children.find(p=>p.name==="Components");if(!page||!comp)throw new Error("pages");await figma.setCurrentPageAsync(page);
for(const [f,s] of [["Geist","Regular"],["Geist","Medium"],["Geist","SemiBold"],["Geist Mono","Regular"],["Geist Mono","Medium"],["Geist Mono","SemiBold"]])await figma.loadFontAsync({family:f,style:s});
const S={};for(const s of await figma.getLocalTextStylesAsync())S[s.name]=s.id;
const ES={};for(const e of await figma.getLocalEffectStylesAsync())ES[e.name]=e;
const cols=await figma.variables.getLocalVariableCollectionsAsync();const cname={};for(const c of cols)cname[c.id]=c.name;
const vars=await figma.variables.getLocalVariablesAsync();const LL={},DD={},SP={},RD={},byId={};
for(const v of vars){byId[v.id]=v;const cn=cname[v.variableCollectionId];if(cn==="Keyline / Light")LL[v.name.split("/")[1]]=v;else if(cn==="Keyline / Dark")DD[v.name]=v;else if(cn==="Spacing")SP[v.name]=v;else if(cn==="Radius")RD[v.name]=v;}
const c=k=>{const v=LL[k];if(!v)throw new Error("no color "+k);return v;};
const P=k=>figma.variables.setBoundVariableForPaint({type:"SOLID",color:{r:1,g:1,b:1}},"color",c(k));
const sp=n=>{const v=SP["spacing/"+(n===0.25?"px":String(n).replace(".","_"))];if(!v)throw new Error("no spacing "+n);return v;};
const padX=(f,n)=>{f.setBoundVariable("paddingLeft",sp(n));f.setBoundVariable("paddingRight",sp(n));};
const padY=(f,n)=>{f.setBoundVariable("paddingTop",sp(n));f.setBoundVariable("paddingBottom",sp(n));};
const gapB=(f,n)=>f.setBoundVariable("itemSpacing",sp(n));
const rad=(f,k,corners)=>{for(const p of corners||["topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius"])f.setBoundVariable(p,RD["radius/"+k]);};
const strk=(n,k,w)=>{n.strokes=[P(k)];n.strokeWeight=w||1;n.strokeAlign="INSIDE";};
const side=(n,k,which)=>{n.strokes=[P(k)];n.strokeAlign="INSIDE";n.strokeTopWeight=which==="top"?1:0;n.strokeBottomWeight=which==="bottom"?1:0;n.strokeLeftWeight=which==="left"?1:0;n.strokeRightWeight=which==="right"?1:0;};
async function T(chars,style,k){const t=figma.createText();await t.setTextStyleIdAsync(S[style]);t.characters=chars;t.fills=[P(k)];return t;}
const AL=(dir,props)=>{const f=figma.createAutoLayout(dir,props||{});f.fills=[];f.clipsContent=false;return f;};
const fill=(n,h,v)=>{if(h)n.layoutSizingHorizontal="FILL";if(v)n.layoutSizingVertical="FILL";};
function newComp(name,dir){const k=figma.createComponent();k.name=name;k.fills=[];k.clipsContent=false;k.layoutMode=dir||"HORIZONTAL";k.primaryAxisSizingMode="AUTO";k.counterAxisSizingMode="AUTO";return k;}
const SETS={},CMP={};for(const n of comp.findAllWithCriteria({types:["COMPONENT_SET"]}))SETS[n.name]=n;for(const n of comp.findAllWithCriteria({types:["COMPONENT"]}))if(n.parent.type!=="COMPONENT_SET")CMP[n.name]=n;
const IC={};for(const [n,k] of Object.entries(CMP))if(n.startsWith("Icon/"))IC[n.slice(5)]=k;
function recolor(i,k){if(!i)return;for(const v of i.findAll(x=>"strokes" in x&&x.type!=="INSTANCE")){if(v.strokes&&v.strokes.length)v.strokes=[P(k)];if("fills" in v&&Array.isArray(v.fills)&&v.fills.length&&v.type!=="FRAME")v.fills=[P(k)];}}
const firstInst=i=>i.children.find(x=>x.type==="INSTANCE"&&x.visible);
function icon(n,size,k){const i=IC[n].createInstance();if(size!==16)i.rescale(size/16);recolor(i,k);return i;}
function inst(setName,vn){const s=SETS[setName];if(!s)throw new Error("no set "+setName);const v=s.children.find(x=>x.name===vn);if(!v)throw new Error("no variant "+setName+": "+vn);return v.createInstance();}
function setP(i,props){const cp=i.componentProperties;const o={};for(const [k,v] of Object.entries(props)){const key=Object.keys(cp).find(x=>x.split("#")[0]===k);if(!key)throw new Error("no prop "+k+" on "+i.name);o[key]=v;}i.setProperties(o);return i;}
const BFG={primary:"on-accent",secondary:"fg",ghost:"fg-muted",danger:"on-danger"};
function btnI(variant,size,label,iconStart){const i=inst("Button",`variant=${variant}, size=${size}, state=Default`);const p={Label:label};if(iconStart){p["Icon start"]=true;p["Icon start swap"]=IC[iconStart].id;}setP(i,p);if(iconStart)recolor(firstInst(i),BFG[variant]);return i;}
function ibtnI(variant,size,iconName){const i=inst("IconButton",`variant=${variant}, size=${size}, state=Default`);setP(i,{Icon:IC[iconName].id});recolor(firstInst(i),BFG[variant]);return i;}
const NAMES=["Console / App shell","Identities · Light","Identities · Dark","Identity detail · Light","Identity detail · Dark"];
for(const n of [...page.children])if(NAMES.includes(n.name))n.remove();
const out={};

const shell=AL("VERTICAL",{name:"Console / App shell",itemSpacing:32});page.appendChild(shell);shell.paddingTop=shell.paddingBottom=shell.paddingLeft=shell.paddingRight=48;shell.fills=[P("surface")];strk(shell,"line");shell.cornerRadius=12;
shell.appendChild(await T("Console app shell","text-2xl/semibold","fg"));
{const d=await T("Keyline Console layout parts (src/app/layout). Screens below are assembled from these and the library components; dark screens rebind every variable to Keyline / Dark.","text-md/regular","fg-muted");shell.appendChild(d);d.resize(760,d.height);d.textAutoResize="HEIGHT";}
const row=AL("HORIZONTAL",{name:"Parts",itemSpacing:48});shell.appendChild(row);
const logo=figma.createComponent();logo.name="Console/Logo";logo.resize(20,20);logo.fills=[];
{const fr=figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><rect width="20" height="20" rx="5" fill="#000000"/><rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="none" stroke="#ffffff" stroke-width="2"/><path d="M10 5.5v9" stroke="#ffffff" stroke-width="2"/></svg>');
 for(const ch of [...fr.children])logo.appendChild(ch);fr.remove();const [bg,...rest]=logo.children;bg.fills=[P("accent")];for(const r of rest){if(r.strokes.length)r.strokes=[P("on-accent")];if("fills" in r&&Array.isArray(r.fills)&&r.fills.length)r.fills=[];}}
logo.description="LogoMark — accent tile with an inset keyline frame (src/app/layout/Logo.tsx).";row.appendChild(logo);
const navComps=[];for(const st of ["Default","Hover","Active"]){const k=newComp("state="+st);k.counterAxisAlignItems="CENTER";k.resize(216,32);k.primaryAxisSizingMode="FIXED";k.counterAxisSizingMode="FIXED";padX(k,2);gapB(k,2.5);rad(k,"md");
 if(st==="Hover")k.fills=[P("surface-hover")];if(st==="Active"){k.fills=[P("surface")];strk(k,"line");await k.setEffectStyleIdAsync(ES["light/shadow-xs"].id);}
 const ii=icon("Fingerprint",16,st==="Active"?"fg":st==="Hover"?"fg-muted":"fg-subtle");ii.name="Icon";k.appendChild(ii);
 const t=await T("Identities",st==="Active"?"text-sm/medium":"text-sm/regular",st==="Default"?"fg-muted":"fg");t.name="Label";k.appendChild(t);fill(t,true);
 const cn=await T("24","mono/text-2xs","fg-muted");cn.name="Count";k.appendChild(cn);
 const bar=figma.createRectangle();bar.name="Indicator";k.appendChild(bar);bar.layoutPositioning="ABSOLUTE";bar.resize(2,20);bar.x=-12;bar.y=6;bar.topRightRadius=bar.bottomRightRadius=2;bar.fills=[P("accent")];bar.visible=st==="Active";navComps.push(k);}
const navSet=figma.combineAsVariants(navComps,row);navSet.name="Console/Nav item";navSet.layoutMode="VERTICAL";navSet.itemSpacing=12;navSet.paddingTop=navSet.paddingBottom=navSet.paddingLeft=navSet.paddingRight=24;navSet.primaryAxisSizingMode="AUTO";navSet.counterAxisSizingMode="AUTO";navSet.fills=[P("chrome")];navSet.cornerRadius=8;
navSet.description="Sidebar link (react-aria Link with aria-current=page when active). Active: surface fill, ring line, shadow-xs, 2px accent bar at the sidebar edge.";
{const keys={};keys.Label=navSet.addComponentProperty("Label","TEXT","Identities");keys.Count=navSet.addComponentProperty("Count","BOOLEAN",true);keys.CountT=navSet.addComponentProperty("Count text","TEXT","24");keys.Icon=navSet.addComponentProperty("Icon","INSTANCE_SWAP",IC.Fingerprint.id);
 for(const v of navSet.children){v.findOne(x=>x.name==="Label").componentPropertyReferences={characters:keys.Label};v.findOne(x=>x.name==="Count").componentPropertyReferences={characters:keys.CountT,visible:keys.Count};v.findOne(x=>x.name==="Icon").componentPropertyReferences={mainComponent:keys.Icon};}}
function navI(st,label,ico,count){const i=navSet.children.find(x=>x.name==="state="+st).createInstance();setP(i,{Label:label,Icon:IC[ico].id,Count:count!=null,"Count text":String(count??"")});recolor(firstInst(i),st==="Active"?"fg":"fg-subtle");return i;}
const sb=newComp("Console/Sidebar","VERTICAL");sb.resize(240,900);sb.primaryAxisSizingMode="FIXED";sb.counterAxisSizingMode="FIXED";sb.fills=[P("chrome")];side(sb,"line","right");
{const br=AL("HORIZONTAL",{name:"Brand"});sb.appendChild(br);br.counterAxisAlignItems="CENTER";br.resize(240,48);br.primaryAxisSizingMode="FIXED";br.counterAxisSizingMode="FIXED";fill(br,true);padX(br,4.5);gapB(br,2);side(br,"line","bottom");
 br.appendChild(logo.createInstance());br.appendChild(await T("Keyline","text-md/semibold","fg"));const spc=AL("HORIZONTAL",{name:"Spacer"});br.appendChild(spc);fill(spc,true);
 const chip=AL("HORIZONTAL",{name:"Chip"});padX(chip,1);rad(chip,"xs");strk(chip,"line-strong");chip.appendChild(await T("Console","mono/text-2xs","fg-muted"));br.appendChild(chip);
 const inner=AL("VERTICAL",{name:"Body"});sb.appendChild(inner);fill(inner,true,true);inner.paddingTop=inner.paddingBottom=inner.paddingLeft=inner.paddingRight=12;gapB(inner,4);
 const ws=AL("HORIZONTAL",{name:"Workspace"});inner.appendChild(ws);fill(ws,true);ws.counterAxisAlignItems="CENTER";padX(ws,2.5);padY(ws,2);gapB(ws,2.5);rad(ws,"md");ws.fills=[P("surface")];strk(ws,"line");await ws.setEffectStyleIdAsync(ES["light/shadow-xs"].id);
 const tile=AL("HORIZONTAL",{name:"Avatar"});tile.primaryAxisAlignItems="CENTER";tile.counterAxisAlignItems="CENTER";tile.resize(24,24);tile.primaryAxisSizingMode="FIXED";tile.counterAxisSizingMode="FIXED";rad(tile,"sm");tile.fills=[P("inverse")];tile.appendChild(await T("N","text-xs/medium","fg-inverse"));ws.appendChild(tile);
 const wc=AL("VERTICAL",{name:"Name"});ws.appendChild(wc);fill(wc,true);const wn=await T("Northwind","text-sm/medium","fg");wn.lineHeight={unit:"PIXELS",value:16};wc.appendChild(wn);wc.appendChild(await T("production","mono/text-2xs","fg-muted"));ws.appendChild(icon("ChevronsUpDown",14,"fg-subtle"));
 const nav=AL("VERTICAL",{name:"Nav"});inner.appendChild(nav);fill(nav,true);gapB(nav,0.5);
 const nl=AL("HORIZONTAL",{name:"Group label"});padX(nl,2);nl.paddingBottom=4;nl.appendChild(await T("Access","text-xs/medium","fg-subtle"));nav.appendChild(nl);
 for(const [st,l,ic,cnt] of [["Active","Identities","Fingerprint",24],["Default","Audit log","ScrollText",12],["Default","Settings","Settings",null]]){const i=navI(st,l,ic,cnt);nav.appendChild(i);fill(i,true);}
 const sp2=AL("VERTICAL",{name:"Spacer"});inner.appendChild(sp2);fill(sp2,true,true);
 const co=AL("VERTICAL",{name:"Expiring callout"});inner.appendChild(co);fill(co,true);co.paddingTop=co.paddingBottom=co.paddingLeft=co.paddingRight=10;co.itemSpacing=2;rad(co,"md");co.fills=[P("warning-subtle")];strk(co,"warning-line");
 co.appendChild(await T("4 credentials expiring","text-xs/medium","fg"));const cb=await T("Rotate them before they stop authenticating.","text-xs/regular","fg-muted");co.appendChild(cb);fill(cb,true);cb.textAutoResize="HEIGHT";
 const lk=await T("Review expiring","text-xs/medium","warning-text");lk.textDecoration="UNDERLINE";const lw=AL("VERTICAL",{name:"Link"});lw.paddingTop=4;lw.appendChild(lk);co.appendChild(lw);
 const us=AL("HORIZONTAL",{name:"User"});inner.appendChild(us);fill(us,true);us.counterAxisAlignItems="CENTER";gapB(us,2);padX(us,1.5);us.paddingTop=12;side(us,"line","top");
 const av=AL("HORIZONTAL",{name:"Avatar"});av.primaryAxisAlignItems="CENTER";av.counterAxisAlignItems="CENTER";av.resize(24,24);av.primaryAxisSizingMode="FIXED";av.counterAxisSizingMode="FIXED";av.cornerRadius=12;av.fills=[P("accent-subtle")];strk(av,"accent-line");av.appendChild(await T("YO","mono/text-2xs","accent-text"));us.appendChild(av);
 const uc=AL("VERTICAL",{name:"Name"});us.appendChild(uc);uc.appendChild(await T("You","text-xs/medium","fg"));uc.appendChild(await T("Workspace admin","text-xs/regular","fg-muted"));
 const ck=sb.addComponentProperty("Expiring callout","BOOLEAN",true);co.componentPropertyReferences={visible:ck};}
sb.description="Console sidebar (src/app/layout/Sidebar.tsx): brand, workspace switcher, Access nav, expiring-credentials callout, user.";row.appendChild(sb);
const tb=newComp("Console/TopBar");tb.counterAxisAlignItems="CENTER";tb.resize(1200,48);tb.primaryAxisSizingMode="FIXED";tb.counterAxisSizingMode="FIXED";padX(tb,6);gapB(tb,2);tb.fills=[P("canvas")];side(tb,"line","bottom");
{const bc=inst("Breadcrumbs","levels=2");bc.name="Breadcrumbs";tb.appendChild(bc);const spc=AL("HORIZONTAL",{name:"Spacer"});tb.appendChild(spc);fill(spc,true);
 tb.appendChild(btnI("ghost","sm","Demo","FlaskConical"));const th=ibtnI("ghost","md","Moon");th.name="Theme toggle";tb.appendChild(th);bc.isExposedInstance=true;}
tb.description="Sticky top bar (src/app/layout/TopBar.tsx): breadcrumbs, Demo scenarios menu, theme toggle with tooltip. bg canvas at 85% with backdrop blur in code.";row.appendChild(tb);
out.shell={logo:logo.id,nav:navSet.id,sidebar:sb.id,topbar:tb.id};

async function screen(name,crumbs){const f=AL("HORIZONTAL",{name});page.appendChild(f);f.resize(1440,900);f.primaryAxisSizingMode="FIXED";f.counterAxisSizingMode="AUTO";f.fills=[P("canvas")];f.clipsContent=true;
 const s=sb.createInstance();f.appendChild(s);fill(s,false,true);
 const main=AL("VERTICAL",{name:"Main"});f.appendChild(main);fill(main,true);
 const t=tb.createInstance();main.appendChild(t);fill(t,true);let bc=t.findOne(x=>x.name==="Breadcrumbs"&&x.type==="INSTANCE");if(crumbs.length===3)bc.swapComponent(SETS.Breadcrumbs.children.find(x=>x.name==="levels=3"));setP(bc,{"Item 1":crumbs[0],"Item 2":crumbs[1],"Item 3":crumbs[2]||"release-agent"});
 const ct=AL("VERTICAL",{name:"Content"});main.appendChild(ct);fill(ct,true);ct.paddingTop=ct.paddingBottom=ct.paddingLeft=ct.paddingRight=32;gapB(ct,6);return {f,ct};}
async function pageHeader(ct,eyebrow,titleNodes,desc,actions,eyebrowIcon){const ph=AL("VERTICAL",{name:"PageHeader"});ct.appendChild(ph);fill(ph,true);gapB(ph,1);
 const eb=AL("HORIZONTAL",{name:"Eyebrow",itemSpacing:6});eb.counterAxisAlignItems="CENTER";if(eyebrowIcon)eb.appendChild(icon(eyebrowIcon,12,"fg-muted"));eb.appendChild(await T(eyebrow,"mono/text-2xs-label","fg-muted"));ph.appendChild(eb);
 const tr=AL("HORIZONTAL",{name:"Title row"});ph.appendChild(tr);fill(tr,true);tr.counterAxisAlignItems="CENTER";tr.primaryAxisAlignItems="SPACE_BETWEEN";
 const tl=AL("HORIZONTAL",{name:"Title"});tl.counterAxisAlignItems="CENTER";gapB(tl,2.5);tr.appendChild(tl);for(const n of titleNodes)tl.appendChild(n);
 const ac=AL("HORIZONTAL",{name:"Actions"});gapB(ac,2);tr.appendChild(ac);for(const a of actions)ac.appendChild(a);
 const dw=AL("VERTICAL",{name:"Description"});dw.paddingTop=4;ph.appendChild(dw);const d=await T(desc,"text-md/regular","fg-muted");dw.appendChild(d);d.resize(672,d.height);d.textAutoResize="HEIGHT";return ph;}

{const {f,ct}=await screen("Identities · Light",["Northwind","Identities"]);
 await pageHeader(ct,"Access",[await T("Service identities","text-2xl/semibold","fg")],"Non-human identities with access to the Northwind production workspace: AI agents, service accounts and API keys.",[btnI("primary","md","New identity","Plus")]);
 const st=AL("HORIZONTAL",{name:"Stats"});ct.appendChild(st);fill(st,true);rad(st,"lg");st.fills=[P("surface")];strk(st,"line");st.clipsContent=true;
 const STATS=[["Identities","22","excluding revoked",false],["Agents","10","AI systems with access",false],["Sensitive scopes","6","can write or deploy",false],["Expiring ≤ 7 days","4","need rotation",true]];
 for(let i=0;i<STATS.length;i++){const [l,v,h,warn]=STATS[i];const cell=AL("VERTICAL",{name:l});st.appendChild(cell);fill(cell,true);padX(cell,4);padY(cell,3);gapB(cell,1);if(i>0)side(cell,"line","left");
  cell.appendChild(await T(l,"mono/text-2xs-label","fg-muted"));const vr=AL("HORIZONTAL",{name:"Value"});vr.counterAxisAlignItems="BASELINE";gapB(vr,2);cell.appendChild(vr);vr.appendChild(await T(v,"text-xl/semibold",warn?"warning-text":"fg"));vr.appendChild(await T(h,"text-xs/regular","fg-muted"));}
 const al=inst("Alert","tone=warning");ct.appendChild(al);fill(al,true);setP(al,{Title:"4 credentials expire within 7 days",Body:"billing-sync, incident-scribe, partner-webhooks and 1 more will stop authenticating unless rotated.",Actions:true});
 const tabs=AL("VERTICAL",{name:"Tabs"});ct.appendChild(tabs);fill(tabs,true);const tl=CMP.TabList.createInstance();tabs.appendChild(tl);fill(tl,true);
 const panel=AL("VERTICAL",{name:"TabPanel"});tabs.appendChild(panel);fill(panel,true);panel.paddingTop=16;gapB(panel,3);
 const tbar=AL("HORIZONTAL",{name:"Toolbar"});panel.appendChild(tbar);gapB(tbar,2);tbar.counterAxisAlignItems="CENTER";
 const sf=inst("SearchField","size=sm, state=Default");tbar.appendChild(sf);sf.resize(288,sf.height);setP(sf,{Value:"Filter by name, owner or status"});
 const se=inst("Select","size=sm, state=Default");tbar.appendChild(se);se.resize(160,se.height);setP(se,{"Show label":false,Description:false,Value:"Status  Any"});const sv=se.findOne(x=>x.name==="Value"&&x.type==="TEXT");if(sv)sv.setRangeFills(0,6,[P("fg-muted")]);
 const tbl=AL("VERTICAL",{name:"DataTable"});panel.appendChild(tbl);rad(tbl,"lg");tbl.fills=[P("surface")];strk(tbl,"line");tbl.clipsContent=true;
 tbl.appendChild(CMP["DataTable/Header"].createInstance());
 const ROWS=[["docs-search","key_3Fs5d11","API key","KeyRound","Developer Experience",["repo:read"],"","1m ago","Never",["success","Active"]],["mobile-telemetry","key_9Me2h17","API key","KeyRound","Mobile",["warehouse:write"],"","1m ago","Never",["success","Active"]],["feature-flags","svc_8Ub7f22","Service account","Server","Platform",["secrets:read"],"","1m ago","in 210d",["success","Active"]],["release-agent","agt_7Hq2x01","Agent","Bot","Platform",["repo:read","repo:write"],"+1","4m ago","in 61d",["success","Active"]],["data-analyst","agt_6Lp3t16","Agent","Bot","Data Platform",["warehouse:read"],"","7m ago","in 78d",["success","Active"]],["deploy-runner","svc_6Gh2m09","Service account","Server","Platform",["repo:read","deploy:staging"],"+2","9m ago","in 30d",["success","Active"]],["warehouse-loader","svc_5Pd1q05","Service account","Server","Data Platform",["warehouse:read","warehouse:write"],"","12m ago","in 275d",["success","Active"]],["partner-webhooks","key_5Nq7v14","API key","KeyRound","Integrations",["tickets:read"],"","20m ago","in 6d",["warning","Expires in 6d"]],["security-reviewer","agt_5Ht8u21","Agent","Bot","Security",["repo:read","users:read"],"","25m ago","in 3d",["warning","Expires in 3d"]],["code-review-bot","agt_2Kc7n06","Agent","Bot","Developer Experience",["repo:read"],"","38m ago","in 320d",["success","Active"]]];
 const badgeVar=t=>SETS.Badge.children.find(x=>x.name===`tone=${t}, mono=false`);
 for(const [n,id,ty,ti,ow,sc,more,lu,exp,[tone,lab]] of ROWS){const i=inst("DataTable/Row","state=Default");tbl.appendChild(i);setP(i,{Name:n,ID:id,Type:ty,"Type icon":IC[ti].id,Owner:ow,"Scope 2":sc.length>1,"More scopes":!!more,"More scopes text":more||"+1","Last used":lu,Expires:exp});
  const scc=i.findOne(x=>x.name==="Scopes"&&x.type==="FRAME");const bs=scc?scc.children.filter(x=>x.type==="INSTANCE"):[];if(bs[0])setP(bs[0],{Label:sc[0]});if(sc[1]&&bs[1])setP(bs[1],{Label:sc[1]});
  const stc=i.findOne(x=>x.name==="Status"&&x.type==="FRAME");const sbI=stc&&stc.children.find(x=>x.type==="INSTANCE");if(sbI){if(tone!=="success")sbI.swapComponent(badgeVar(tone));setP(sbI,{Label:lab,Dot:true});}
  const tc=i.findOne(x=>x.name==="Type"&&x.type==="FRAME");if(tc)recolor(tc.children.find(x=>x.type==="INSTANCE"),"fg-subtle");
  if(tone==="warning"){const ev=i.findOne(x=>x.name==="Expires value"&&x.type==="TEXT");if(ev){ev.fills=[P("warning-text")];await ev.setTextStyleIdAsync(S["text-sm/medium"]);}}}
 const ft=CMP["DataTable/Footer"].createInstance();tbl.appendChild(ft);setP(ft,{Range:"1–10 of 24"});
 out.identities=f.id;}

{const {f,ct}=await screen("Identity detail · Light",["Northwind","Identities","release-agent"]);
 const title=await T("release-agent","text-2xl/semibold","fg");title.fontName={family:"Geist Mono",style:"SemiBold"};title.letterSpacing={unit:"PERCENT",value:0};
 const bd=inst("Badge","tone=success, mono=false");setP(bd,{Label:"Active",Dot:true});
 await pageHeader(ct,"Agent · production",[title,bd],"Prepares release notes, bumps versions and opens release PRs.",[btnI("secondary","md","Rotate credential","RotateCw"),ibtnI("secondary","md","MoreHorizontal")],"Bot");
 const tabs=AL("VERTICAL",{name:"Tabs"});ct.appendChild(tabs);fill(tabs,true);const tl=CMP.TabList.createInstance();tabs.appendChild(tl);fill(tl,true);
 const tks=tl.children.filter(x=>x.type==="INSTANCE");setP(tks[0],{Label:"Overview",Count:false});setP(tks[1],{Label:"Scopes","Count text":"3"});setP(tks[2],{Label:"Activity",Count:false});tks[3].visible=false;
 const grid=AL("HORIZONTAL",{name:"Overview grid"});tabs.appendChild(grid);fill(grid,true);grid.paddingTop=16;gapB(grid,4);
 async function card(parent,title){const cd=AL("VERTICAL",{name:"Card · "+title});parent.appendChild(cd);rad(cd,"lg");cd.fills=[P("surface")];strk(cd,"line");cd.clipsContent=true;
  const h=AL("HORIZONTAL",{name:"Card header"});cd.appendChild(h);fill(h,true);padX(h,4);padY(h,3);side(h,"line","bottom");h.appendChild(await T(title,"text-sm/semibold","fg"));
  const b=AL("VERTICAL",{name:"Card body"});cd.appendChild(b);fill(b,true);padX(b,4);padY(b,4);return {cd,b};}
 const dcard=await card(grid,"Details");fill(dcard.cd,true);const db=dcard.b;db.paddingTop=db.paddingBottom=20;gapB(db,3);
 for(const [k,v] of [["Identity ID","agt_7Hq2x01"],["Owner","Platform"],["Environment","production"],["Runtime","Claude · tool use"],["Created","Jul 29, 2026"],["Last used","4m ago"],["Credential expires","Feb 15, 2027 · in 61d"]]){const r=AL("HORIZONTAL",{name:k});db.appendChild(r);fill(r,true);gapB(r,4);r.counterAxisAlignItems="CENTER";
  const kt=await T(k,"text-sm/regular","fg-muted");r.appendChild(kt);kt.resize(160,kt.height);kt.textAutoResize="HEIGHT";
  if(k==="Identity ID"){const w=AL("HORIZONTAL",{name:"Value"});gapB(w,1);w.counterAxisAlignItems="CENTER";w.appendChild(await T(v,"mono/text-xs","fg"));w.appendChild(ibtnI("ghost","sm","Copy"));r.appendChild(w);r.paddingTop=r.paddingBottom=0;}
  else if(k==="Environment"){const b=inst("Badge","tone=neutral, mono=true");setP(b,{Label:v});r.appendChild(b);}
  else r.appendChild(await T(v,"text-sm/regular","fg"));}
 const aside=AL("VERTICAL",{name:"Aside"});grid.appendChild(aside);aside.resize(320,10);aside.counterAxisSizingMode="FIXED";aside.primaryAxisSizingMode="AUTO";gapB(aside,4);
 {const {cd,b}=await card(aside,"Usage · last 24h");fill(cd,true);gapB(b,1);b.appendChild(await T("1.3K","text-xl/semibold","fg"));b.appendChild(await T("authenticated requests","text-xs/regular","fg-muted"));}
 {const {cd,b}=await card(aside,"Access");fill(cd,true);gapB(b,1);b.appendChild(await T("3","text-xl/semibold","fg"));b.appendChild(await T("scopes granted, 1 sensitive","text-xs/regular","fg-muted"));const bw=AL("HORIZONTAL",{name:"Sensitive"});bw.paddingTop=8;b.appendChild(bw);const wb=inst("Badge","tone=warning, mono=true");setP(wb,{Label:"repo:write"});bw.appendChild(wb);}
 out.detail=f.id;}

const darkOf=v=>{if(!v)return null;if(cname[v.variableCollectionId]!=="Keyline / Light")return null;return DD[v.name]||null;};
function rebindPaints(arr){if(!Array.isArray(arr)||!arr.length)return null;let ch=false;const res=arr.map(p=>{const id=p.boundVariables&&p.boundVariables.color&&p.boundVariables.color.id;const d=id&&darkOf(byId[id]);if(!d)return p;ch=true;return figma.variables.setBoundVariableForPaint(p,"color",d);});return ch?res:null;}
async function toDark(src,name){const f=src.clone();f.name=name;f.x=src.x+src.width+160;f.y=src.y;let n=0;
 for(const node of [f,...f.findAll(()=>true)]){if("fills" in node&&node.fills!==figma.mixed){const r=rebindPaints(node.fills);if(r){node.fills=r;n++;}}
  if(node.type==="TEXT"&&node.fills===figma.mixed){for(const s of node.getStyledTextSegments(["fills"])){const r=rebindPaints(s.fills);if(r){node.setRangeFills(s.start,s.end,r);n++;}}}
  if("strokes" in node&&Array.isArray(node.strokes)){const r=rebindPaints(node.strokes);if(r){node.strokes=r;n++;}}
  if("effectStyleId" in node&&typeof node.effectStyleId==="string"&&node.effectStyleId){const st=Object.values(ES).find(e=>e.id===node.effectStyleId);if(st&&st.name.startsWith("light/")){await node.setEffectStyleIdAsync(ES["dark/"+st.name.slice(6)].id);n++;}}}
 return {id:f.id,rebound:n};}
const idL=await figma.getNodeByIdAsync(out.identities),dtL=await figma.getNodeByIdAsync(out.detail);
shell.x=0;shell.y=0;idL.x=0;idL.y=shell.height+160;dtL.x=0;dtL.y=idL.y+idL.height+160;
out.identitiesDark=await toDark(idL,"Identities · Dark");out.detailDark=await toDark(dtL,"Identity detail · Dark");
out.sizes={shell:[Math.round(shell.width),Math.round(shell.height)],identities:Math.round(idL.height),detail:Math.round(dtL.height)};
await idL.screenshot({scale:0.6});await (await figma.getNodeByIdAsync(out.identitiesDark.id)).screenshot({scale:0.6});await dtL.screenshot({scale:0.5});await (await figma.getNodeByIdAsync(out.detailDark.id)).screenshot({scale:0.5});
return out;