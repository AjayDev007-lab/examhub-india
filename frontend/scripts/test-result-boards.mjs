import assert from "node:assert/strict";
import {parseBoard} from "../src/lib/resultBoards.ts";
const now = Date.parse("2026-12-30T10:00:00Z");
const nta = (title, date) => '<content>'+title+'</content> <a href="/Download/Notice/Notice_'+date+'203515.pdf">Read More</a>';
const current = nta("Release of Admit Cards", "20261228");
const list = parseBoard("NTA", current + current + nta("Schedule to be held on 27 December 2026","20261226")
  + nta("Declaration of Results","20261205") + nta("Results","20261005") + nta("Expected results","20261227")
  + nta("Results","20261231") + nta("Admit Cards","20261209") + nta("Registration","20261229"),now);
assert.deepEqual(list.map(n=>n.category),["ADMIT_CARD","RESULT"]);
assert.equal(list[0].noticeDate,"2026-12-28");
assert.match(list[0].id,/^board-[a-f0-9]{64}$/);
assert.throws(()=>parseBoard("NTA",current.replace("/Download","https://example.org/Download"),now));
const cbse=parseBoard("CBSE",'<a href="documents/Date_Sheet_28122026.pdf"><i></i>Date Sheet 2027</a>',now);
assert.equal(cbse[0].category,"EXAM");
assert.equal(cbse[0].noticeDate,"2026-12-28");
