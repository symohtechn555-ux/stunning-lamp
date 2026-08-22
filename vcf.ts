export type ContactRow = { name: string; phone: string };

// Builds a standard VCF 3.0 file from a list of {name, phone}
export function buildVcf(contacts: ContactRow[]): string {
  return contacts
    .map((c) => {
      const safeName = escapeVcfText(c.name);
      const safePhone = normalizePhone(c.phone);
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${safeName}`,
        `TEL;TYPE=CELL:${safePhone}`,
        "END:VCARD",
      ].join("\n");
    })
    .join("\n");
}

function escapeVcfText(text: string): string {
  return text.replace(/([,;\\])/g, "\\$1").trim();
}

// Keeps a leading + and digits only, e.g. "+1 (555) 123-4567" -> "+15551234567"
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");
  return (hasPlus ? "+" : "+") + digits; // always store/export with a leading +
}

// Basic validation: + followed by 7–15 digits (E.164-ish)
export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^\+\d{7,15}$/.test(normalized);
}
