import { useEffect } from "react";

const FEATURES = [
  { icon: "🎨", title: "Live Cover Builder", desc: "16 colors + custom hex picker. CSS texture overlays with mix-blend-mode. Color transitions animate on every pick." },
  { icon: "🖼️", title: "Drag & Drop Canvas", desc: "Image upload via URL.createObjectURL. react-rnd for drag/resize. SVG clipPath clips all content to cover bounds." },
  { icon: "✦",  title: "Gold Foil Monogram", desc: "Layered text-shadow stack simulates foil embossing. Framer Motion spring animates it on every keystroke." },
  { icon: "📖", title: "Spine & Pages", desc: "Spine width springs with page count (100–400pp). Paper types — Lined, Dotted, Blank, Planner — as inline SVGs." },
  { icon: "📄", title: "PDF Export", desc: "html2canvas snapshots the DOM at 2× scale. Canvas 2D API draws the interior. Both on one custom jsPDF page." },
  { icon: "🔗", title: "URL State Sharing", desc: "Full design Base64-encoded into the URL. Paste anywhere to restore the exact design — no database needed." },
];

const TECH = [
  ["React 18 + Vite",     "UI architecture & build tooling"],
  ["Zustand",             "Global state + localStorage persistence"],
  ["Framer Motion",       "Spring animations & page transitions"],
  ["react-rnd",           "Drag & resize for canvas layers"],
  ["html2canvas + jsPDF", "Client-side PDF generation"],
  ["Canvas API + SVG",    "Page drawing, lines, clip masks"],
];

const SKILLS = [
  "Complex client-side state", "Real-time visual feedback", "Drag & drop with bounds",
  "Client-side PDF generation", "SVG masking", "CSS blend modes",
  "Spring animation design", "URL-encoded sharing", "localStorage persistence", "Component composition",
];

const STATS = [
  { value: "8+",  label: "Components" },
  { value: "0",   label: "API Calls" },
  { value: "3",   label: "Export Formats" },
  { value: "16+", label: "Cover Colors" },
  { value: "∞",   label: "Shareable Designs" },
];

const CHALLENGES = [
  {
    challenge: "No backend for image storage",
    solution: "URL.createObjectURL creates a temporary local URL for uploaded images. The image is excluded from URL sharing (blobs can't be serialized) but persists for the session.",
  },
  {
    challenge: "PDF must match the live preview exactly",
    solution: "html2canvas snapshots the actual DOM element at 2× pixel density. The interior page is drawn programmatically via Canvas 2D API at matching dimensions, then both are placed side-by-side on a single custom-sized jsPDF page.",
  },
  {
    challenge: "Sharing designs without a database",
    solution: "The entire Zustand build object is JSON-serialized, URI-encoded, and Base64-encoded into the URL query string. On load, the app decodes it and hydrates the store — zero server round-trips.",
  },
];

