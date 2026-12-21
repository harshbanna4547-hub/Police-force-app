import { formatDateOnly } from "../../shared/commonFunctions.js";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

const BASE_STYLE = `
  @page{size:A4 landscape;margin:15mm}
  body{font-family:'Times New Roman',Times,serif;color:#111}
  .hindi{font-family:'DevLys 010','Kruti Dev 010','Times New Roman',serif}
  h2,h3{text-align:center}
  table{width:100%;border-collapse:collapse}
  th,td{border:1px solid #222;padding:7px;text-align:left}
  th{width:32%}
  .office-letter{font-family:'DevLys 010','Kruti Dev 010','Times New Roman',serif;font-size:11pt;line-height:1.55}
  .office-header{text-align:center;font-weight:800;font-size:13pt}
  .letter-meta{margin-top:7px;font-size:10.5pt}
  .letter-to,.letter-subject,.letter-reference{margin-top:12px}
  .service-details th{width:42%}
  .nominee-table th{width:auto;text-align:center}
  .nominee-table td{text-align:center}
  .signature{text-align:right;margin-top:42px}
  .copy-list{margin-top:34px;font-size:10.5pt}
`;

function documentShell(title, body, pageSize = "landscape") {
  const pageStyle = pageSize === "portrait"
    ? "@page{size:A4 portrait;margin:15mm}"
    : "@page{size:A4 landscape;margin:15mm}";
  return `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${BASE_STYLE.replace("@page{size:A4 landscape;margin:15mm}", pageStyle)}</style></head><body>${body}</body></html>`;
}

export const TRAINING_DOCUMENTS = [
  { id: "NOMINATION_FORWARDING", label: "नामांकन / नाम-प्रेषण पत्र" },
  { id: "WIRELESS", label: "बेतार / ई-मेल नामांकन संदेश" },
  { id: "DISPATCH", label: "रवानगी आदेश (Dispatch)" },
  { id: "EXEMPTION", label: "मुक्ति पत्र (Exemption)" },
  { id: "REPLACEMENT", label: "प्रतिस्थापन आदेश (Replacement)" },
  { id: "AMENDMENT", label: "संशोधन आदेश (Amendment)" }
];

export const TRAINING_LETTER_SETS = [
  { id: "RPTC_PTS", label: "RPTC / PTS" },
  { id: "HCM_RIPA", label: "HCM / RIPA" },
  { id: "OTHER_STATE", label: "अन्य राज्य / राष्ट्रीय संस्थान" },
  { id: "RPA_CDTI_ITA", label: "RPA / CDTI / ITA Jaipur" }
];

function getLetterSetLabel(letterSet) {
  return TRAINING_LETTER_SETS.find((item) => item.id === letterSet)?.label || letterSet || "प्रशिक्षण";
}

function getNominationPeriod(nomination) {
  const from = formatDateOnly(nomination.FROM_DATE);
  const to = formatDateOnly(nomination.TO_DATE);
  return from === to ? from : `${from} से ${to}`;
}

function renderServiceDetails(nomination) {
  const rows = [
    ["नाम", nomination.NAME],
    ["पद", nomination.CADER],
    ["वर्तमान पदस्थापन", nomination.POSTING],
    ["मोबाइल नं.", nomination.MOBILE],
    ["ई-मेल", nomination.EMAIL],
    ["शैक्षणिक योग्यता", nomination.EDUCATION],
    ["जन्मतिथि", formatDateOnly(nomination.DOB)],
    ["गत 02 वर्ष के प्रशिक्षण", nomination.RECENT_TRAINING],
    ["अन्य प्रशिक्षण हेतु नामांकन", nomination.OTHER_NOMINATION]
  ];
  return `<table class="service-details">${rows.map(([label, value], index) =>
    `<tr><th>${index + 1}. ${escapeHtml(label)}</th><td>${escapeHtml(value || "-")}</td></tr>`
  ).join("")}</table>`;
}

