import type { ImageLoaderProps } from "next/image";

/** Preserve the Cloudinary source/version; only replace the delivery sizing.
 * Existing portfolio records often already contain a 3840 px transform.
 * Do not upscale originals or invalidate signed/authenticated URLs.
 */
export function optimizeCloudinaryUrl(src: string, width = 800, quality?: number): string {
  if (!src) return src;
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") return src;
    const marker = "/image/upload/";
    const index = url.pathname.indexOf(marker);
    if (index < 0) return src;
    const prefix = url.pathname.slice(0, index + marker.length);
    const segments = url.pathname.slice(index + marker.length).split("/");
    if (!segments[0] || segments[0].startsWith("s--") || url.searchParams.has("__cld_token__")) return src;
    const first = decodeURIComponent(segments[0]);
    const transformed = /^(?:[a-z]{1,3}_[^/,]+,?)+$/.test(first);
    const transforms = transformed ? decodeURIComponent(segments.shift()!).split(",") : [];
    // A complex chained transform may crop/overlay content; append a bounded
    // resize rather than changing the original operation.
    const next = decodeURIComponent(segments[0] || "");
    const chained = transformed && /^(?:[a-z]{1,3}_[^/,]+,?)+$/.test(next);
    const boundedWidth = Math.max(16, Math.min(3840, Math.round(width || 800)));
    const q = quality && Number.isFinite(quality) ? `q_${Math.max(1, Math.min(100, Math.round(quality)))}` : "q_auto";
    if (chained || transforms.some(t => !/^(?:w_|q_|f_|c_limit$)/.test(t))) {
      const all = [...(transformed ? [first] : []), ...segments];
      let split = 0;
      while (split < all.length && /^(?:[a-z]{1,3}_[^/,]+,?)+$/.test(decodeURIComponent(all[split]))) split++;
      // Preserve non-delivery operations and cap the final output.
      url.pathname = prefix + [...all.slice(0, split), `f_auto,c_limit,w_${boundedWidth},${q}`, ...all.slice(split)].join("/");
    } else {
      url.pathname = prefix + [`f_auto,c_limit,w_${boundedWidth},${q}`, ...segments].join("/");
    }
    return url.toString();
  } catch { return src; }
}

export function cloudinaryLoader({src, width, quality}: ImageLoaderProps) {
  return optimizeCloudinaryUrl(src, width, quality);
}
