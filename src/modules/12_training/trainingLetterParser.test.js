import assert from "node:assert/strict";
import test from "node:test";
import { parseTrainingLetterText } from "./trainingLetterParser.js";

test("parses a standard training nomination PDF text", () => {
  const parsed = parseTrainingLetterText(`
    कार्यालय पुलिस अधीक्षक, जिला चित्तौड़गढ़
    क्रमांक: P-11/2026 दिनांक: 21-12-2026
    प्रति: Director RIPA Jaipur
    संदर्भ: Letter No. 123 dated 20-12-2026
    विषय: Ethics and Excellence in Governance प्रशिक्षण
    Course on "Ethics and Excellence" Date 25-12-2026 to 27-12-2026
    नाम अधिकारी: श्री राम सिंह
    बेल्ट नं.: 123
    रिपोर्टिंग समय: 10:00 AM
  `);
  assert.equal(parsed.employeeName, "श्री राम सिंह");
  assert.equal(parsed.beltNo, "123");
  assert.equal(parsed.letterSet, "HCM_RIPA");
  assert.equal(parsed.fromDate, "2026-12-25");
  assert.equal(parsed.toDate, "2026-12-27");
  assert.equal(parsed.letterDate, "2026-12-21");
  assert.equal(parsed.officeOrderNo, "P-11/2026");
});