function renderNominationForwarding(nomination) {
  const setLabel = getLetterSetLabel(nomination.LETTER_SET);
  const officeOrderNo = nomination.OFFICE_ORDER_NO || "__________";
  const letterDate = formatDateOnly(nomination.LETTER_DATE || new Date());
  const recipient = nomination.RECIPIENT_TEXT || "संबंधित प्रशिक्षण संस्थान";
  const reference = nomination.REFERENCE_TEXT || "प्रशिक्षण संस्थान से प्राप्त पत्र";
  const period = getNominationPeriod(nomination);
  const mode = nomination.TRAINING_MODE || "Offline";
  const reportingTime = nomination.REPORTING_TIME || "10:00 AM";
  const isDetailedServiceSet = ["HCM_RIPA", "OTHER_STATE"].includes(nomination.LETTER_SET);
  const employeeDetails = isDetailedServiceSet
    ? renderServiceDetails(nomination)
    : `<table class="nominee-table"><thead><tr><th>क्र.सं.</th><th>नाम</th><th>पद / बेल्ट नं.</th><th>वर्तमान पदस्थापन</th><th>मोबाइल</th><th>ई-मेल</th></tr></thead><tbody><tr><td>1</td><td>${escapeHtml(nomination.NAME)}</td><td>${escapeHtml(nomination.CADER)} / ${escapeHtml(nomination["BELT NO"] || "-")}</td><td>${escapeHtml(nomination.POSTING)}</td><td>${escapeHtml(nomination.MOBILE)}</td><td>${escapeHtml(nomination.EMAIL)}</td></tr></tbody></table>`;

  return documentShell(
    `${setLabel} नामांकन / नाम-प्रेषण पत्र`,
    `<main class="office-letter">
      <div class="office-header">
        <div>कार्यालय पुलिस अधीक्षक, जिला चित्तौड़गढ़ (राज.)</div>
        <div class="letter-meta">क्रमांक: ${escapeHtml(officeOrderNo)} &nbsp;&nbsp; दिनांक: ${escapeHtml(letterDate)}</div>
      </div>
      <div class="letter-to"><strong>प्रति:</strong> ${escapeHtml(recipient)}</div>
      <div class="letter-subject"><strong>विषय:</strong> ${escapeHtml(nomination.COURSE_NAME)} प्रशिक्षण हेतु नामांकन / नाम-प्रेषण।</div>
      <div class="letter-reference"><strong>संदर्भ:</strong> ${escapeHtml(reference)}</div>
      <p>महोदय,</p>
      <p>उपर्युक्त विषयान्तर्गत संदर्भित पत्र के अनुक्रम में ${escapeHtml(setLabel)} के अन्तर्गत <strong>${escapeHtml(nomination.COURSE_NAME)}</strong> प्रशिक्षण <strong>${escapeHtml(nomination.INSTITUTE)}</strong> में दिनांक <strong>${escapeHtml(period)}</strong> तक आयोजित किया जा रहा है। प्रशिक्षण ${escapeHtml(mode)} मोड में है।</p>
      <p>इस प्रशिक्षण हेतु निम्नलिखित अधिकारी / कर्मचारी का नाम प्रस्तावित किया जाता है:</p>
      ${employeeDetails}
      <p><strong>प्रशिक्षण विवरण:</strong> विषय — ${escapeHtml(nomination.COURSE_NAME)}; संस्थान — ${escapeHtml(nomination.INSTITUTE)}; अवधि — ${escapeHtml(period)}; मोड — ${escapeHtml(mode)}; रिपोर्टिंग समय — ${escapeHtml(reportingTime)}।</p>
      ${nomination.INSTRUCTIONS ? `<p><strong>अतिरिक्त निर्देश:</strong> ${escapeHtml(nomination.INSTRUCTIONS)}</p>` : ""}
      <p>अतः नामांकित अधिकारी / कर्मचारी को पूर्ण तैयारी के साथ निर्धारित दिनांक एवं समय पर प्रशिक्षण संस्थान में उपस्थित होने हेतु निर्देशित किया जाए। प्रशिक्षण समाप्ति के बाद प्रमाण-पत्र / रिपोर्ट कार्यालय को भेजना सुनिश्चित करें।</p>
      <div class="signature"><strong>पुलिस अधीक्षक</strong><br />चित्तौड़गढ़ (राज.)</div>
      <div class="copy-list"><strong>प्रतिलिपि:</strong><br />1. संबंधित प्रशिक्षण संस्थान।<br />2. संबंधित अधिकारी / कर्मचारी को सूचना हेतु।<br />3. संबंधित शाखा / नियंत्रण अधिकारी को आवश्यक कार्यवाही हेतु।</div>
    </main>`,
    "portrait"
  );
}

