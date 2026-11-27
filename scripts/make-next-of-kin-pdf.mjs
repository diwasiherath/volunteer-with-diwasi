// Regenerates public/downloads/Volunteer_Next_of_Kin_Form.pdf (fillable form).
// Usage: npm i --no-save pdf-lib@1.17.1 && node scripts/make-next-of-kin-pdf.mjs public/downloads/Volunteer_Next_of_Kin_Form.pdf
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "node:fs";

const OUT = process.argv[2];
const EMAIL = "diwasicherath@gmail.com";

const TEAL = rgb(0, 0.5, 0.5);
const TEAL_LIGHT = rgb(0.9, 0.96, 0.96);
const AMBER = rgb(1, 0.75, 0);
const DARK = rgb(0.17, 0.24, 0.31);
const GRAY = rgb(0.37, 0.39, 0.41);
const BORDER = rgb(0.75, 0.78, 0.8);
const FIELD_BG = rgb(0.97, 0.98, 0.99);

const doc = await PDFDocument.create();
doc.setTitle("Emergency Contacts & Next of Kin Form");
doc.setAuthor("DIWASI Volunteer Sri Lanka");
doc.setSubject("Volunteer emergency contact details");
const page = doc.addPage([595.28, 841.89]); // A4
const { width, height } = page.getSize();
const font = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const form = doc.getForm();

const M = 42;                // page margin
const CW = width - 2 * M;    // content width
const GAP = 16;
const HALF = (CW - GAP) / 2;
let y = height;

