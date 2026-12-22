"use client";
import { useState } from "react";
import Image from "@/components/studio/RenderImage";
import { ArrowUpRight, FileText, MessageCircle } from "lucide-react";
import { publicSampleAssetUrl, type DrawingSample } from "@/lib/drawing-samples";
import EnquiryLink from "./EnquiryLink";

const types = [
  ["all", "All drawings"],
  ["working", "Architectural working"],
  ["structure", "Structure"],
  ["submission", "Submission"],
] as const;
type Discipline = typeof types[number][0];
function plotLabel(size: number | string) {
  return Number(size) === 20 ? "1 kanal" : `${size} marla`;
}
function fileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DocumentCard({ sample: s, number }: { sample: DrawingSample; number: string }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? s.previews : s.previews.slice(0, 3);
  const disciplineLabel = types.find(([key]) => key === s.discipline)?.[1] || "Technical drawings";
  return (
    <article className="rl-sample-document rl-drawing-document">
      <div className="rl-drawing-document-head">
        <div>
          <p className="rl-drawing-meta">{disciplineLabel} · {plotLabel(s.marla)}</p>
          <h2>{s.title}</h2>
          <p>{s.level}</p>
        </div>
        <span className="rl-drawing-file"><FileText size={20} strokeWidth={1.5} aria-hidden="true" /> PDF{s.pageCount ? ` · ${s.pageCount} pages` : ""}{s.fileSizeBytes ? ` · ${fileSize(s.fileSizeBytes)}` : ""}</span>
      </div>
      {s.description && <p>{s.description}</p>}
      <div className="rl-work-grid rl-drawing-preview-grid">
        {visible.map((url, i) => (
          <a key={`${url}-${i}`} href={publicSampleAssetUrl(url)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.title} preview ${i + 1}`}>
            <Image src={publicSampleAssetUrl(url)} unoptimized={publicSampleAssetUrl(url).startsWith("/assets/drawing-samples/")} alt={`${s.title}, drawing preview ${i + 1}`} fill sizes="(max-width:700px) calc((100vw - 80px) / 2), 240px" loading="lazy" style={{ objectFit: "contain" }} />
            <span>Preview {i + 1}</span>
          </a>
        ))}
      </div>
      {s.previews.length > 3 && <button type="button" className="rl-text-link" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Show fewer previews" : `Show all ${s.previews.length} previews`}</button>}
      <div className="rl-actions rl-drawing-actions">
        <a className="rl-button" href={publicSampleAssetUrl(s.pdf)} target="_blank" rel="noopener noreferrer">Open sample PDF <ArrowUpRight size={16} aria-hidden="true" /></a>
        <EnquiryLink className="rl-text-link" number={number} message={`Hello RenderLine Studio, I have reviewed your ${s.title} PDF and would like to discuss similar ${disciplineLabel.toLowerCase()} drawings for my plot.`}>Request similar drawings <MessageCircle size={16} aria-hidden="true" /></EnquiryLink>
      </div>
    </article>
  );
}

export default function DrawingSamples({ samples, number }: { samples: DrawingSample[]; number: string }) {
  const [discipline, setDiscipline] = useState<Discipline>("all");
  const [size, setSize] = useState("all");
  const sizes = [...new Set([3, 4, 5, 6, 7, 8, 9, 10, 20, ...samples.map(s => s.marla)])].sort((a, b) => a-b);
  const shown = samples.filter(s => (discipline === "all" || s.discipline === discipline) && (size === "all" || s.marla === Number(size)));
  const typeLabel = discipline === "all" ? "technical" : (types.find(([key]) => key === discipline)?.[1] || "technical").toLowerCase();
  return (
    <div className="edition-library">
      <aside className="edition-library-filter">
        <h2>Find your sample</h2><p>Choose the drawings and plot size you need.</p>
        <div className="rl-filter-row" aria-label="Drawing discipline">
          {types.map(([key, label]) => <button type="button" key={key} aria-pressed={discipline === key} onClick={() => setDiscipline(key)}>{label} <span aria-hidden="true">({samples.filter(s => key === "all" || s.discipline === key).length})</span></button>)}
        </div>
        <label style={{ maxWidth: 300, marginBottom: 25 }}>Plot size
          <select value={size} onChange={e => setSize(e.target.value)}>
            <option value="all">All plot sizes</option>
            {sizes.map(n => <option key={n} value={n}>{plotLabel(n)}</option>)}
          </select>
        </label>
      </aside>
      <div className="edition-library-results">
        <div className="rl-drawing-results-bar">
          <p aria-live="polite">{shown.length} {shown.length === 1 ? "PDF sample" : "PDF samples"} available{size === "all" ? "" : ` for ${plotLabel(size)}`}</p>
          {(discipline !== "all" || size !== "all") && <button type="button" className="rl-text-link" onClick={() => { setDiscipline("all"); setSize("all"); }}>Reset filters</button>}
        </div>
        {shown.length ? shown.map(s => <DocumentCard key={s.id} sample={s} number={number} />) : (
          <div className="rl-empty">
            <h2>{samples.length > 0 ? "No exact match yet." : "A drawing set matched to your plot."}</h2>
            <p>{samples.length > 0 ? "Change the filters to see available PDFs, or request a sample for your specific project." : "Public sample PDFs are not yet available. Tell us your plot size and drawing requirements, and request a relevant sample directly."}</p>
            <EnquiryLink className="rl-button" number={number} message={`Hello RenderLine Studio, please share a ${size === "all" ? "standard plot" : plotLabel(size)} ${typeLabel} drawing sample PDF. I would like to review the drawing scope for my project.`}>Request this drawing sample <ArrowUpRight size={16} aria-hidden="true" /></EnquiryLink>
          </div>
        )}
        <p className="rl-note">Samples explain the drawing output; each client&apos;s layout is checked against actual dimensions, requirements and applicable submission conditions. A sample is not a site-ready construction or approval document for another plot.</p>
      </div>
    </div>
  );
}
