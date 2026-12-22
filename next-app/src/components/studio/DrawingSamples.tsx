"use client";
import { useState } from "react";
import Image from "@/components/studio/RenderImage";
import { ArrowUpRight, FileText, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import { publicSampleAssetUrl, type DrawingSample } from "@/lib/drawing-samples";
import EnquiryLink from "./EnquiryLink";

const types = [
  ["all", "All documents"], ["booklet", "Complete booklets"],
  ["working", "Architectural working"], ["mep", "Electrical & plumbing"],
  ["structure", "Structure"], ["submission", "Submission"],
] as const;
type Discipline = typeof types[number][0];
function plotLabel(size: number | string) { return Number(size) === 20 ? "1 Kanal" : `${size} Marla`; }
function fileSize(bytes: number) {return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes/1024))} KB` : `${(bytes/(1024*1024)).toFixed(1)} MB`;}
const sampleType = (s: DrawingSample) => types.find(([key])=>key===s.discipline)?.[1] || "Technical drawings";
const disciplineOrder: Record<DrawingSample["discipline"],number> = {booklet:0,working:1,mep:2,structure:3,submission:4};

function DocumentCard({ sample:s, number }: {sample: DrawingSample; number: string}) {
  const [expanded,setExpanded] = useState(false);
  const previews=s.previews.map((url,index)=>({url,index,page:s.previewPages?.[index],label:s.previewLabels?.[index]||`Drawing preview ${index+1}`}));
  // Show the actual elevation, dimensioned plan and front working elevation in the 30-page set first.
  // The expanded list follows the original document's page order.
  const selectedPages=s.id==="working-1-kanal-residential"?[2,7,11]:s.id==="working-architecture-25x45"?[1,2,5]:[];
  const featured=selectedPages.length?selectedPages.map(page=>previews.find(p=>p.page===page)).filter((p):p is typeof previews[number]=>!!p):[];
  const visible=expanded?previews:(featured.length===3?featured:previews.slice(0,3));
  const disciplineLabel=sampleType(s);
  return <article className={`rl-sample-document rl-drawing-document rl-sample-catalogue-card ${s.discipline==="booklet"?"rl-sample-booklet":""}`}>
    <div className="rl-sample-card-main"><div className="rl-sample-card-copy">
      <p className="rl-sample-kicker"><FileText size={16} aria-hidden="true" /> {s.discipline==="booklet"?"Complete residential booklet":disciplineLabel}</p>
      <h3>{s.title}</h3><p className="rl-sample-level">{s.level}</p>
      <p className="rl-sample-description">{s.description}</p>
    </div><div className="rl-sample-card-actions">
      <p className="rl-sample-pdf-meta"><strong>PDF{s.pageCount?` · ${s.pageCount} pages`:""}</strong>{s.fileSizeBytes&&<span>{fileSize(s.fileSizeBytes)}</span>}</p>
      <a className="rl-button" href={publicSampleAssetUrl(s.pdf)} target="_blank" rel="noopener noreferrer">Open {s.pageCount?`${s.pageCount}-page`:"sample"} PDF <ArrowUpRight size={16} aria-hidden="true" /></a>
      <EnquiryLink className="rl-text-link" number={number} message={`Hello RenderLine Studio, I have reviewed your ${s.title} PDF and would like to discuss similar drawings for my plot.`}>Request similar drawings <MessageCircle size={15} aria-hidden="true" /></EnquiryLink>
    </div></div>
    <div className="rl-sample-preview-heading"><span>{expanded?"Available sheet previews":"Selected sheet previews"}</span><span>{visible.length} of {s.previews.length} previews</span></div>
    <div className={`rl-work-grid rl-drawing-preview-grid rl-sample-preview-strip ${expanded?"is-expanded":""}`}>
      {visible.map(p=><a key={p.url} href={publicSampleAssetUrl(p.url)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.title}: ${p.label}${p.page?` (PDF page ${p.page})`:""}`}>
        <div className="rl-sample-preview-image"><Image src={publicSampleAssetUrl(p.url)} unoptimized={publicSampleAssetUrl(p.url).startsWith("/assets/drawing-samples/")} alt={`${p.label} — ${s.title}`} fill sizes="(max-width:700px) 170px, (max-width:1100px) 250px, 390px" loading="lazy" style={{objectFit:"contain"}}/></div>
        <div className="rl-sample-preview-caption"><span>{p.label}</span>{p.page&&<small>Page {p.page}</small>}<ArrowUpRight size={13} aria-hidden="true"/></div>
      </a>)}
    </div>
    {s.previews.length>3&&<button type="button" className="rl-text-link rl-sample-expand" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?"Show selected sheets":`View all ${s.previews.length} sheet previews`}{expanded?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</button>}
  </article>;
}
export default function DrawingSamples({samples,number}:{samples:DrawingSample[];number:string}){
  const [discipline,setDiscipline]=useState<Discipline>("all");
  const [size,setSize]=useState("all");
  const sizes=[...new Set(samples.map(s=>s.marla))].sort((a,b)=>b-a);
  const availableTypes=types.filter(([key])=>key==="all"||samples.some(s=>s.discipline===key));
  const shown=samples.filter(s=>(discipline==="all"||s.discipline===discipline)&&(size==="all"||s.marla===Number(size)));
  const grouped=sizes.map(marla=>({marla,items:shown.filter(s=>s.marla===marla).sort((a,b)=>disciplineOrder[a.discipline]-disciplineOrder[b.discipline])})).filter(g=>g.items.length>0);
  const reset=()=>{setSize("all");setDiscipline("all");};
  return <div className="rl-sample-catalogue">
    <div className="rl-sample-filter-bar"><div className="rl-sample-filter-group"><p>Plot size</p><div className="rl-filter-row" role="group" aria-label="Plot size"><button type="button" aria-pressed={size==="all"} onClick={()=>setSize("all")}>All sizes <span>({samples.length})</span></button>{sizes.map(n=><button key={n} type="button" aria-pressed={size===String(n)} onClick={()=>setSize(String(n))}>{plotLabel(n)} <span>({samples.filter(s=>s.marla===n).length})</span></button>)}</div></div>
      <div className="rl-sample-filter-group"><p>Drawing type</p><div className="rl-filter-row" role="group" aria-label="Drawing type">{availableTypes.map(([key,label])=><button key={key} type="button" aria-pressed={discipline===key} onClick={()=>setDiscipline(key)}>{label} <span>({samples.filter(s=>key==="all"||s.discipline===key).length})</span></button>)}</div></div>
    </div>
    <div className="rl-drawing-results-bar"><p aria-live="polite">Showing {shown.length} of {samples.length} PDF {samples.length===1?"document":"documents"}</p>{(size!=="all"||discipline!=="all")&&<button type="button" className="rl-text-link" onClick={reset}>Reset filters</button>}</div>
    {grouped.length?grouped.map(g=><section key={g.marla} className="rl-sample-size-section" aria-labelledby={`sample-size-${g.marla}`}><div className="rl-sample-size-heading"><h2 id={`sample-size-${g.marla}`}>{plotLabel(g.marla)} <span>Residential samples</span></h2><p>{g.items.length} {g.items.length===1?"PDF":"PDFs"}{g.items.every(s=>s.pageCount)?` · ${g.items.reduce((sum,s)=>sum+(s.pageCount||0),0)} pages`:""}</p></div>{g.items.map(s=><DocumentCard key={s.id} sample={s} number={number}/>)}</section>):<div className="rl-empty"><h2>{samples.length?"No exact match yet.":"Request a drawing sample."}</h2><p>Reset the filters to see available PDFs, or request a sample for your own plot size and drawing requirements.</p>{samples.length>0&&<button type="button" className="rl-button" onClick={reset}>Show all documents</button>}</div>}
    <aside className="rl-sample-request"><div><h2>Need a different plot size or drawing type?</h2><p>Ask for a relevant sample. These anonymized examples demonstrate the drawing output only; they are not construction-ready or authority-approved documents for another plot.</p></div><EnquiryLink className="rl-button rl-button-quiet" number={number} message="Hello RenderLine Studio, I would like a drawing sample for my plot size and requirements.">Request a drawing sample <ArrowUpRight size={16} aria-hidden="true"/></EnquiryLink></aside>
  </div>;
}
