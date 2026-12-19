import {guidance} from "./public-data.js";
const categories=["timing","adoption","support","sentiment"];
const el=(id)=>document.getElementById(id);
export function classify(values){
 const {days,usage,cases,sentiment}=values;
 if (![days,usage,cases].every(Number.isInteger)||days<0||days>3650||usage<0||usage>100||cases<0||cases>10000||!["Positive","Neutral","Concerned","Unknown"].includes(sentiment)) return {ok:false,reason:"Enter valid whole-number signals and a sentiment."};
 const flags=[days<=30,usage<50,cases>0,["Concerned","Unknown"].includes(sentiment)];
 const evidence=categories.map((category,i)=>({id:"E"+(i+1),category,attention:flags[i]}));
 const n=flags.filter(Boolean).length;
 return {ok:true,priority:n>=3?"High":n>=1?"Moderate":"Routine",evidence,limitation:"Planning flags, not a prediction of churn."};
}
export function readEvidence(){
 if(!el("case"))return {ok:false,reason:"No account form on this page."};
 if(!el("case").checkValidity())return {ok:false,reason:"Enter valid account signals."};
 return classify({days:Number(el("days").value),usage:Number(el("usage").value),cases:Number(el("cases").value),sentiment:el("sentiment").value});
}
function render(){
 const state=readEvidence();
 const out=el("result");
 if(!out)return;
 out.replaceChildren();
 const title=document.createElement("h3");title.textContent=state.ok?"Priority: "+state.priority:state.reason;out.append(title);
 if(state.ok){for(const item of state.evidence){const row=document.createElement("p");row.textContent=item.id+" · "+item.category+" — "+(item.attention?"Review required":"No flag");out.append(row);}const note=document.createElement("small");note.textContent=state.limitation;out.append(note);}
}
if(typeof document!=="undefined"){
 const list=el("public-guidance");for(const item of guidance){const li=document.createElement("li");const strong=document.createElement("strong");strong.textContent=item.title;li.append(strong,document.createTextNode(" — "+item.detail));list.append(li);}
 if(el("case")){el("case").addEventListener("submit",e=>{e.preventDefault();render();});el("case").addEventListener("input",render);render();}
}