async function exportWord(build) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, Table, TableRow, TableCell, WidthType, ShadingType } = await import("docx");
  const { saveAs } = await import("file-saver");

  const gold = "8A6A20";
  const muted = "9A8A70";
  const dark = "2A2018";

  const heading = (text) => new Paragraph({
    children: [new TextRun({ text: text.toUpperCase(), bold: true, color: gold, size: 18, font: "Georgia" })],
    spacing: { before: 200, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E0D4C0" } },
  });

  const body = (text) => new Paragraph({
    children: [new TextRun({ text, size: 20, color: dark, font: "Calibri" })],
    spacing: { after: 80 },
  });

  const bullet = (text) => new Paragraph({
    children: [new TextRun({ text, size: 19, color: "5A4A38", font: "Calibri" })],
    bullet: { level: 0 },
    spacing: { after: 40 },
  });

  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } } },
      children: [
        // Title
        new Paragraph({
          children: [new TextRun({ text: "✦ The Paper Lab", bold: true, size: 36, color: gold, font: "Georgia" })],
          spacing: { after: 60 },
        }),
        new Paragraph({
          children: [new TextRun({ text: "Premium Journal Customizer  ·  React Portfolio Project  ·  No Backend", size: 18, color: muted, font: "Calibri" })],
          spacing: { after: 40 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Stack: ", bold: true, size: 18, color: muted, font: "Calibri" }),
            new TextRun({ text: "React · Zustand · Framer Motion · react-rnd · html2canvas · jsPDF", size: 18, color: dark, font: "Calibri" }),
          ],
          spacing: { after: 20 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Backend: ", bold: true, size: 18, color: muted, font: "Calibri" }),
            new TextRun({ text: "None — fully client-side", size: 18, color: dark, font: "Calibri" }),
          ],
          spacing: { after: 200 },
        }),

        // Overview
        heading("Overview"),
        body("The Paper Lab is a high-fidelity stationery customizer that lets users design a premium journal entirely in the browser — cover color, texture, spine, paper type, monogram, and custom artwork — with no backend. It demonstrates complex client-side state management, real-time visual feedback, drag-and-drop canvas interactions, and client-side PDF generation. Designs are shared via Base64 URL encoding; drafts persist in localStorage via Zustand's persist middleware."),

        // Stats
        heading("At a Glance"),
        ...["8+ React Components", "0 API Calls / No Backend", "3 Export Formats (PDF, JSON Blueprint, URL Share)", "16+ Cover Color Options", "∞ Shareable Designs via URL"].map(bullet),

        // Features
        heading("Key Features & Implementation"),
        ...FEATURES.flatMap((f) => [
          new Paragraph({
            children: [new TextRun({ text: `${f.icon}  ${f.title}`, bold: true, size: 20, color: dark, font: "Calibri" })],
            spacing: { before: 120, after: 40 },
          }),
          body(f.desc),
        ]),

        // Tech Stack
        heading("Technology Stack"),
        ...TECH.map(([name, note]) => new Paragraph({
          children: [
            new TextRun({ text: `${name}  —  `, bold: true, size: 19, color: dark, font: "Calibri" }),
            new TextRun({ text: note, size: 19, color: "5A4A38", font: "Calibri" }),
          ],
          spacing: { after: 50 },
        })),

        // Challenges
        heading("Engineering Challenges & Solutions"),
        ...CHALLENGES.flatMap((c) => [
          new Paragraph({
            children: [new TextRun({ text: `Challenge: ${c.challenge}`, bold: true, size: 19, color: dark, font: "Calibri" })],
            spacing: { before: 120, after: 40 },
          }),
          new Paragraph({
            children: [new TextRun({ text: `Solution: ${c.solution}`, size: 19, color: "5A4A38", font: "Calibri" })],
            spacing: { after: 60 },
          }),
        ]),

        // Skills
        heading("Skills Demonstrated"),
        body(SKILLS.join("  ·  ")),

        // Footer
        new Paragraph({
          children: [new TextRun({ text: "github.com/[your-username]/paper-lab", size: 18, color: muted, font: "Calibri" })],
          alignment: AlignmentType.RIGHT,
          spacing: { before: 300 },
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: "E0D4C0" } },
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, "paper-lab-portfolio.docx");
}

