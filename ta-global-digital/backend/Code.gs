/**
 * TA Global Digital — captura de pedidos de orçamento.
 * Configure SPREADSHEET_ID antes de publicar.
 */
const SPREADSHEET_ID = "1Xb1lkxEY0IEr7H_VIX9h3jyKCNUQ_UXeTRHf3LXLy2k";
const NOTIFICATION_EMAIL = "tiagoarturjose3@gmail.com";
const SHEET_NAME = "Pedidos";

function doGet() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sh = ss.getSheetByName(SHEET_NAME);
    return ContentService.createTextOutput(
      "TA Global Digital backend: ONLINE\\nSpreadsheet: ACCESSIBLE\\nPedidos sheet: " + (sh ? "EXISTS" : "NOT CREATED YET")
    ).setMimeType(ContentService.MimeType.TEXT);
  } catch (err) {
    console.error(err);
    return ContentService.createTextOutput("BACKEND ERROR: " + String(err)).setMimeType(ContentService.MimeType.TEXT);
  }
}

function doPost(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    if (String(p.website || "").trim() !== "") return output_("ok"); // honeypot
    const name = clean_(p.name, 120);
    const email = clean_(p.email, 180);
    const phone = clean_(p.phone, 50);
    const country = clean_(p.country, 80);
    const service = clean_(p.service, 120);
    const message = clean_(p.message || p.details, 3000);
    if (!name || !country || !service || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return output_("invalid");
    if (SPREADSHEET_ID.indexOf("COLOQUE_AQUI") === 0) return output_("not_configured");

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sh = ss.getSheetByName(SHEET_NAME);
      if (!sh) sh = ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(["Data", "Nome", "Email", "País", "Telefone", "Serviço", "Mensagem", "Estado"]);
        sh.setFrozenRows(1);
      }
      sh.appendRow([new Date(), safeCell_(name), safeCell_(email), safeCell_(country), safeCell_(phone), safeCell_(service), safeCell_(message), "Novo"]);
    } finally { lock.releaseLock(); }

    try {
      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: "Novo pedido de orçamento — TA Global Digital",
        body: "Novo pedido recebido.\n\nNome: " + name + "\nEmail: " + email +
          "\nPaís: " + country + "\nTelefone: " + phone + "\nServiço: " + service +
          "\nMensagem: " + message + "\n\nConsulte a folha privada TA Global Digital — Pedidos."
      });
    } catch (mailError) { console.error(mailError); }
    return output_("ok");
  } catch (err) { console.error(err); return output_("error"); }
}
function clean_(v, max) { return String(v || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max); }
function safeCell_(v) { return /^[=+@-]/.test(v) ? "'" + v : v; }
function output_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
