/**
 * TA Global Digital — formulário de pedidos de orçamento
 * Backend gratuito com Google Apps Script + Google Sheets.
 *
 * 1) Crie uma Google Sheet privada.
 * 2) Copie o ID da Sheet para SPREADSHEET_ID.
 * 3) Publique como Web App: executar como "Eu"; acesso "Qualquer pessoa".
 * 4) Mantenha a Sheet privada. Só o proprietário deve ter acesso aos pedidos.
 */
const SPREADSHEET_ID = "COLOQUE_AQUI_O_ID_DA_GOOGLE_SHEET";
const NOTIFICATION_EMAIL = "tiagoarturjose3@gmail.com";
const SHEET_NAME = "Pedidos";

function doPost(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};

    // Campo-armadilha anti-spam: utilizadores legítimos deixam-no vazio.
    if (String(p.website || "").trim() !== "") {
      return output_("ok");
    }

    const name = clean_(p.name, 120);
    const email = clean_(p.email, 180);
    const phone = clean_(p.phone, 50);
    const service = clean_(p.service, 120);
    const message = clean_(p.message, 3000);

    if (!name || !email || !service || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return output_("invalid");
    }
    if (SPREADSHEET_ID.indexOf("COLOQUE_AQUI") === 0) {
      return output_("not_configured");
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sh = ss.getSheetByName(SHEET_NAME);
      if (!sh) sh = ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(["Data", "Nome", "Email", "Telefone", "Serviço", "Mensagem", "Estado"]);
        sh.setFrozenRows(1);
      }

      // Prefixo impede que conteúdo enviado pelo visitante seja interpretado como fórmula.
      sh.appendRow([
        new Date(),
        safeCell_(name),
        safeCell_(email),
        safeCell_(phone),
        safeCell_(service),
        safeCell_(message),
        "Novo"
      ]);
    } finally {
      lock.releaseLock();
    }

    try {
      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: "Novo pedido de orçamento — TA Global Digital",
        body: "Recebeu um novo pedido de orçamento.\n\nNome: " + name +
          "\nEmail: " + email + "\nTelefone: " + phone +
          "\nServiço: " + service + "\nMensagem: " + message +
          "\n\nConsulte a folha privada 'Pedidos' no Google Sheets."
      });
    } catch (mailError) {
      // A gravação na folha é prioritária; uma falha de notificação não apaga o pedido.
    }

    return output_("ok");
  } catch (err) {
    console.error(err);
    return output_("error");
  }
}

function clean_(value, max) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max);
}

function safeCell_(value) {
  return /^[=+@-]/.test(value) ? "'" + value : value;
}

function output_(status) {
  return ContentService.createTextOutput(status)
    .setMimeType(ContentService.MimeType.TEXT);
}
