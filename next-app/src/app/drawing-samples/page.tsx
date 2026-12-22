import { publicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { getSiteContent } from "@/lib/public-data";
import { resolveDrawingSamples } from "@/lib/drawing-samples";
import { bundledSamples } from "@/lib/bundled-samples";
import { publicWhatsAppNumber } from "@/lib/public-contact";
import Link from "next/link";
import DrawingSamples from "@/components/studio/DrawingSamples";
export const metadata: Metadata = publicMetadata({
  title: "Architectural Working Drawing Samples & PDF Booklets",
  description:
    "Browse real RenderLine sample booklets by plot size, including architectural working, dimensioned layouts, electrical, plumbing and drainage PDFs.",
  alternates: { canonical: "/drawing-samples" },
});
export const revalidate = 60;
export default async function SamplesPage() {
  const { data: c } = await getSiteContent();
  const samples = resolveDrawingSamples(c?.drawing_samples, bundledSamples);
  return (
    <div className="rl-site edition-samples">
      <header className="rl-shell rl-samples-library-header">
        <Link href="/" className="edition-back">RenderLine Studio / Drawing samples</Link>
        <div className="rl-samples-library-intro"><div><h1>Drawing sample <em>library.</em></h1><p>Explore actual drawing sets, organized by plot size and discipline. Open a PDF to review every sheet before starting your project.</p></div>
        <div className="rl-samples-library-stats" aria-label="Published sample library"><div><strong>{samples.length}</strong><span>PDF documents</span></div><div><strong>{new Set(samples.map(s=>s.marla)).size}</strong><span>Plot sizes</span></div>{samples.length > 0 && samples.every(s=>s.pageCount) && <div><strong>{samples.reduce((n,s)=>n+(s.pageCount||0),0)}</strong><span>PDF pages</span></div>}</div></div>
      </header>
      <section className="rl-shell rl-section" id="sample-library" style={{ paddingTop: 15 }}>
        <DrawingSamples
          samples={samples}
          number={publicWhatsAppNumber(c?.contact_whatsapp)}
        />
      </section>
    </div>
  );
}