export function renderTrainingDocument(type, nomination, instructions = "") {
  const rows = [
    ["नाम", nomination.NAME],
    ["पिता का नाम", nomination["FATHER NAME"]],
    ["पद", nomination.CADER],
    ["बेल्ट नं.", nomination["BELT NO"]],
    ["वर्तमान पदस्थापन", nomination.POSTING],
    ["शैक्षणिक योग्यता", nomination.EDUCATION],
    ["जन्मतिथि", nomination.DOB],
    ["मोबाइल नं.", nomination.MOBILE],
    ["ई-मेल", nomination.EMAIL]
  ];
  const employeeTable = `<table>${rows.map(([label, value], index) =>
    `<tr><th>${index + 1}. ${escapeHtml(label)}</th><td>${escapeHtml(value || "-")}</td></tr>`
  ).join("")}</table>`;
  const courseDetails = `<p>प्रशिक्षण विषय: ${escapeHtml(nomination.COURSE_NAME)} | संस्थान: ${escapeHtml(nomination.INSTITUTE)} | अवधि: ${escapeHtml(nomination.FROM_DATE)} से ${escapeHtml(nomination.TO_DATE)}</p>`;

  if (type === "NOMINATION_FORWARDING") {
    return renderNominationForwarding({
      ...nomination,
      INSTRUCTIONS: nomination.INSTRUCTIONS || instructions
    });
  }

  if (type === "WIRELESS") {
    return documentShell("बेतार / ई-मेल नामांकन संदेश",
      `<h2 class="hindi">बेतार / ई-मेल नामांकन संदेश</h2><p class="hindi">विषय: ${escapeHtml(nomination.COURSE_NAME)} हेतु नामांकन</p>${employeeTable}${courseDetails}`
    );
  }
  if (type === "DISPATCH") {
    return documentShell("प्रशिक्षण रवानगी आदेश",
      `<h2 class="hindi">कार्यालय पुलिस अधीक्षक</h2><h3 class="hindi">प्रशिक्षण हेतु रवानगी आदेश</h3>${employeeTable}${courseDetails}<p class="hindi">निर्देश: प्रशिक्षणार्थी वर्किंग यूनिफॉर्म, सिविल ड्रेस एवं सफेद पीटी ड्रेस साथ लेकर उपस्थित हों। नियमानुसार मेस एडवांस/भत्ता की व्यवस्था करें। ${escapeHtml(instructions)}</p><p class="hindi">थानाधिकारी / संचित निरीक्षक कृपया रवानगी सुनिश्चित करें।</p><p style="margin-top:48px;text-align:right">पुलिस अधीक्षक</p>`
    );
  }
  if (type === "EXEMPTION") {
    return documentShell("प्रशिक्षण से मुक्ति पत्र",
      `<h2 class="hindi">प्रशिक्षण से मुक्ति / Exemption पत्र</h2>${employeeTable}${courseDetails}<p class="hindi">मुक्ति का कारण: ${escapeHtml(instructions || "—")}</p><p style="margin-top:48px;text-align:right">सक्षम अधिकारी</p>`
    );
  }
  if (type === "REPLACEMENT") {
    return documentShell("प्रतिस्थापन आदेश",
      `<h2 class="hindi">प्रशिक्षणार्थी प्रतिस्थापन आदेश</h2>${employeeTable}${courseDetails}<p class="hindi">प्रतिस्थापन / आदेश संबंधी विवरण: ${escapeHtml(instructions || "—")}</p><p style="margin-top:48px;text-align:right">पुलिस अधीक्षक</p>`
    );
  }
  if (type === "AMENDMENT") {
    return documentShell("संशोधन आदेश",
      `<h2 class="hindi">कार्यालय पुलिस अधीक्षक</h2><h3 class="hindi">प्रशिक्षण संशोधन आदेश (Amendment)</h3>${employeeTable}${courseDetails}<p class="hindi">संशोधित विवरण / निर्देश: ${escapeHtml(instructions || "—")}</p><p style="margin-top:48px;text-align:right">पुलिस अधीक्षक</p>`
    );
  }
  throw new Error(`Unknown training document type: ${type}`);
}
