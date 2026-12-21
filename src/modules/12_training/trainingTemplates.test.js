import test from "node:test";
import assert from "node:assert/strict";
import { renderTrainingDocument } from "./trainingTemplates.js";

test("wireless template renders the nine required employee details with safe HTML", () => {
  const html = renderTrainingDocument("WIRELESS", {
    NAME: "<Officer>",
    "FATHER NAME": "Parent",
    CADER: "SI",
    "BELT NO": "123",
    POSTING: "PS One",
    MOBILE: "9999999999",
    EMAIL: "test@example.com",
    EDUCATION: "Graduate",
    DOB: "01-01-1990",
    COURSE_NAME: "Cyber",
    INSTITUTE: "RPA",
    FROM_DATE: "2026-01-01",
    TO_DATE: "2026-01-05"
  });

  test("nomination forwarding template renders the selected office letter set", () => {
    const html = renderTrainingDocument("NOMINATION_FORWARDING", {
      LETTER_SET: "HCM_RIPA",
      OFFICE_ORDER_NO: "P-11/2026",
      LETTER_DATE: "2026-12-21",
      RECIPIENT_TEXT: "Director RIPA Jaipur",
      REFERENCE_TEXT: "Letter No. 123 dated 20-12-2026",
      NAME: "<Officer>",
      CADER: "SI",
      "BELT NO": "123",
      POSTING: "PS One",
      MOBILE: "9999999999",
      EMAIL: "test@example.com",
      EDUCATION: "Graduate",
      DOB: "01-01-1990",
      COURSE_NAME: "Ethics and Excellence",
      INSTITUTE: "RIPA Jaipur",
      FROM_DATE: "2026-12-25",
      TO_DATE: "2026-12-27",
      TRAINING_MODE: "Offline",
      REPORTING_TIME: "10:00 AM",
      RECENT_TRAINING: "Cyber Course",
      OTHER_NOMINATION: "नहीं",
      INSTRUCTIONS: "Full uniform required"
    });
    assert.match(html, /HCM \/ RIPA/);
    assert.match(html, /P-11\/2026/);
    assert.match(html, /Director RIPA Jaipur/);
    assert.match(html, /&lt;Officer&gt;/);
    assert.match(html, /Full uniform required/);
    assert.match(html, /service-details/);
  });
  assert.equal((html.match(/<tr>/g) || []).length, 9);
  assert.match(html, /&lt;Officer&gt;/);
  assert.match(html, /DevLys 010/);
  assert.match(html, /Times New Roman/);
});
