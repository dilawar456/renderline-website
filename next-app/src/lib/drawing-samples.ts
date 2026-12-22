export type DrawingSample = {
  id: string;
  title: string;
  discipline: "booklet" | "working" | "mep" | "structure" | "submission";
  marla: number;
  level: string;
  description: string;
  pdf: string;
  previews: string[];
  previewLabels?: string[];
  previewPages?: number[];
  pageCount?: number;
  fileSizeBytes?: number;
};
export function safeSampleUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const u = new URL(value);
    const publicStudioAsset =
      u.hostname === "renderline.pk" ||
      (u.hostname === "res.cloudinary.com" &&
        u.pathname.startsWith("/dzp70azv3/")) ||
      (u.hostname === "ywqtjgtqwbylkgofogxe.supabase.co" &&
        /^\/storage\/v1\/(?:object|render\/image)\/public\//.test(u.pathname));
    return (
      publicStudioAsset &&
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      [
        "res.cloudinary.com",
        "ywqtjgtqwbylkgofogxe.supabase.co",
        "renderline.pk",
      ].includes(u.hostname)
    );
  } catch {
    return false;
  }
}
export function validSamples(value: unknown): value is DrawingSample[] {
  return (
    Array.isArray(value) &&
    value.length <= 100 &&
    new Set(value.map((s) => s?.id)).size === value.length &&
    value.every(
      (s) =>
        s &&
        typeof s.id === "string" &&
        s.id.trim().length > 0 &&
        s.id.length <= 100 &&
        typeof s.title === "string" &&
        s.title.trim().length > 0 &&
        s.title.length <= 200 &&
        ["booklet", "working", "mep", "structure", "submission"].includes(s.discipline) &&
        typeof s.marla === "number" &&
        s.marla > 0 &&
        s.marla <= 1000 &&
        typeof s.level === "string" &&
        s.level.trim().length > 0 &&
        s.level.length <= 150 &&
        typeof s.description === "string" &&
        s.description.length <= 3000 &&
        (s.pageCount === undefined || (Number.isInteger(s.pageCount) && s.pageCount > 0 && s.pageCount <= 10000)) &&
        (s.fileSizeBytes === undefined || (Number.isSafeInteger(s.fileSizeBytes) && s.fileSizeBytes > 0)) &&
        safeSampleUrl(s.pdf) &&
        Array.isArray(s.previews) &&
        s.previews.length >= 1 &&
        s.previews.length <= 40 &&
        s.previews.every(safeSampleUrl) &&
        (s.previewLabels === undefined || (Array.isArray(s.previewLabels) && s.previewLabels.length === s.previews.length && s.previewLabels.every((label: unknown) => typeof label === "string" && label.trim().length > 0 && label.length <= 150))) &&
        (s.previewPages === undefined || (Array.isArray(s.previewPages) && s.previewPages.length === s.previews.length && new Set(s.previewPages).size === s.previewPages.length && s.previewPages.every((n: number) => Number.isInteger(n) && n >= 1 && n <= (s.pageCount || 10000)))),
    )
  );
}

/** The DB's legacy empty array is its default (no published library).
 * An explicit empty owner save is represented by an object marker, so
 * deleting the last sample never unexpectedly restores bundled examples.
 * Existing nonempty arrays remain canonical and untouched.
 */
export function resolveDrawingSamples(value: unknown, bundled: DrawingSample[]): DrawingSample[] {
  if (Array.isArray(value)) return value.length === 0 ? bundled : validSamples(value) ? value : [];
  return value == null ? bundled : [];
}
export function serializeDrawingSamples(samples: DrawingSample[]) {
  return samples.length ? samples : { version: 1, samples: [] };
}
/** Serve approved bundled assets from the current host for local preview and production. */
export function publicSampleAssetUrl(value: string): string {
  try {
    const u = new URL(value);
    if (u.protocol === "https:" && u.hostname === "renderline.pk" && u.pathname.startsWith("/assets/drawing-samples/2026-12-22/")) {
      return u.pathname;
    }
  } catch {}
  return value;
}
