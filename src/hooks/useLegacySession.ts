import {useEffect,useState} from 'react';
import type {AuthSession} from '../services/storageApi';
import {canUseGmView,loadLegacySession,parseLegacySession,readLocal,writeLocal} from '../services/sessionPolicy';
export function useLegacySession(){
 const [authSession,updateSession]=useState<AuthSession|null>(loadLegacySession);
 const [gmRequested,setIsGmView]=useState(()=>readLocal('arcana_is_gm_view')==='true');
 const isGmView=canUseGmView(authSession,gmRequested);
 const setAuthSession=(next:AuthSession|null)=>updateSession(parseLegacySession(next));
 useEffect(()=>{writeLocal('arcana_auth_session',authSession?JSON.stringify(authSession):null)},[authSession]);
 useEffect(()=>{writeLocal('arcana_is_gm_view',isGmView?'true':'false')},[isGmView]);
 return {authSession,setAuthSession,isGmView,setIsGmView};
}
