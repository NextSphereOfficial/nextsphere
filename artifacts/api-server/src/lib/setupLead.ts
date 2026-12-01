import { createHash } from "node:crypto";

export const SETUP_RECIPIENT = "info@nextsphere.it";

export function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function isValidSetupContact(value: string): boolean {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
  return /^[+\d][\d\s().-]+$/.test(value) &&
    value.replace(/\D/g, "").length >= 6 &&
    value.replace(/\D/g, "").length <= 20;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[char]!);
}

export function setupMail(input: {
  propertyName: string; contact: string; units?: string; locale: string;
}, from: string) {
  const propertyName = singleLine(input.propertyName);
  const contact = input.contact.trim();
  const rows = [
    ["Struttura", propertyName],
    ["Email o telefono", contact],
    ["Unità gestite", input.units ?? "Non indicato"],
    ["Lingua del modulo", input.locale],
    ["Privacy", "Consenso espresso alla richiesta di contatto e alla Privacy Policy del sito"],
  ];
  return {
    from,
    to: [SETUP_RECIPIENT],
    ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? { reply_to: contact } : {}),
    subject: `Configurazione assistita NextSphere — ${propertyName}`,
    text: "Nuova richiesta di configurazione assistita gratuita\n\n" +
      rows.map(([key, value]) => `${key}: ${value}`).join("\n"),
    html: "<h1>Richiesta di configurazione assistita gratuita</h1>" +
      rows.map(([key, value]) => `<p><strong>${key}:</strong> ${escapeHtml(value!)}</p>`).join(""),
  };
}

/** Stable only for identical submission content, never a browser/visitor ID. */
export function setupIdempotencyKey(requestId: string, payload: unknown): string {
  return `setup-${requestId}-${createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 24)}`;
}
