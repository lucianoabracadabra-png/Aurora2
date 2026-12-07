import type {ExcelRow} from '../data/arsenalSpreadsheetData';
export const foldSearch=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
export function searchCatalogRows(rows:ExcelRow[],query:string):ExcelRow[]{
 const terms=foldSearch(query).trim().split(/\s+/).filter(Boolean);
 if(!terms.length)return rows;
 return rows.filter(row=>{const haystack=foldSearch(row.cells.join(' '));return terms.every(term=>haystack.includes(term))});
}
export function catalogPage<T>(rows:T[],requested:number,size=40){
 const pageSize=Number.isInteger(size)&&size>0?size:40;
 const pages=Math.max(1,Math.ceil(rows.length/pageSize));
 const page=Math.min(pages-1,Math.max(0,Number.isFinite(requested)?Math.floor(requested):0));
 return {page,pages,rows:rows.slice(page*pageSize,(page+1)*pageSize),total:rows.length};
}
