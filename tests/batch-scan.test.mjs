/** Checks the new batch extraction API contract and combined review/import behaviour. */
import assert from "node:assert/strict";
import test from "node:test";
import { validateImageBatch, MAX_IMAGE_BYTES, MAX_BATCH_BYTES } from "../utils/image-batch.ts";
import { reviewRows, confirmedRows } from "../features/scan/utils/statement-review.ts";

const credentials = {provider:"gemini",model:"vision-test",apiKey:"test-only-key"};
const images = [new File(["first"],"first.png",{type:"image/png"}),new File(["second"],"second.jpg",{type:"image/jpeg"})];

test("batch validation matches backend file count, type, size and total limits", () => {
  assert.doesNotThrow(() => validateImageBatch(images));
  assert.throws(() => validateImageBatch([]), /1 to 20/);
  assert.throws(() => validateImageBatch(Array(21).fill(images[0])), /1 to 20/);
  assert.throws(() => validateImageBatch([new File(["text"],"note.txt",{type:"text/plain"})]), /PNG/);
  assert.throws(() => validateImageBatch([new File([],"empty.png",{type:"image/png"})]), /non-empty/);
  assert.throws(() => validateImageBatch([{type:"image/png",size:MAX_IMAGE_BYTES+1}]), /10 MB/);
  assert.throws(() => validateImageBatch(Array(6).fill({type:"image/png",size:MAX_IMAGE_BYTES})), /50 MB/);
  assert.doesNotThrow(() => validateImageBatch(Array(5).fill({type:"image/png",size:MAX_BATCH_BYTES/5})));
});

test("all screenshots are sent in one batch and selected transactions are imported once", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const {financeApi} = await import("../services/finance-api.ts");
  Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{getItem:()=>"test-token"}});
  const first = {date:"2026-12-27",amount:-15,description:"Groceries",categoryName:"Groceries",confidence:0.9,imageId:11,imageNumber:1,possibleDuplicate:false};
  const second = {date:"2026-12-28",amount:100,description:"Salary",categoryName:null,confidence:0.9,imageId:12,imageNumber:2,possibleDuplicate:false};
  const result = {bankAccountId:7,images:[{imageId:11,imageNumber:1,detectedBalance:100,detectedCurrency:"NZD"},{imageId:12,imageNumber:2,detectedBalance:200,detectedCurrency:"NZD"}],transactions:[first,second,{...first,imageId:12,imageNumber:2,possibleDuplicate:true}],warnings:["Possible duplicates"]};
  const calls = [];
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    calls.push({url,...options});
    return url.endsWith("/extract/batch") ? Response.json(result) : new Response(null,{status:204});
  });
  await assert.rejects(financeApi.extractBatch(7,[],credentials),/1 to 20/);
  assert.equal(calls.length,0);
  const {data} = await financeApi.extractBatch(7,images,credentials);
  assert.equal(calls.length,1);
  assert.match(calls[0].url,/\/api\/ai\/extract\/batch$/);
  assert.equal(calls[0].method,"POST");
  const form = calls[0].body;
  assert.deepEqual(form.getAll("Images").map(file=>file.name),["first.png","second.jpg"]);
  assert.equal(form.has("Image"),false);
  assert.equal(form.get("BankAccountId"),"7");
  assert.equal(form.get("Provider"),"gemini");
  assert.equal(form.get("Model"),"vision-test");
  assert.equal(form.get("ApiKey"),"test-only-key");
  assert.equal(calls[0].headers.get("Authorization"),"Bearer test-token");
  const rows = reviewRows(data.transactions,[{categoryId:4,name:"Groceries"}]);
  assert.deepEqual(rows.map(row=>row.imageNumber),[1,2,2]);
  assert.deepEqual(rows.map(row=>row.possibleDuplicate),[false,false,true]);
  assert.ok(rows.every(row=>!row.selected));
  rows[0].selected = true;
  rows[1].selected = true;
  rows[1].description = "Updated salary";
  await financeApi.importTransactions(7,confirmedRows(rows),false);
  assert.equal(calls.length,2);
  assert.match(calls[1].url,/\/api\/transactions\/import$/);
  assert.deepEqual(JSON.parse(calls[1].body),{bankAccountId:7,affectsBalance:false,transactions:[
    {date:"2026-12-27",amount:-15,description:"Groceries",categoryId:4,affectsBalance:false},
    {date:"2026-12-28",amount:100,description:"Updated salary",categoryId:null,affectsBalance:false}
  ]});
});

test("batch-specific provider failures preserve the backend error", async t => {
  const {financeApi} = await import("../services/finance-api.ts");
  t.mock.method(globalThis,"fetch",async()=>Response.json({title:"Screenshot 2: Provider failed."},{status:502}));
  await assert.rejects(financeApi.extractBatch(7,images,credentials),/Screenshot 2: Provider failed/);
});
