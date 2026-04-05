import { motion } from "framer-motion";

const FEATURES = [
  {
    icon: "🎨",
    title: "Live Cover Builder",
    desc: "16 curated colors, custom hex picker, 3 textures. See every change instantly on a 3D-styled preview.",
  },
  {
    icon: "🖼️",
    title: "Drag & Drop Canvas",
    desc: "Upload your own image, drag it anywhere, resize it freely. Add gold foil, silver, or ink text layers on top.",
  },
  {
    icon: "📖",
    title: "Spine & Page Design",
    desc: "Set spine text, watch thickness scale with page count. Choose lined, dotted, blank, or weekly planner paper.",
  },
  {
    icon: "📄",
    title: "Export Ready",
    desc: "Download a PDF with cover + interior page. Export a Blueprint JSON. Share your design via a single URL.",
  },
];

const TECH = ["React", "Vite", "Zustand", "Framer Motion", "react-rnd", "html2canvas", "jsPDF", "Canvas API"];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" } }),
};

export default function LandingPage({ onEnter }) {
  return (
    <div className="lp-root">
      {/* ── Hero ── */}
      <section className="lp-hero">
        <motion.div className="lp-hero-inner"
          initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>

          <motion.div className="lp-badge" variants={fadeUp}>Portfolio Project · No Backend</motion.div>

          <motion.h1 className="lp-headline" variants={fadeUp}>
            Design your perfect<br />
            <span className="lp-headline-gold">journal.</span>
          </motion.h1>

          <motion.p className="lp-sub" variants={fadeUp}>
            The Paper Lab is a premium stationery customizer built entirely in React.
            Pick colors, upload artwork, set your spine, and export a print-ready PDF —
            all without a single API call.
          </motion.p>

          <motion.div className="lp-hero-actions" variants={fadeUp}>
            <button className="lp-btn-primary" onClick={onEnter}>
              Open the Builder →
            </button>
            <a
              className="lp-btn-ghost"
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Source
            </a>
          </motion.div>

          {/* Floating journal mockup */}
          <motion.div
            className="lp-mockup"
            variants={fadeUp}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="lp-mockup-spine" />
            <div className="lp-mockup-cover">
              <span className="lp-mockup-monogram">PL</span>
              <span className="lp-mockup-brand">The Paper Lab</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section className="lp-features">
        <motion.h2 className="lp-section-title"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}>
          What's inside
        </motion.h2>

        <div className="lp-feature-grid">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} className="lp-feature-card"
              custom={i} variants={fadeUp}
              initial="hidden" whileInView="show"
              viewport={{ once: true }}>
              <span className="lp-feature-icon">{f.icon}</span>
              <h3 className="lp-feature-title">{f.title}</h3>
              <p className="lp-feature-desc">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="lp-tech">
        <motion.h2 className="lp-section-title"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}>
          Built with
        </motion.h2>
        <motion.div className="lp-tech-row"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}>
          {TECH.map((t) => (
            <span key={t} className="lp-tech-chip">{t}</span>
          ))}
        </motion.div>
      </section>

      {/* ── CTA strip ── */}
      <section className="lp-cta-strip">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}>
          <h2 className="lp-cta-title">Ready to design?</h2>
          <p className="lp-cta-sub">No sign-up. No backend. Just open it and start building.</p>
          <button className="lp-btn-primary lp-btn-large" onClick={onEnter}>
            Launch The Paper Lab →
          </button>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <span className="lp-footer-logo">✦ The Paper Lab</span>
        <span className="lp-footer-note">A portfolio project · Built in React · No backend required</span>
      </footer>
    </div>
  );
}
