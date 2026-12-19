import {publicDefinition} from "./public-actions.js";
import { readEvidence } from "./workspace.js";
export function registerActions(actions){actions.register(publicDefinition());actions.register({name:"read_account_evidence",description:"Read current anonymous risk categories and flags from the visible account form. Call before preparing a personalized renewal plan. No names or notes are returned.",effect:"read",inputSchema:{type:"object",properties:{},additionalProperties:false},execute:readEvidence});}
