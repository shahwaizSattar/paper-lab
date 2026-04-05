import { useRef } from "react";
import { motion } from "framer-motion";
import { useJournalStore } from "../store/journalStore";
import { COVERS, SIZES, TEXTURES } from "../data/options";

export default function CoverSelector() {
  const { build, setCover, setCoverCustomColor, setSize, setTexture } = useJournalStore();
  const pickerRef = useRef(null);

  // Resolve the active display color
  const activeCoverColor =
    build.cover === "custom" && build.coverCustomColor
      ? build.coverCustomColor
      : COVERS.find((c) => c.id === build.cover)?.color ?? "#1a2744";

  return (
    <section className="panel">
      <h3>Cover</h3>

      <label>Color</label>
      <div className="swatch-row">
        {COVERS.map((c) => (
          <motion.button
            key={c.id}
            className={`swatch ${build.cover === c.id ? "active" : ""}`}
            style={{ backgroundColor: c.color }}
            title={c.label}
            onClick={() => setCover(c.id)}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.95 }}
          />
        ))}

        {/* Custom color picker swatch */}
        <motion.button
          className={`swatch swatch-picker ${build.cover === "custom" ? "active" : ""}`}
          title="Custom color"
          onClick={() => pickerRef.current?.click()}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.95 }}
          style={{
            background: build.cover === "custom" && build.coverCustomColor
              ? build.coverCustomColor
              : "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
          }}
        />
        <input
          ref={pickerRef}
          type="color"
          value={build.coverCustomColor ?? activeCoverColor}
          onChange={(e) => setCoverCustomColor(e.target.value)}
          style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 0, height: 0 }}
        />
      </div>

      {/* Show active color hex */}
      <div className="color-readout">
        <span className="color-readout-dot" style={{ backgroundColor: activeCoverColor }} />
        <span className="color-readout-hex">{activeCoverColor.toUpperCase()}</span>
        {build.cover !== "custom" && (
          <span className="color-readout-name">
            {COVERS.find((c) => c.id === build.cover)?.label}
          </span>
        )}
      </div>

      <label>Size</label>
      <div className="chip-row">
        {SIZES.map((s) => (
          <button
            key={s.id}
            className={`chip ${build.size === s.id ? "active" : ""}`}
            onClick={() => setSize(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <label>Texture</label>
      <div className="chip-row">
        {TEXTURES.map((t) => (
          <button
            key={t.id}
            className={`chip ${build.texture === t.id ? "active" : ""}`}
            onClick={() => setTexture(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </section>
  );
}
