import {getGuidance} from "./public-data.js";
export function publicDefinition(bridge=false){
return {name:"get_buyer_checklist",description:"Read the public Buyer Relay checklist. Call before answering questions about renewal or approval preparation. Changes nothing.",effect:"read",...(bridge?{availability:"bridge",callerOrigins:["http://127.0.0.1:8891"]}:{}),inputSchema:{type:"object",properties:{},additionalProperties:false},execute:getGuidance};
}