function text(str, x, yy, size = 9, f = font, color = DARK) {
  page.drawText(str, { x, y: yy, size, font: f, color });
}
function wrap(str, size, f, maxW) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (f.widthOfTextAtSize(t, size) > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function para(str, x, size, f, color, maxW, lh) {
  for (const l of wrap(str, size, f, maxW)) { text(l, x, y, size, f, color); y -= lh; }
}

// ---- Header band ----
const HB = 78;
page.drawRectangle({ x: 0, y: height - HB, width, height: HB, color: TEAL });
page.drawRectangle({ x: 0, y: height - HB - 4, width, height: 4, color: AMBER });
text("DIWASI VOLUNTEER SRI LANKA", M, height - 32, 10, bold, rgb(1, 1, 1));
text("Emergency Contacts & Next of Kin Form", M, height - 58, 19, bold, rgb(1, 1, 1));
y = height - HB - 26;

para(
  "Please complete this form in full and return it to the Program Director prior to your project start date in Sri Lanka. This information is required for safety and emergency coordination.",
  M, 9.5, font, GRAY, CW, 13
);
text("Fields marked * are required. You can type directly into this PDF.", M, y, 8, font, GRAY);
y -= 20;

// ---- Helpers for sections & fields ----
let sectionNo = 0;
function section(title) {
  sectionNo++;
  y -= 10;
  page.drawRectangle({ x: M, y: y - 6, width: CW, height: 22, color: TEAL_LIGHT });
  page.drawRectangle({ x: M, y: y - 6, width: 3, height: 22, color: TEAL });
  text(`${sectionNo}. ${title}`, M + 12, y + 1, 11, bold, TEAL);
  y -= 30;
}
function field(name, label, x, w, { h = 20, multiline = false, required = false } = {}) {
  text(label + (required ? " *" : ""), x, y, 8, bold, DARK);
  const tf = form.createTextField(name);
  if (multiline) tf.enableMultiline();
  tf.addToPage(page, { x, y: y - 6 - h, width: w, height: h, borderColor: BORDER, backgroundColor: FIELD_BG, borderWidth: 0.8, font });
  tf.setFontSize(multiline ? 9 : 10);
  return h + 6;
}
function row(fields, opts = {}) {
  let used = 0;
  fields.forEach(([name, label, o], i) => {
    used = Math.max(used, field(name, label, M + i * (HALF + GAP), fields.length === 1 ? CW : HALF, { ...opts, ...o }));
  });
  y -= used + 16;
}

// ---- 1. Volunteer ----
section("Volunteer Information");
row([["volunteer_full_name", "Full Name", { required: true }], ["volunteer_email", "Email Address", { required: true }]]);
row([["volunteer_passport", "Passport Number", { required: true }], ["volunteer_start_date", "Target Start Date (DD/MM/YYYY)", { required: true }]]);

// ---- 2. Primary NOK ----
section("Primary Next of Kin Contact Details");
row([["nok_full_name", "Full Name", { required: true }], ["nok_relationship", "Relationship to Volunteer", { required: true }]]);
row([["nok_phone", "Phone Number (including Country Code)", { required: true }], ["nok_email", "Email Address", { required: true }]]);
row([["nok_home_address", "Home Address", { required: true, multiline: true, h: 40 }]]);

// ---- 3. Secondary ----
section("Secondary Emergency Contact Details (Optional)");
row([["sec_full_name", "Full Name"], ["sec_relationship", "Relationship to Volunteer"]]);
row([["sec_phone", "Phone Number (including Country Code)"], ["sec_email", "Email Address"]]);

// ---- 4. Declaration ----
section("Declaration & Authorization");
const cb = form.createCheckBox("declaration_agree");
cb.addToPage(page, { x: M, y: y - 3, width: 12, height: 12, borderColor: BORDER, backgroundColor: FIELD_BG, borderWidth: 0.8 });
const declY = y;
y = declY;
for (const l of wrap(
  "I hereby authorize Volunteer Sri Lanka With Diwasi to contact the above-mentioned individuals in the event of an emergency or medical situation during my placement.",
  9.5, font, CW - 22
)) { text(l, M + 20, y, 9.5, font, DARK); y -= 13; }
y -= 10;
row([["signature", "Signature of Volunteer (type your full name)", { required: true }], ["signature_date", "Date (DD/MM/YYYY)", { required: true }]]);

// ---- Send by email box ----
y -= 2;
const BOX_H = 74;
page.drawRectangle({ x: M, y: y - BOX_H, width: CW, height: BOX_H, color: rgb(1, 0.97, 0.88), borderColor: AMBER, borderWidth: 1 });
let by = y - 18;
text("HOW TO RETURN THIS FORM", M + 14, by, 9, bold, DARK);
by -= 16;
text("1.  Fill in all the fields above and tick the declaration box.", M + 14, by, 9, font, DARK);
by -= 13;
text("2.  Save the completed PDF (File > Save).", M + 14, by, 9, font, DARK);
by -= 13;
const pre = "3.  Email it to ";
text(pre, M + 14, by, 9, font, DARK);
const ex = M + 14 + font.widthOfTextAtSize(pre, 9);
text(EMAIL, ex, by, 9, bold, TEAL);
const after = "  with the subject \"Next of Kin Form - [Your Name]\" before your start date.";
text(after, ex + bold.widthOfTextAtSize(EMAIL, 9), by, 9, font, DARK);

// clickable mailto link over the email address
const linkAnnot = doc.context.obj({
  Type: "Annot", Subtype: "Link", Rect: [ex, by - 2, ex + bold.widthOfTextAtSize(EMAIL, 9), by + 9], Border: [0, 0, 0],
  A: { Type: "Action", S: "URI", URI: doc.context.obj(`mailto:${EMAIL}?subject=Next%20of%20Kin%20Form`) },
});
page.node.addAnnot(doc.context.register(linkAnnot));

y = y - BOX_H;
if (y < 36) throw new Error(`Content overflows page (y=${y})`);

// footer
text("DIWASI Volunteer Sri Lanka  |  " + EMAIL, M, 24, 7.5, font, GRAY);

form.updateFieldAppearances(font);
fs.writeFileSync(OUT, await doc.save());
console.log("written", OUT, "bottom y =", Math.round(y));
