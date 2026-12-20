"use strict";
const el = id => document.getElementById(id);
const fmt = m => m >= 1000 ? (m / 1000).toFixed(m % 1000 ? 1 : 0) + " km" : Math.round(m) + " m";
const colors = {severe:"#8a1d38",high:"#b54724",elevated:"#a16917",caution:"#5a7284",lower:"#137971"};
const ranks = {severe:4,high:3,elevated:2,caution:1,lower:0};
const labels = {severe:"Very dense",high:"Dense",elevated:"Moderate",caution:"Shallow",lower:"Lower risk"};
const nowIST = () => new Date(Date.now()+19800000).toISOString().slice(0,16);
const hourText = t => t.replace("T"," ").slice(11,16);
const dateText = t => t.slice(0,10)+" · "+hourText(t)+" IST";
let job = 0;
const setBusy = msg => {el("status").textContent = msg;el("badge").textContent="Checking…"; el("badge").style.color="";el("distance").textContent="—";el("risk-title").textContent="Checking conditions…";el("advice").textContent="";el("hours").replaceChildren();el("recommendation").hidden=true;el("notice").style.borderColor="#5a7284";};
function error(message){el("status").textContent=message;el("badge").textContent="Unavailable";el("risk-title").textContent="No assessment available";el("advice").textContent="Try again, enter visibility manually, or use the clearly labelled demo.";}
async function assess(m){
  const r=await fetch("/api/assess?visibility="+encodeURIComponent(m));
  if(!r.ok) throw Error("Visibility assessment failed.");
  return r.json();
}
async function render(readings, source, place, note, request){
  const rows = await Promise.all(readings.map(async v=>({...v,risk:await assess(v.m)})));
  if(request!==job)return;
  const first=rows[0], risk=first.risk;
  el("source").textContent=source;
  el("location").textContent=place;
  el("status").textContent=note;
  el("badge").textContent=labels[risk.level];
  el("badge").style.color=colors[risk.level];
  el("badge").style.background="#f0f4f5";
  el("notice").style.borderColor=colors[risk.level];
  el("distance").textContent=fmt(first.m);
  el("risk-title").textContent=risk.title;
  el("advice").textContent=risk.advice;
  el("hours").replaceChildren();
  rows.forEach((v,i)=>{
    const d=document.createElement("div");d.className="hour"+(i===0?" selected":""); d.style.borderTopColor=colors[v.risk.level];
    const time=document.createElement("span");time.textContent=v.t?hourText(v.t):"Manual";
    const dist=document.createElement("b");dist.textContent=fmt(v.m); const label=document.createElement("span");label.textContent=labels[v.risk.level];
    d.append(time,dist,label);el("hours").append(d);
  });
  const recommendation=el("recommendation");
  if(rows.length>1){
    const better=rows.slice(1).find(v=>ranks[v.risk.level]<ranks[first.risk.level]);
    recommendation.textContent=better
      ? "Potential lower-risk window: "+dateText(better.t)+" ("+fmt(better.m)+"). Conditions may change; recheck before departure."
      : "No lower visibility-risk category in the displayed hours. Consider delaying further and check official advisories.";
    recommendation.hidden=false;
  }else{recommendation.hidden=true;}
}
async function demo(){
  const request=++job;setBusy("Loading sample…");
  const values=[120,180,420,850,1900,3200];
  try{await render(values.map((m,i)=>({m,t:"2026-12-20T"+String(6+i).padStart(2,"0")+":00"})),"DEMO DATA","Indore · sample commute","Illustrative winter morning, 20 Dec 2026. These are not live weather readings.",request);}catch(e){if(request===job)error(e.message);}
}
el("sample").addEventListener("click",demo);
el("manual").addEventListener("submit",async e=>{
  e.preventDefault();const request=++job;setBusy("Assessing manual input…");
  try{await render([{m:Number(el("visibility").value)}],"MANUAL INPUT","Your visibility reading","User-entered value, not a verified forecast.",request);}catch(e){if(request===job)error(e.message);}
});
el("forecast").addEventListener("submit",async e=>{
  e.preventDefault();
  const departure=el("departure").value, request=++job;
  const city=el("city"), place=city.options[city.selectedIndex].text, [lat,lon]=city.value.split(",");
  const requestedHour=departure.slice(0,13)+":00";
  el("source").textContent="OPEN-METEO FORECAST";el("location").textContent=place;setBusy("Fetching hourly forecast…");
  try{
    if(departure<nowIST().slice(0,13)+":00")throw Error("Choose a current or future departure hour.");
    const params=new URLSearchParams({latitude:lat,longitude:lon,hourly:"visibility",timezone:"Asia/Kolkata",forecast_days:"7"});
    const r=await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error("Forecast service did not respond successfully.");
    const data=await r.json(), idx=data.hourly?.time.indexOf(requestedHour);
    if(idx===undefined||idx<0)throw Error("Choose a departure within the seven-day forecast.");
    const readings=data.hourly.time.slice(idx,idx+6).map((t,i)=>({t,m:data.hourly.visibility[idx+i]}));
    if(readings.some(v=>typeof v.m!=="number"||!Number.isFinite(v.m)))throw Error("Visibility forecast is missing for one or more hours.");
    await render(readings,"OPEN-METEO FORECAST",place,"Forecast for "+dateText(requestedHour)+". Hourly values; checked at "+new Date().toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata"})+" IST.",request);
  }catch(e){if(request===job)error("Could not retrieve forecast. "+e.message);}
});
el("departure").value=nowIST().slice(0,13)+":00";
el("departure").min=el("departure").value;
fetch("/api/runtime").then(r=>r.json()).then(r=>{el("runtime").textContent=r.vendor.includes("Amazon")?"Amazon Corretto · "+r.version:"Java · "+r.vendor+" "+r.version;}).catch(()=>{el("runtime").textContent="Java runtime unavailable";});
demo();
