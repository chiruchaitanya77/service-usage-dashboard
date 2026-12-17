
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import {fileURLToPath} from "node:url";
import {cleanRows,summarize,insights} from "./lib.js";
const dir=path.dirname(fileURLToPath(import.meta.url));
const raw=JSON.parse(fs.readFileSync(path.join(dir,"data/service-usage.json"),"utf8"));
const {rows,notes}=cleanRows(raw);
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,"http://localhost");
  if(url.pathname==="/api/summary"){
    const service=url.searchParams.get("service")||"all";
    const from=url.searchParams.get("from")||"", to=url.searchParams.get("to")||"";
    const filtered=rows.filter(r=>(service==="all"||r.service===service)&&(!from||r.date>=from)&&(!to||r.date<=to));
    res.writeHead(200,{"content-type":"application/json"});
    return res.end(JSON.stringify({services:[...new Set(rows.map(r=>r.service))].sort(),summary:summarize(filtered),insights:insights(filtered),daily:filtered,notes}));
  }
  const file=url.pathname==="/"?"index.html":url.pathname.slice(1);
  const full=path.join(dir,"public",file);
  if(!full.startsWith(path.join(dir,"public"))||!fs.existsSync(full)){res.writeHead(404);return res.end("Not found");}
  res.writeHead(200,{"content-type":file.endsWith(".js")?"text/javascript":"text/html"});
  res.end(fs.readFileSync(full));
});
server.listen(process.env.PORT||3000,()=>console.log("Dashboard http://localhost:"+(process.env.PORT||3000)));
