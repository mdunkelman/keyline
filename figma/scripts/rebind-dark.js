const page=await figma.getNodeByIdAsync("2010:18");await figma.setCurrentPageAsync(page);
const cols=await figma.variables.getLocalVariableCollectionsAsync();const cname={};for(const c of cols)cname[c.id]=c.name;
const vars=await figma.variables.getLocalVariablesAsync();const byId={},DD={};for(const v of vars){byId[v.id]=v;if(cname[v.variableCollectionId]==="Keyline / Dark")DD[v.name]=v;}
const ES={};for(const e of await figma.getLocalEffectStylesAsync())ES[e.name]=e;const ESid={};for(const e of Object.values(ES))ESid[e.id]=e;
const fonts=new Set();
const darkOf=v=>v&&cname[v.variableCollectionId]==="Keyline / Light"?DD[v.name]||null:null;
function rb(arr){if(!Array.isArray(arr)||!arr.length)return null;let ch=false;const r=arr.map(p=>{const id=p.boundVariables&&p.boundVariables.color&&p.boundVariables.color.id;const d=id&&darkOf(byId[id]);if(!d)return p;ch=true;return figma.variables.setBoundVariableForPaint(p,"color",d);});return ch?r:null;}
const report={};
for(const rootId of ["2024:1284","2024:1938"]){let passes=[];
 for(let pass=0;pass<8;pass++){const root=await figma.getNodeByIdAsync(rootId);let n=0;
  // collect ids, then re-resolve each by id right before writing (fresh handle)
  const ids=[root.id,...root.findAll(()=>true).map(x=>x.id)];
  for(const id of ids){const node=await figma.getNodeByIdAsync(id);if(!node)continue;
   if(node.type==="TEXT"){for(const s of node.getStyledTextSegments(["fontName"]))fonts.add(JSON.stringify(s.fontName));}
   if(node.type==="TEXT"&&node.fills===figma.mixed){const segs=node.getStyledTextSegments(["fills"]);for(const s of segs){const r=rb(s.fills);if(r){await Promise.all([...fonts].map(f=>figma.loadFontAsync(JSON.parse(f))));node.setRangeFills(s.start,s.end,r);n++;}}}
   else if("fills" in node){const r=rb(node.fills);if(r){if(node.type==="TEXT")for(const s of node.getStyledTextSegments(["fontName"]))await figma.loadFontAsync(s.fontName);node.fills=r;n++;}}
   if("strokes" in node&&Array.isArray(node.strokes)){const r=rb(node.strokes);if(r){node.strokes=r;n++;}}
   if("effectStyleId" in node&&typeof node.effectStyleId==="string"&&node.effectStyleId){const st=ESid[node.effectStyleId];if(st&&st.name.startsWith("light/")){await node.setEffectStyleIdAsync(ES["dark/"+st.name.slice(6)].id);n++;}}}
  passes.push(n);if(n===0)break;}
 // verify: count remaining light bindings
 const root=await figma.getNodeByIdAsync(rootId);let left=0;const leftNames=[];
 for(const node of [root,...root.findAll(()=>true)]){for(const key of ["fills","strokes"]){if(!(key in node))continue;const arr=node[key];if(!Array.isArray(arr))continue;for(const p of arr){const id=p.boundVariables&&p.boundVariables.color&&p.boundVariables.color.id;if(id&&darkOf(byId[id])){left++;if(leftNames.length<8)leftNames.push(node.name+"/"+key);}}}
  if(node.type==="TEXT"&&node.fills===figma.mixed)for(const s of node.getStyledTextSegments(["fills"]))for(const p of s.fills){const id=p.boundVariables&&p.boundVariables.color&&p.boundVariables.color.id;if(id&&darkOf(byId[id])){left++;if(leftNames.length<8)leftNames.push(node.name+"/mixed");}}}
 report[rootId]={passes,left,leftNames};}
const d1=await figma.getNodeByIdAsync("2024:1284"),d2=await figma.getNodeByIdAsync("2024:1938");
await d1.screenshot({scale:0.6});await d2.screenshot({scale:0.5});
const light=await figma.getNodeByIdAsync("2024:180");const tbl=light.findOne(n=>n.name==="DataTable");if(tbl)await tbl.screenshot({scale:1});
const dl=await figma.getNodeByIdAsync("2024:1062");const ph=dl.findOne(n=>n.name==="PageHeader");if(ph)await ph.screenshot({scale:2});
return report;