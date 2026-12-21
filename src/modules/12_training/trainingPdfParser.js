import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import { parseTrainingLetterText } from "./trainingLetterParser.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractTrainingLetterPdf(file) {
  if (!file || file.type !== "application/pdf" && !/\.pdf$/i.test(file.name || "")) {
    throw new Error("Please upload a PDF training letter.");
  }
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const parts = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    let line = "";
    content.items.forEach((item) => {
      const text = String(item.str || "");
      line += `${text} `;
      if (item.hasEOL) {
        parts.push(line.trim());
        line = "";
      }
    });
    if (line.trim()) parts.push(line.trim());
  }
  return parseTrainingLetterText(parts.join("\n"));
}
