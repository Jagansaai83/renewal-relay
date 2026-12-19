import {boot} from "./runtime/index.js";
const status=document.querySelector("#assistant-status");
try {
 const {engine}=await boot("#agent-app",{originUrl:new URL("./",import.meta.url).href,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",import.meta.url).href});
 const builtinConsent=engine.onConsent;
 engine.onConsent=async info=>{
   if(info.kind==="network") {
     if(info.requestText !== "Return the public procurement checklist.") {
       status.textContent="Partner request rejected: only the fixed public checklist query is allowed.";
       return "decline";
     }
   }
   const pending=builtinConsent(info);
   for (const button of document.querySelectorAll(".ns-consent-actions button[data-d='always']")) button.remove();
   const decision=await pending;
   status.textContent=decision==="decline"?"Partner contact declined; no result requested.":"Partner contact approved for this request only.";
   return decision==="always"?"allow":decision;
 };
 status.textContent="Assistant ready. Add a provider key in AI model settings to chat.";
} catch(error) {status.textContent="Assistant failed to load. The manual workspace remains available.";console.error(error);}
