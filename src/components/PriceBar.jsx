import { useMemo, useState } from "react";
import { useJournalStore } from "../store/journalStore";
import { PAPER_TYPES, PRICING } from "../data/options";

async function exportPDF(build) {
  const { default: jsPDF } = await import("jspdf");
  const html2canvas = (await import("html2canvas")).default;

  // Snapshot the live journal scene (spine + cover)
  const sceneEl = document.getElementById("journal-capture");
  if (!sceneEl) return;

  const sceneCanvas = await html2canvas(sceneEl, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#0f0e0c",
    logging: false,
  });

  // Dimensions of the captured scene in px
  const sceneW = sceneCanvas.width;
  const sceneH = sceneCanvas.height;

  // Build an interior page canvas at the same pixel size as the cover portion
  // (cover is always COVER_W wide inside the scene)
  const COVER_W_PX = sceneW; // use full scene width for the page too
  const pageCanvas = document.createElement("canvas");
  pageCanvas.width  = sceneW;
  pageCanvas.height = sceneH;
  const ctx = pageCanvas.getContext("2d");

  // Paper background
  ctx.fillStyle = "#f5efe3";
  ctx.fillRect(0, 0, sceneW, sceneH);

  const margin = sceneW * 0.06;
  const lineColor = "#c8b89a";

  // Header
  if (build.pageHeader) {
    ctx.fillStyle = "#9a8a70";
    ctx.font = `italic ${sceneW * 0.025}px Georgia`;
    ctx.textAlign = "center";
    ctx.fillText(build.pageHeader, sceneW / 2, sceneH * 0.055);
  }

  // Paper lines / dots
  if (build.paper === "lined") {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 0.8;
    const lineCount = 18;
    const startY = sceneH * 0.1;
    const endY   = sceneH * 0.92;
    const gap    = (endY - startY) / lineCount;
    for (let i = 0; i <= lineCount; i++) {
      const y = startY + i * gap;
      ctx.beginPath();
      ctx.moveTo(margin, y);
      ctx.lineTo(sceneW - margin, y);
      ctx.stroke();
    }
  } else if (build.paper === "dotted") {
    ctx.fillStyle = lineColor;
    const cols = 14, rows = 20;
    const startX = margin, startY = sceneH * 0.1;
    const gapX = (sceneW - margin * 2) / (cols - 1);
    const gapY = (sceneH * 0.82) / (rows - 1);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.beginPath();
        ctx.arc(startX + c * gapX, startY + r * gapY, sceneW * 0.004, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (build.paper === "planner") {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    const colW = (sceneW - margin * 2) / days.length;
    const top = sceneH * 0.1, bottom = sceneH * 0.92;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 0.8;
    ctx.fillStyle = "#9a8a70";
    ctx.font = `${sceneW * 0.022}px Georgia`;
    ctx.textAlign = "center";
    days.forEach((d, i) => {
      const x = margin + i * colW;
      ctx.strokeRect(x, top, colW - 4, bottom - top);
      ctx.fillText(d, x + colW / 2 - 2, top + sceneH * 0.04);
    });
  }

  // Footer
  if (build.pageFooter) {
    ctx.fillStyle = "#9a8a70";
    ctx.font = `italic ${sceneW * 0.025}px Georgia`;
    ctx.textAlign = "center";
    ctx.fillText(build.pageFooter, sceneW / 2, sceneH * 0.965);
  }

  // --- Compose PDF ---
  // We place cover and page side by side on one landscape-ish page
  // PDF page size: width = sceneW*2 px, height = sceneH px (in mm proportional)
  const pxToMm = 0.2645; // 1px = 0.2645mm at 96dpi
  const pdfW = (sceneW * 2 + 20) * pxToMm; // +20px gap between them
  const pdfH = (sceneH + 20) * pxToMm;      // +10px top/bottom margin

  const { default: jsPDFClass } = await import("jspdf");
  const pdf = new jsPDFClass({
    orientation: pdfW > pdfH ? "landscape" : "portrait",
    unit: "mm",
    format: [pdfW, pdfH],
  });

  const marginMm = 5 * pxToMm;
  const itemW    = sceneW * pxToMm;
  const itemH    = sceneH * pxToMm;

  // Cover (left)
  pdf.addImage(sceneCanvas.toDataURL("image/png"), "PNG", marginMm, marginMm, itemW, itemH);

  // Interior page (right)
  pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", marginMm + itemW + 10 * pxToMm, marginMm, itemW, itemH);

  pdf.save("paper-lab-design.pdf");
}

async function exportBlueprint(build) {
  const blueprint = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    design: {
      ...build,
      coverImage: build.coverImage ? "[custom-image-blob]" : null,
    },
  };
  const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "paper-lab-blueprint.json";
  a.click();
  URL.revokeObjectURL(url);
}

export default function PriceBar() {
  const { build, saveDraft, drafts, loadDraft, getShareUrl, reset } = useJournalStore();
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const total = useMemo(() => {
    let price = PRICING.base;
    if (build.monogram) price += PRICING.goldFoil;
    const paper = PAPER_TYPES.find((p) => p.id === build.paper);
    if (paper?.premium) price += PRICING.premiumPaper;
    if (build.addOns.penClip) price += PRICING.penClip;
    if (build.addOns.elasticBand) price += PRICING.elasticBand;
    return price;
  }, [build]);

  const handleShare = () => {
    navigator.clipboard.writeText(getShareUrl()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try { await exportPDF(build); } finally { setExporting(false); }
  };

  return (
    <div className="price-bar">
      <div className="price-display">
        <span className="price-label">Your Total</span>
        <span className="price-amount">Rs {total.toLocaleString()}</span>
      </div>

      <div className="price-actions">
        <button className="btn-secondary" onClick={saveDraft}>Save Draft</button>
        <button className="btn-secondary" onClick={handleShare}>
          {copied ? "Copied!" : "Share Design"}
        </button>
        <button className="btn-secondary" onClick={handleExportPDF} disabled={exporting}>
          {exporting ? "Generating..." : "Download PDF"}
        </button>
        <button className="btn-secondary" onClick={() => exportBlueprint(build)}>
          Export Blueprint JSON
        </button>
        <button className="btn-ghost" onClick={reset}>Reset</button>
      </div>

      {drafts.length > 0 && (
        <div className="drafts">
          <span className="drafts-label">Saved Drafts</span>
          <div className="draft-list">
            {drafts.map((d, i) => (
              <button key={d.savedAt} className="draft-item" onClick={() => loadDraft(d)}>
                Draft {i + 1} — {new Date(d.savedAt).toLocaleDateString()}
              </button>
            ))}
          </div>
        </div>
      )}

      <button className="btn-primary">Add to Cart — Rs {total.toLocaleString()}</button>
    </div>
  );
}
