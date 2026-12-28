// usage: node art/gen.mjs name1 name2 ...   (runs Codex once per prompt file, 5 at a time)
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(), bin=path.join(process.env.LOCALAPPDATA,'OpenAI/Codex/bin');
const codex=fs.readdirSync(bin).map(d=>path.join(bin,d,'codex.exe')).filter(f=>fs.existsSync(f)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0];
const names=process.argv.slice(2), refDefault=path.join(root,'art/raw/title.png');
async function one(n){
  const p=JSON.parse(fs.readFileSync(`art/prompts/${n}.json`,'utf8'));
  const refs=(p.refs||['title']).map(r=>path.join(root,`art/raw/${r}.png`)).filter(f=>fs.existsSync(f));
  const prompt=`Use your built-in image generation tool exactly once to create ONE image, then copy the generated PNG file to "${n}.png" in the current working directory (overwrite if it exists). Do not draw with code, do not post-process, do not resize. Reply with only the final pixel size.\n${refs.length&&!p.noref?'The attached image(s) are style and character references: match their art style, line quality and colours.\n':''}\nIMAGE SPEC\n${p.prompt}`;
  const args=['exec','--skip-git-repo-check','--ephemeral','-s','workspace-write','--effort','low','-C',path.join(root,'art/raw')];
  for(const r of (p.noref?[]:refs)) args.push('-i',r);
  args.push('-');
  const t=Date.now();
  await new Promise(res=>{const c=spawn(codex,args,{stdio:['pipe','pipe','pipe']});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.stdin.end(prompt);
    c.on('close',code=>{fs.writeFileSync(`art/log/${n}.txt`,o);const ok=fs.existsSync(`art/raw/${n}.png`)&&fs.statSync(`art/raw/${n}.png`).mtimeMs>t;console.log(n,ok?'OK':'FAILED','exit',code,((Date.now()-t)/1000|0)+'s');res()})});
}
const q=[...names];await Promise.all([...Array(5)].map(async()=>{while(q.length)await one(q.shift())}));
