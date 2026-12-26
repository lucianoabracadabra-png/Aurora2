export const fib=[1,1,2,3,5,8,13], nomes=['Trivial','Comum','Incomum','Raro','Épico','Lendário','Transcendental'], qual=['Fracassado','Deficiente','Imperfeito','Satisfatório','Superior','Excepcional','Primoroso']
export const matriz=[[1,1,1,2,2],[1,1,2,2,3],[1,2,2,3,4],[2,2,3,4,5],[2,3,4,5,6],[3,4,5,6,8],[3,5,6,8,10]]
export const testes=(r,d)=>matriz[r-1][[7,30,90,365].filter(x=>d>x).length]
const check=(b,s)=>{if(!b)throw Error(s)}
const inteiro=(x,min=0,max=1e7)=>Number.isSafeInteger(x)&&x>=min&&x<=max
export function cotar(base,q,R,C,E,estoque){
 check(inteiro(base,1,1e9)&&inteiro(q,1,10000)&&inteiro(estoque)&&[R,C,E].every(x=>inteiro(x,1,7)),'Preencha preço do lote em cobres, quantidade, estoque e pressões de 1 a 7.')
 const qtd=Math.min(q,estoque),deci=R+C+E-2
 return {qtd,pendente:q-qtd,cobres:Math.floor((base*qtd*deci+5)/10),percentual:deci*10}
}
export function venda(estoque,demanda,sucessos,preco,custo,despesas,recebido,pago){
 check([estoque,demanda,sucessos,preco,custo,despesas,recebido,pago].every(x=>inteiro(x)),'Informe valores inteiros não negativos.')
 const lotes=Math.min(estoque,demanda,sucessos)
 return {lotes,receita:lotes*preco,margem:lotes*(preco-custo)-despesas,caixa:recebido-pago,restam:estoque-lotes}
}
export function trabalho(rows,oficial,meta,r,notas,total){
 check(inteiro(oficial)&&meta>0&&inteiro(r,1,7)&&inteiro(total,1,10),'Confira data, meta e raridade.')
 const hist=new Map()
 let je=0,pd=0,min=Infinity,max=-1
 for(const [op,slot,a,b,d] of rows){
  check(op&&slot&&inteiro(a)&&inteiro(b)&&a<b&&b<=oficial&&[.5,1,2,3,5].includes(d),'Use pessoa, estação, início, fim e dedicação. O fim não pode ultrapassar a data oficial.')
  for(const [p,s,x,y] of hist.values())check(!(a<y&&x<b&&(op===p||slot===s)),'Pessoa ou estação em duplicidade no mesmo período.')
  hist.set(hist.size,[op,slot,a,b]);je+=(b-a)*d;pd+=b-a;min=Math.min(min,a);max=Math.max(max,b)
 }
 check(notas.length<=total&&notas.every(n=>inteiro(n,0,10000)),'Use os sucessos líquidos de cada avaliação válida, sem exceder a quantidade prevista.')
 const media=notas.length?notas.reduce((a,b)=>a+b,0)/notas.length:null
 const nivel=media===null?-1:media<=0?0:media<.5?1:media<1?2:media<1.5?3:media<2?4:media<3?5:6
 const elegivel=Math.min(je,meta),xp=nivel<0?null:Math.round(elegivel*fib[r-1]*[0,.25,.5,1,1.25,1.5,2][nivel]*10)/100
 return {pessoas:new Set(rows.map(x=>x[0])).size,pd,je,elegivel,dedicacao:pd?je/pd:0,decorridos:pd?oficial-min:0,media,nivel,xp,pendentes:total-notas.length,pronto:je>=meta&&notas.length===total}
}
