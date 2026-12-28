// รวมเกมทั้งหมดเป็นไฟล์ HTML เดียว เปิดได้โดยไม่ต้องต่ออินเทอร์เน็ต: node build.mjs
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)), g=(...p)=>path.join(root,'docs',...p), txt=f=>fs.readFileSync(f,'utf8'), b64=f=>fs.readFileSync(f).toString('base64');
let h=txt(g('index.html'));
const css=txt(g('fonts.css')), files=[...new Set([...css.matchAll(/url\((fonts\/[^)]+)\)/g)].map(m=>m[1]))];
let fonts=css; for(const f of files) fonts=fonts.replaceAll(`url(${f})`,`url(data:font/woff2;base64,${b64(g(f))})`);
h=h.replace('<link rel="stylesheet" href="fonts.css">',()=>`<style>${fonts}</style>`);
const A={}; for(const f of fs.readdirSync(g('img'))) if(f.endsWith('.webp')) A[f.slice(0,-5)]='data:image/webp;base64,'+b64(g('img',f));
const V={}; for(const f of fs.readdirSync(g('voice'))) if(f.endsWith('.mp3')) V[f.slice(0,-4)]=b64(g('voice',f));
h=h.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g,'').replace(/href="(icons\/[^"]+)"/g,(_,f)=>`href="data:image/png;base64,${b64(g(f))}"`);
let first=true;
h=h.replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,f)=>{ const js=txt(g(f)).replace(/<\/script/gi,'<\\/script'); const pre=first?`<script>window.ASSETS=${JSON.stringify(A)};window.VDATA=${JSON.stringify(V)}</script>\n`:''; first=false; return `${pre}<script>\n${js}\n</script>` });
const left=[...h.matchAll(/(?:src|href)="(?!data:|#)([^"$]+)"/g)].map(m=>m[1]); if(left.length) console.log('ยังอ้างไฟล์นอก:',left);
const out=path.join(root,'นักแยกสารผจญภัย.html'); fs.writeFileSync(out,h); console.log(path.basename(out),(h.length/1048576).toFixed(1)+' MB',Object.keys(A).length+' ภาพ',Object.keys(V).length+' เสียง');
