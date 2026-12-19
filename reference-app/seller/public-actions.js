import {getGuidance} from "./public-data.js";
export function publicDefinition(bridge=false){
return {name:"get_renewal_guidance",description:"Read the public Renewal Relay checklist. Call before answering questions about renewal or approval preparation. Changes nothing.",effect:"read",...(bridge?{availability:"bridge",callerOrigins:["http://localhost:8892"]}:{}),inputSchema:{type:"object",properties:{},additionalProperties:false},execute:getGuidance};
}
