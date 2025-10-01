// parseResume.js
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker?url";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const phoneRegex =
  /(\+?\d{1,3}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?[\d\-.\s]{6,15}/g;

async function pdfToText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((s) => s.str).join(" ") + "\n";
  }
  return text;
}

async function docxToText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value || "";
}

function cleanNameCandidate(s) {
  if (!s) return "";
  s = s
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s.'-]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  s = s.replace(/\s+(I{1,3}|IV|V|VI{0,3}|[A-Z])$/i, "").trim();
  return s;
}

function toTitleCase(s) {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function validateNameCandidate(s, minWords = 2, maxWords = 5) {
  if (!s) return false;
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length < minWords || words.length > maxWords) return false;
  if (
    /\b(objective|address|contact|email|phone|linkedin|github|profile|summary|skills|experience|education|curriculum|vitae|resume)\b/i.test(
      s
    )
  )
    return false;
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(s)) return false;
  return true;
}

function extractNameFromText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Add common role/title keywords to stop at
  const titleKeywords = [
    "business",
    "woman",
    "man",
    "engineer",
    "developer",
    "manager",
    "ceo",
    "cto",
    "founder",
    "president",
    "director",
    "lead",
    "consultant",
    "analyst",
    "designer",
    "geek",
    "student",
    "professor",
    "teacher",
    // Add common location words that might appear after a name
    "pune",
    "maharashtra",
    "india",
    "mumbai",
    "delhi",
    "bangalore",
    "hyderabad",
    "chennai",
    "kolkata",
    "city", // General location indicator
    "state", // General location indicator
    "country", // General location indicator
    "location", // Added to prevent "Location" from being parsed as part of the name
  ];

  function trimAtTitle(words) {
    const idx = words.findIndex((w) => titleKeywords.includes(w.toLowerCase()));
    return idx > 0 ? words.slice(0, idx) : words;
  }

  if (lines.length > 0) {
    const firstLine = lines[0];
    const segments = firstLine.split(
      // Added 📞 and escaped + to the split delimiters, and fixed email regex typo
      /[\|&@§#,:;\📞\+]|[0-9]{5,}|[A-Za-z0-9._%+-]+@[A-ZaZ0-9.-]+\.[A-ZaZ]{2,}/
    );
    for (const seg of segments) {
      let candidate = cleanNameCandidate(seg);
      let words = candidate.split(/\s+/).filter(Boolean);
      words = trimAtTitle(words);
      if (words.length >= 2 && words.length <= 5) {
        candidate = words.join(" ");
        if (validateNameCandidate(candidate)) {
          return {
            name: toTitleCase(candidate),
            confidence: 1.0,
            source: "first_line_segment",
          };
        }
      }
    }
  }
  // Fallback: scan top 10 lines as before
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    let candidate = cleanNameCandidate(lines[i]);
    let words = candidate.split(/\s+/).filter(Boolean);
    words = trimAtTitle(words);
    if (words.length >= 2 && words.length <= 5) {
      candidate = words.join(" ");
      if (validateNameCandidate(candidate)) {
        return {
          name: toTitleCase(candidate),
          confidence: 0.9,
          source: "top_lines",
        };
      }
    }
  }
  return { name: "", confidence: 0, source: "" };
}

function normalizePhone(phone) {
  if (!phone) return "";
  let digits = phone.replace(/\D/g, "");
  if (digits.length > 10) digits = digits.slice(-10);
  return digits;
}

function parseSectionsFromText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const sections = {};
  let currentSection = "";
  lines.forEach((line) => {
    const lower = line.toLowerCase();
    if (
      /^(summary|experience|education|skills|projects|certifications|achievements|languages|publications|interests|internships|contact)\b/.test(
        lower
      )
    ) {
      currentSection = lower.split(" ")[0];
      sections[currentSection] = "";
    } else if (currentSection) {
      sections[currentSection] += (sections[currentSection] ? "\n" : "") + line;
    }
  });
  return sections;
}

export async function parseResume(file) {
  try {
    const nameLowerType = (file.name || "").toLowerCase();
    let text = "";
    if (nameLowerType.endsWith(".pdf")) {
      text = await pdfToText(file);
    } else if (
      nameLowerType.endsWith(".docx") ||
      nameLowerType.endsWith(".doc")
    ) {
      text = await docxToText(file);
    } else {
      text = await file.text();
    }
    text = text
      .replace(/\r\n/g, "\n")
      .replace(/\t/g, " ")
      .replace(/\u00A0/g, " ");
    const emails = (text.match(emailRegex) || []).map((e) => e.trim());
    const phones = (text.match(phoneRegex) || []).map((p) => p.trim());
    const { name, confidence, source } = extractNameFromText(text);
    const sections = parseSectionsFromText(text);
    return {
      name: name || "",
      nameConfidence: confidence,
      nameSource: source,
      email: emails.length ? emails[0] : "",
      phone: phones.length ? normalizePhone(phones[0]) : "",
      sections,
      rawText: text,
    };
  } catch (err) {
    console.error("parseResume error:", err);
    return {
      name: "",
      nameConfidence: 0,
      nameSource: "",
      email: "",
      phone: "",
      sections: {},
      rawText: "",
    };
  }
}

export default parseResume;
