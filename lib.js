
export function cleanRows(rows){
  const notes=[]; const seen=new Map();
  for(const raw of rows){
    const service=String(raw.service||"").trim().toLowerCase();
    if(service!==raw.service) notes.push(`Normalized service name "${raw.service}" to "${service}"`);
    const row={...raw,service};
    if(row.cost_usd<0){notes.push(`Ignored negative cost for ${service} on ${row.date}`); row.cost_usd=null;}
    if(row.p95_ms==null) notes.push(`Missing p95 for ${service} on ${row.date}; excluded from latency average`);
    const key=`${row.date}|${service}`;
    if(seen.has(key)){notes.push(`Duplicate ${service} row on ${row.date}; kept the later row`);}
    seen.set(key,row);
  }
  return {rows:[...seen.values()].sort((a,b)=>a.date.localeCompare(b.date)),notes:[...new Set(notes)]};
}
export function summarize(rows){
  const req=rows.reduce((s,r)=>s+r.requests,0), err=rows.reduce((s,r)=>s+r.errors,0);
  const lat=rows.filter(r=>r.p95_ms!=null);
  const cost=rows.reduce((s,r)=>s+(r.cost_usd||0),0);
  return {requests:req,errors:err,errorRate:req?err/req*100:0,
    avgP95:lat.length?lat.reduce((s,r)=>s+r.p95_ms,0)/lat.length:0,cost};
}
export function insights(rows){
  const by={}; for(const r of rows)(by[r.service]??=[]).push(r);
  return Object.entries(by).map(([service,list])=>{
    const first=summarize(list.slice(0,7)), last=summarize(list.slice(-7));
    return {service,errorRate:last.errorRate,delta:last.errorRate-first.errorRate,avgP95:last.avgP95,cost:last.cost,requests:last.requests};
  }).sort((a,b)=>b.delta-a.delta);
}
