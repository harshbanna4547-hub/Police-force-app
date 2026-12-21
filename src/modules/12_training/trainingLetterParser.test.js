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

test("parses PDF lines with English labels and intervening fields", () => {
  const parsed = parseTrainingLetterText(`
Course on HCM RIPA
Institute : RIPA Jaipur
Date : 01-02-2027 to 10-02-2027
Name of Officer : TEST EMPLOYEE
Belt No. : 1234
Office Order : 123/2027
Letter Date : 01-01-2027
Reference : REF-123
To : Director
Reporting Time : 10:00 AM
  `);

  assert.equal(parsed.course, "HCM RIPA");
  assert.equal(parsed.institute, "RIPA Jaipur");
  assert.equal(parsed.employeeName, "TEST EMPLOYEE");
  assert.equal(parsed.beltNo, "1234");
  assert.equal(parsed.fromDate, "2027-02-01");
  assert.equal(parsed.toDate, "2027-02-10");
  assert.equal(parsed.letterDate, "2027-01-01");
  assert.equal(parsed.referenceText, "REF-123");
  assert.equal(parsed.recipientText, "Director");
  assert.equal(parsed.reportingTime, "10:00 AM");
});