export default function PortfolioDoc() {
  useEffect(() => { document.title = "The Paper Lab — Portfolio Case Study"; }, []);

  return (
    <div className="pd-root">
      <div className="pd-print-bar no-print">
        <span className="pd-print-hint">Browser Print → Save as PDF · A4 · No margins</span>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="pd-word-btn" onClick={exportWord}>Export Word ↓</button>
          <button className="pd-print-btn" onClick={() => window.print()}>Save as PDF ↓</button>
        </div>
      </div>

      <div className="pd-page">

        {/* Header */}
        <header className="pd-header">
          <div>
            <div className="pd-logo">✦ The Paper Lab</div>
            <div className="pd-tagline">Premium Journal Customizer · React Portfolio Project</div>
          </div>
          <div className="pd-header-right">
            <div className="pd-meta-row"><span className="pd-meta-label">Stack</span><span>React · Zustand · Framer Motion</span></div>
            <div className="pd-meta-row"><span className="pd-meta-label">Backend</span><span>None — fully client-side</span></div>
            <div className="pd-meta-row"><span className="pd-meta-label">Type</span><span>Frontend Web App</span></div>
          </div>
        </header>

        <div className="pd-rule" />

        {/* Overview + mockup */}
        <section className="pd-overview">
          <div className="pd-overview-text">
            <h2 className="pd-section-heading">Overview</h2>
            <p className="pd-body">
              The Paper Lab is a high-fidelity stationery customizer — cover color, texture, spine, paper type,
              monogram, and custom artwork — built entirely in the browser with no backend. It demonstrates
              complex client-side state, real-time visual feedback, drag-and-drop canvas interactions, and
              client-side PDF generation. Designs share via Base64 URL; drafts persist in localStorage.
            </p>
          </div>
          <div className="pd-mockup-wrap">
            <div className="pd-mockup">
              <div className="pd-mockup-spine" />
              <div className="pd-mockup-cover">
                <span className="pd-mockup-mono">PL</span>
                <div className="pd-mockup-lines">{[...Array(5)].map((_, i) => <div key={i} className="pd-mockup-line" />)}</div>
                <span className="pd-mockup-brand">The Paper Lab</span>
              </div>
            </div>
          </div>
        </section>

        <div className="pd-rule" />

        {/* Stats */}
        <div className="pd-stats-row">
          {STATS.map((s) => (
            <div key={s.label} className="pd-stat">
              <span className="pd-stat-value">{s.value}</span>
              <span className="pd-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="pd-rule" />

        {/* Features */}
        <section>
          <h2 className="pd-section-heading">Key Features & Implementation</h2>
          <div className="pd-feature-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="pd-feature-card">
                <div className="pd-feature-header">
                  <span className="pd-feature-icon">{f.icon}</span>
                  <span className="pd-feature-title">{f.title}</span>
                </div>
                <p className="pd-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="pd-rule" />

        {/* Challenges */}
        <section>
          <h2 className="pd-section-heading">Engineering Challenges & Solutions</h2>
          <div className="pd-challenge-grid">
            {CHALLENGES.map((c) => (
              <div key={c.challenge} className="pd-challenge-card">
                <div className="pd-challenge-label">Challenge</div>
                <div className="pd-challenge-q">{c.challenge}</div>
                <div className="pd-challenge-label" style={{ marginTop: 5 }}>Solution</div>
                <div className="pd-challenge-a">{c.solution}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="pd-rule" />

        {/* Bottom: Tech + Skills + Arch */}
        <section className="pd-bottom-row">
          <div>
            <h2 className="pd-section-heading">Tech Stack</h2>
            <table className="pd-tech-table">
              <tbody>
                {TECH.map(([name, note]) => (
                  <tr key={name}>
                    <td className="pd-tech-name">{name}</td>
                    <td className="pd-tech-note">{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="pd-section-heading">Demonstrates</h2>
            <div className="pd-skills-row">
              {SKILLS.map((s) => <span key={s} className="pd-skill-chip">{s}</span>)}
            </div>
          </div>

          <div>
            <h2 className="pd-section-heading">Architecture</h2>
            <div className="pd-arch-note">
              Single Zustand store holds the full build object. Persist middleware syncs drafts to localStorage.
              PDF export uses html2canvas at 2× + Canvas 2D API for the interior, composed on a custom jsPDF page.
              All transitions use Framer Motion spring physics.
            </div>
          </div>
        </section>

        <div className="pd-rule" />

        {/* Footer */}
        <footer className="pd-footer">
          <div className="pd-footer-left">
            <span className="pd-logo-sm">✦ The Paper Lab</span>
            <span className="pd-footer-note">Portfolio Project · No backend · Fully client-side React</span>
          </div>
          <span className="pd-footer-note">github.com/[your-username]/paper-lab</span>
        </footer>

      </div>
    </div>
  );
}
