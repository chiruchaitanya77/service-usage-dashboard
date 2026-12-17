
const $=id=>document.getElementById(id);
async function load(){
 const q=new URLSearchParams({service:$("service").value,from:$("from").value,to:$("to").value});
 const d=await (await fetch("/api/summary?"+q)).json();
 if($("service").options.length===1)d.services.forEach(s=>$("service").add(new Option(s,s)));
 const s=d.summary;
 $("cards").innerHTML=[["Requests",s.requests.toLocaleString()],["Error rate",s.errorRate.toFixed(2)+"%"],["Avg p95",Math.round(s.avgP95)+" ms"],["Cost","$"+s.cost.toFixed(2)]]
 .map(x=>`<div class="card"><div class="muted">${x[0]}</div><div class="big">${x[1]}</div></div>`).join("");
 const worst=d.insights[0];
 $("alert").textContent=worst?`Attention: ${worst.service} error rate changed ${worst.delta>=0?"+":""}${worst.delta.toFixed(2)} points (last 7 days vs first 7).`:"No data";
 $("rows").innerHTML=d.insights.map(x=>`<tr><td>${x.service}</td><td>${x.errorRate.toFixed(2)}%</td><td>${x.delta>=0?"+":""}${x.delta.toFixed(2)}</td><td>${Math.round(x.avgP95)} ms</td><td>$${x.cost.toFixed(2)}</td></tr>`).join("");
 $("notes").innerHTML=d.notes.map(n=>`<li>${n}</li>`).join("");
 draw(d.daily);
}
function draw(rows){
 const by={}; rows.forEach(r=>{by[r.date]??={r:0,e:0};by[r.date].r+=r.requests;by[r.date].e+=r.errors});
 const pts=Object.entries(by).map(([d,v])=>[d,v.e/v.r*100]); const c=$("chart"),x=c.getContext("2d");
 c.width=c.clientWidth*2;c.height=440;x.clearRect(0,0,c.width,c.height); if(!pts.length)return;
 const max=Math.max(...pts.map(p=>p[1]))*1.15; x.strokeStyle="#38bdf8";x.lineWidth=4;x.beginPath();
 pts.forEach((p,i)=>{const px=30+i*(c.width-60)/(pts.length-1||1),py=c.height-30-p[1]/max*(c.height-60);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();
 x.fillStyle="#e2e8f0";x.font="24px system-ui";x.fillText(pts[0][0],30,c.height-5);x.fillText(pts.at(-1)[0],c.width-180,c.height-5);
}
["service","from","to"].forEach(id=>$(id).addEventListener("change",load));load();
