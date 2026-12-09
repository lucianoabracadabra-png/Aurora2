import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
const root='dist',manifest=JSON.parse(fs.readFileSync(path.join(root,'.vite/manifest.json'),'utf8'));
const entry=Object.keys(manifest).filter(k=>manifest[k].isEntry);
const seen=new Set(),assets=new Set();
function visit(key){if(seen.has(key)||!manifest[key])return;seen.add(key);const chunk=manifest[key];if(chunk.file.endsWith('.js'))assets.add(chunk.file);for(const dep of chunk.imports??[])visit(dep)}
for(const key of entry)visit(key);
if(!assets.size)throw Error('No initial JS assets in Vite manifest');
function size(files){let raw=0,gzip=0;for(const file of files){const bytes=fs.readFileSync(path.join(root,file));raw+=bytes.length;gzip+=gzipSync(bytes).length}return {raw,gzip,files:files.size}}
const initial=size(assets),total=size(new Set(Object.values(manifest).map(x=>x.file).filter(x=>x.endsWith('.js'))));
console.log('AURORA_BUILD_METRICS '+JSON.stringify({initial,total,entries:entry}));

// Guard against accidental eager imports during Cosmic UI. Baseline a480baf: 1,473,037 raw / 417,106 gzip bytes.
const budget={raw:1550000,gzip:440000};
if(initial.raw>budget.raw||initial.gzip>budget.gzip)throw Error('Initial JavaScript budget exceeded: '+JSON.stringify({initial,budget}));
