import "server-only";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel functions accept request bodies up to 4.5 MB

/** Response headers shared by every file and export route: never cached, never sniffed, never framed. */
export function privateHeaders(contentType: string, filename: string) {
  const ascii = filename.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "file";
  return {
    "Content-Type": contentType,
    "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename.slice(0, 120))}`,
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "X-Robots-Tag": "noindex, nofollow",
  };
}

/** Real PDF check: the magic bytes must say %PDF- regardless of the file name or browser-sent type. */
export function isPdf(bytes: Uint8Array) {
  return bytes.length > 8 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
}

export function safeFilename(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "document.pdf";
  const cleaned = base.replace(/[\u0000-\u001F\u007F"<>|:*?]+/g, "").trim().slice(0, 120);
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned || "document"}.pdf`;
}
