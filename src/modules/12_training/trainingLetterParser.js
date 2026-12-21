import { devToHindi } from "../../utils/devlysConverter.js";

function normalizeText(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeDate(value) {
  const text = String(value || "").trim();
  const iso = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmy) {
    const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    return `${year}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return "";
}

function cleanCaptured(value) {
  return String(value || "")
    .replace(/^[\s:–—-]+/, "")
    .replace(/[\s:–—-]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractLabelValue(text, labels) {
  const labelPattern = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const match = text.match(new RegExp(`(?:^|\\n)(?:${labelPattern})\\s*[:\\-–—]?\\s*([^\\n]{2,180})`, "mi"));
  return cleanCaptured(match?.[1]);
}

function extractCourse(text) {
  const patterns = [
    /(?:विषय|Subject)\s*[:\-–—]?\s*(.+?)(?:\s*(?:प्रशिक्षण|training|course|programme|program|workshop|seminar|webinar)\b|$)/i,
    /(?:Course|Training|Programme|Program|Workshop|Seminar|Webinar|ToT)\s*(?:on|for)?\s*[“"']?\s*(.+?)[”"']?\s*(?:Date|दिनांक|Duration|$)/i,
    /(?:Training Course|Training Programme|Course)\s*(?:on|for)?\s*[“"']?\s*(.+?)[”"']?\s*(?:Date|दिनांक|$)/i
  ];
  for (const line of text.split("\n")) {
    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match?.[1]) return cleanCaptured(match[1]);
    }
  }
  return "";
}

function extractInstitute(text) {
  const known = [
    "RPA Jaipur", "CDTI Jaipur", "ITA Jaipur", "RIPA Jaipur", "RPTC Jaipur",
    "CDTI Hyderabad", "CDTI Chandigarh", "CDTI Kolkata", "CDTI Gaziyabad",
    "CAPT Bhopal", "NEPA Shillong", "NCRB New Delhi", "IIM", "NFSU",
    "Rajasthan Police Academy", "Central Detective Training Institute",
    "Police Training School", "Police Training Centre"
  ];
  const found = known.find((name) => text.toLowerCase().includes(name.toLowerCase()));
  if (found) return found;
  const match = text.match(/(?:संस्थान|Institute|Academy|Training Centre|Training Center|Training School)\s*[:\-–—]?\s*([^,\n]{2,100})/i);
  return cleanCaptured(match?.[1]);
}

function extractDateRange(text) {
  const datePattern = "(?:\\d{4}[-/.]\\d{1,2}[-/.]\\d{1,2}|\\d{1,2}[-/.]\\d{1,2}[-/.]\\d{2,4})";
  const range = text.match(new RegExp(`(${datePattern})\\s*(?:से|to|through)\\s*(${datePattern})`, "i"));
  if (range) return { fromDate: normalizeDate(range[1]), toDate: normalizeDate(range[2]) };
  const dates = [...text.matchAll(new RegExp(datePattern, "g"))].map((match) => normalizeDate(match[0])).filter(Boolean);
  return { fromDate: dates[0] || "", toDate: dates[1] || dates[0] || "" };
}

function inferLetterSet(text) {
  const lower = text.toLowerCase();
  if (/ripa|hcm|raj\.? state institute|human capital/.test(lower)) return "HCM_RIPA";
  if (/other state|national institute|iim|nfsu|ncrb|cdti hyderabad|cdti chandigarh|cdti kolkata/.test(lower)) return "OTHER_STATE";
  if (/rpa|cdti|ita|jaipur/.test(lower)) return "RPA_CDTI_ITA";
  return "RPTC_PTS";
}

function inferTrainingMode(text) {
  if (/hybrid/i.test(text)) return "Hybrid";
  if (/online|webinar|virtual/i.test(text)) return "Online";
  return "Offline";
}

function extractEmployeeName(text) {
  const match = text.match(/(?:नाम(?:\s*(?:अधिकारी|कर्मचारी|vf\/kdkjh|deZpkjh))?|Name of (?:Officer|Employee)|Officer Name)\s*[:\-–—]?\s*([^\n]{2,100})/i);
  return cleanCaptured(match?.[1]);
}

export function parseTrainingLetterText(rawText) {
  const raw = normalizeText(rawText);
  const text = raw.split("\n").map((line) => devToHindi(line)).join("\n");
  const dateRange = extractDateRange(raw);
  const employeeName = extractEmployeeName(text) || extractEmployeeName(raw);
  const officeOrder = raw.match(/(?:क्रमांक|Order No|Letter No|Office Order)\s*[:\-–—]?\s*([^\s\n]+)/i)?.[1] || "";
  const letterDateMatch = raw.match(/(?:Letter Date|दिनांक)\s*[:\-–—]?\s*(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/i)
    || raw.match(/(?:Date)\s*[:\-–—]?\s*(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/i);
  const recipient = extractLabelValue(raw, ["प्रति", "To"]) || extractLabelValue(text, ["प्रति", "To"]);
  const reference = extractLabelValue(raw, ["संदर्भ", "Reference", "Reference Letter"]) || extractLabelValue(text, ["संदर्भ", "Reference", "Reference Letter"]);
  const reportingTime = raw.match(/(?:समय|Time|Reporting)\s*[:\-–—]?\s*(\d{1,2}(?:[:.]\d{2})?\s*(?:AM|PM| बजे)?)/i)?.[1] || "";
  const course = extractCourse(raw) || extractCourse(text);
  const institute = extractInstitute(raw) || extractInstitute(text);

  return {
    employeeName,
    beltNo: extractLabelValue(raw, ["Belt No.", "Belt No", "Constable No"])
      || extractLabelValue(text, ["बेल्ट नं.", "बेल्ट नं", "Belt No.", "Belt No", "Constable No", "कानि."]),
    course,
    institute,
    fromDate: dateRange.fromDate,
    toDate: dateRange.toDate,
    officeOrderNo: officeOrder,
    letterDate: normalizeDate(letterDateMatch?.[1] || ""),
    referenceText: reference,
    recipientText: recipient,
    reportingTime: cleanCaptured(reportingTime),
    trainingMode: inferTrainingMode(`${raw}\n${text}`),
    letterSet: inferLetterSet(`${raw}\n${text}`),
    detectedFields: [
      employeeName && "employee",
      course && "course",
      institute && "institute",
      dateRange.fromDate && "dates"
    ].filter(Boolean)
  };
}
