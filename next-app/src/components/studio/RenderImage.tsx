"use client";
import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";
import { cloudinaryLoader } from "@/lib/cloudinary-loader";
import curatedPortfolio from "@/lib/published-portfolio.json";

export default function RenderImage(props: ImageProps) {
  const source = typeof props.src === "string"
    ? props.src
    : "src" in props.src ? props.src.src : props.src.default.src;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === source;
  const cloudinary = source.startsWith("https://res.cloudinary.com/");
  const curated = source.startsWith("/assets/portfolio/2026-12-22/") ? curatedPortfolio.find(item => item.image_url === source) : undefined;

  return (
    <>
      {curated ? (
        // These assets already have verified WebP breakpoints. Native srcset
        // serves the exact compressed file without another server-side encode.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={curated.variants[0]?.url || curated.image_url}
          srcSet={[...curated.variants, {url:curated.image_url, width:curated.width}].map(v => `${v.url} ${v.width}w`).join(", ")}
          sizes={props.sizes || "100vw"}
          alt={props.alt}
          width={curated.width}
          height={curated.height}
          className={props.className}
          loading={props.loading || (props.priority ? "eager" : "lazy")}
          fetchPriority={props.fetchPriority || (props.priority ? "high" : undefined)}
          decoding="async"
          style={{
            ...(props.fill ? {position:"absolute", inset:0, width:"100%", height:"100%"} : {}),
            ...props.style,
            ...(failed ? {visibility:"hidden",...(props.fill ? {} : {display:"none"})} : {}),
          }}
          onError={event => { setFailedSource(source); props.onError?.(event); }}
          onLoad={event => { setFailedSource(null); props.onLoad?.(event); }}
        />
      ) : <Image
        {...props}
        alt={props.alt}
        loader={cloudinary ? cloudinaryLoader : props.loader}
        style={{
          ...props.style,
          ...(failed ? { visibility: "hidden", ...(props.fill ? {} : { display: "none" }) } : {}),
        }}
        onError={event => {
          setFailedSource(source);
          props.onError?.(event);
        }}
        onLoad={event => {
          setFailedSource(null);
          props.onLoad?.(event);
        }}
      />}
      {failed && (
        <span
          className={"rl-image-unavailable" + (props.fill ? "" : " rl-image-unavailable-block")}
          role="img"
          aria-label={`${props.alt || "Image"}: preview unavailable`}
        >
          <ImageOff size={28} strokeWidth={1.4} aria-hidden="true" />
          <span>Preview unavailable</span>
        </span>
      )}
    </>
  );
}
