/**
 * Location QR codes (Phase 4).
 *
 * Payload format:  "zone:<location-id>"   e.g. "zone:candy-section"
 *
 * Deliberately contains ONLY the internal location id — never credentials,
 * never worker data. Because the payload is derived from the stable zone id,
 * regenerating a code produces the same QR: printed labels keep working.
 */
import QRCode from "qrcode";
import { ZONE_BY_ID } from "../data/zones";

export const qrPayloadFor = (zoneId: string) => `zone:${zoneId}`;

export async function makeQrDataUrl(zoneId: string, size = 480): Promise<string> {
  return QRCode.toDataURL(qrPayloadFor(zoneId), {
    width: size,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#0c2822", light: "#ffffff" },
  });
}

/**
 * Parse a scanned payload back into a known zone id.
 * Accepts the native "zone:<id>" format, a "#/here/<id>" app link, or a bare
 * id — anything else (foreign QR codes) resolves to null.
 */
export function parseLocationPayload(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;

  const forms: Array<string | null> = [
    /^zone:([a-z0-9][a-z0-9-]*)$/i.exec(s)?.[1] ?? null,
    /#\/here\/([a-z0-9][a-z0-9-]*)/i.exec(s)?.[1] ?? null,
    /^[a-z0-9][a-z0-9-]*$/i.test(s) ? s : null,
  ];

  for (const candidate of forms) {
    if (candidate && ZONE_BY_ID.has(candidate.toLowerCase())) {
      return candidate.toLowerCase();
    }
  }
  return null;
}
