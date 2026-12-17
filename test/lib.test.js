
import test from "node:test"; import assert from "node:assert";
import {cleanRows,summarize} from "../lib.js";
test("cleaning normalizes, dedupes and drops negative cost",()=>{
 const {rows}=cleanRows([
  {date:"2026-10-01",service:"Payments-API",requests:100,errors:2,p95_ms:null,cost_usd:-5},
  {date:"2026-10-01",service:"payments-api",requests:120,errors:3,p95_ms:200,cost_usd:10}]);
 assert.equal(rows.length,1); assert.equal(rows[0].requests,120);
 assert.equal(summarize(rows).errorRate,2.5);
});
