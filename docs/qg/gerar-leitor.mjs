import {readFileSync,writeFileSync} from 'node:fs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const data=n=>JSON.stringify(JSON.parse(read(n+'.json')).entries).replaceAll('<','\\u003c')
const html=read('leitor.template.html').replace('/*RULES*/',()=>read('regras.mjs').replaceAll('export ','')).replace('/*CATALOG*/',()=>data('catalogo')).replace('/*CORE*/',()=>data('core'))
writeFileSync(process.argv[2]||'Livro-da-Casa.html',html)
