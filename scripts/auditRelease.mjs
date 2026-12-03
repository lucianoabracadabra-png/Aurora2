import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const pkg=JSON.parse(read('package.json')),lock=read('bun.lock'),workspace=lock.slice(0,lock.indexOf('"packages":'));
const mismatches=Object.entries({...pkg.dependencies,...pkg.devDependencies}).filter(([name,range])=>!workspace.includes(JSON.stringify(name)+': '+JSON.stringify(range))).map(([name])=>name);
const schema=read('supabase_schema.sql');
const publicPolicies=[...schema.matchAll(/CREATE POLICY[\s\S]*?;/gi)].filter(m=>/TO\s+public/i.test(m[0])&&/(USING|WITH CHECK)\s*\(true\)/i.test(m[0])).length;
const results={manifestLockMismatches:mismatches,publicUnrestrictedPolicies:publicPolicies,releaseReady:mismatches.length===0&&publicPolicies===0};
console.log(JSON.stringify(results,null,2));
if(!results.releaseReady)process.exitCode=1;
