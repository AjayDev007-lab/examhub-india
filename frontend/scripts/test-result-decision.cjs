const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const item = {id:"board-test", title:"Test notice", category:"RESULT", organization:"Test", noticeDate:"2026-12-31", official_notification_url:"https://example.org/test.pdf"};
let channel = "-1001", record, posts = 0, valid = true;
const tx = {
  get: async () => ({ exists: !!record, data: () => record }),
  update: (_,data) => Object.assign(record,data),
  set: (_, data) => { record = data; }
};
const db = {
  runTransaction: fn => fn(tx),
  collection: () => ({doc: () => ({update: async data => Object.assign(record,data)})})
};
const mocks = {
  "./firebaseAdmin": {getFirestoreAdminDb: () => db},
  "./telegramChannels": {getLinkedChannel: async () => channel},
  "./resultBoards": {checkBoardDocument: async () => valid},
  "./telegramDates": {formatTelegramDates: () => ""},
  "./telegramResultFeed": {
    resultFeed: async () => ({updates:[item], unavailable:[]}),
    getResultDeliveryStates: async () => new Map([[item.id,record?.status || "PENDING_REVIEW"]])
  },
  "./telegramManager": {sendTelegramChannelPost: async (_,options) => {
    assert.equal(options.customChannel,channel);
    posts++;
    return {success:true, details:{messageId:12}};
  }},
  "node:crypto":require("node:crypto")
};
const lib = {};
const code = fs.readFileSync("src/lib/resultDecision.ts","utf8");
new Function("exports","require",ts.transpile(code,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(lib,k=>mocks[k]);
(async()=>{
  const [,yes,no] = (await lib.pendingResultSummary()).replyMarkup.inline_keyboard[0];
  assert.match(yes.callback_data,/^ryes_[\w-]{43}$/);
  assert.match(no.callback_data,/^rno_[\w-]{43}$/);
  const token = yes.callback_data.slice(5);
  channel = "-1002";
  assert.equal((await lib.decideResult(token,true)).status,409);
  channel = "-1001";
  valid = false;
  assert.equal((await lib.decideResult(token,true)).status,503);
  valid = true;
  assert.equal((await lib.decideResult(no.callback_data.slice(4),false)).success,true);
  assert.equal(record.status,"REJECTED");
  assert.equal((await lib.decideResult(token,true)).status,409);
  assert.equal(posts,0);
  record = undefined;
  assert.equal((await lib.decideResult(token,true)).success,true);
  assert.equal(record.status,"SENT");
  assert.equal((await lib.decideResult(token,true)).status,409);
  assert.equal(posts,1);
  assert.equal((await lib.pendingResultSummary()).replyMarkup,undefined);
  record = {channel, status:"UNCONFIRMED",updatedAt:"v1"};
  assert.equal((await lib.decideResult(token,true)).status,409);
  assert.equal((await lib.decideResult(token,true,"stale")).status,409);
  assert.equal((await lib.decideResult(token,true,"v1")).success,true);
  assert.equal((await lib.decideResult(token,true,"v1")).status,409);
  assert.equal(posts,2);
  console.log("Result approval + guarded retry tests passed");
})();
