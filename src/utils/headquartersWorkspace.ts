import type {CampaignWorkspaceState} from '../types';
import {createHeadquarters,validateHeadquarters,type Headquarters} from './headquarters';
export type HQActor={role:'gamemaster'|'player'|'guest';username:string};
export interface HeadquartersSnapshot {headquarters:Headquarters; persisted:boolean}
export function resolveHeadquarters(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor):HeadquartersSnapshot{
 const campaign=workspace.campaigns.find(c=>c.id===campaignId);
 if(!campaign||(actor.role!=='gamemaster'&&(actor.role!=='player'||!campaign.characterUsernames.includes(actor.username))))throw Error('Esta sessão não pertence à campanha selecionada.');
 const stored=workspace.headquarters&&Object.hasOwn(workspace.headquarters,campaignId)?workspace.headquarters[campaignId]:undefined;
 if(stored!==undefined&&!validateHeadquarters(stored))throw Error('Ficha de QG incompatível ou inválida. A versão existente foi preservada.');
 return {headquarters:stored===undefined?createHeadquarters(campaignId):stored as Headquarters,persisted:stored!==undefined};
}
export function prepareHeadquartersSave(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,draft:Headquarters,expectedRevision:number,updatedAt:string){
 if(actor.role!=='gamemaster'||!gmView)throw Error('Apenas o mestre em modo GM pode editar a ficha.');
 if(!validateHeadquarters(draft)||draft.revision!==expectedRevision)throw Error('Ficha inválida.');
 const current=resolveHeadquarters(workspace,campaignId,actor);
 if(current.headquarters.revision!==expectedRevision)throw Error('Conflito: outro mestre atualizou este QG. Recarregue antes de confirmar.');
 const headquarters={...draft,revision:expectedRevision+1};
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}
