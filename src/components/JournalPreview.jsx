import { useRef, useState, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Rnd } from "react-rnd";
import { useJournalStore } from "../store/journalStore";
import { COVERS, SIZES } from "../data/options";

export const COVER_W = 320;

const TEXTURE_PATTERNS = {
  linen: `repeating-linear-gradient(45deg,rgba(255,255,255,0.04) 0px,rgba(255,255,255,0.04) 1px,transparent 1px,transparent 8px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04) 0px,rgba(255,255,255,0.04) 1px,transparent 1px,transparent 8px)`,
  leather: `repeating-linear-gradient(0deg,rgba(0,0,0,0.09) 0px,rgba(0,0,0,0.09) 1px,transparent 1px,transparent 4px)`,
  vegan: `radial-gradient(circle at 1px 1px,rgba(255,255,255,0.07) 1px,transparent 0)`,
};

const TEXT_COLORS = {
  gold:   { color: "#f0d080", shadow: "0 0 16px rgba(201,168,76,0.7),0 1px 0 #8a6a20" },
  silver: { color: "#d0d8e8", shadow: "0 0 12px rgba(180,190,210,0.6),0 1px 0 #888" },
  ink:    { color: "#1a1410", shadow: "none" },
  white:  { color: "#ffffff", shadow: "0 1px 3px rgba(0,0,0,0.5)" },
};

export function PaperLines({ type, header, footer, headerSide, pageIndex = 0 }) {
  const showHeader = header && (
    headerSide === "both" ||
    (headerSide === "right" && pageIndex % 2 === 0) ||
    (headerSide === "left" && pageIndex % 2 !== 0)
  );
  return (
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
      {showHeader && <text x="50%" y="6%" textAnchor="middle" fill="#9a8a70" fontSize="7" fontFamily="Georgia">{header}</text>}
      {footer    && <text x="50%" y="96%" textAnchor="middle" fill="#9a8a70" fontSize="7" fontFamily="Georgia">{footer}</text>}
      {type === "lined" && Array.from({ length: 14 }).map((_, i) => (
        <line key={i} x1="8%" y1={`${12 + i * 6}%`} x2="92%" y2={`${12 + i * 6}%`} stroke="#c8b89a" strokeWidth="0.5" />
      ))}
      {type === "dotted" && Array.from({ length: 9 }).map((_, row) =>
        Array.from({ length: 7 }).map((_, col) => (
          <circle key={`${row}-${col}`} cx={`${12 + col * 13}%`} cy={`${12 + row * 10}%`} r="1.2" fill="#c8b89a" />
        ))
      )}
      {type === "planner" && ["M","T","W","T","F"].map((d, i) => (
        <g key={i}>
          <rect x={`${8 + i * 17}%`} y="10%" width="15%" height="78%" fill="none" stroke="#c8b89a" strokeWidth="0.5" rx="2" />
          <text x={`${15.5 + i * 17}%`} y="17%" textAnchor="middle" fill="#c8b89a" fontSize="6" fontFamily="serif">{d}</text>
        </g>
      ))}
    </svg>
  );
}

export default function JournalPreview() {
  const { build, setCoverImage, setCoverImageBounds, updateCoverText, removeCoverText } = useJournalStore();
  const [flipping, setFlipping]       = useState(false);
  const [showInside, setShowInside]   = useState(false);
  const [selectedTextId, setSelectedTextId] = useState(null);
  const audioRef    = useRef(null);
  const fileInputRef = useRef(null);
  const clipId = useId().replace(/:/g, "");

  const coverData = COVERS.find((c) => c.id === build.cover) || COVERS[0];
  const coverColor = build.cover === "custom" && build.coverCustomColor
    ? build.coverCustomColor
    : coverData.color;

  const sizeData  = SIZES.find((s) => s.id === build.size) || SIZES[0];
  const [arW, arH] = sizeData.aspect.split("/").map(Number);
  const COVER_H   = Math.round(COVER_W * (arH / arW));
  const spineWidth = Math.round(10 + ((build.pageCount - 100) / 300) * 22);
  const spineColor = build.spineColorMode === "match" ? coverColor : build.spineColor;

  const fit = build.coverImageFit ?? "free";

  const handleFlip = () => {
    if (flipping) return;
    setFlipping(true);
    if (audioRef.current) { audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {}); }
    setTimeout(() => { setShowInside((v) => !v); setFlipping(false); }, 400);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImage(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setCoverImage(URL.createObjectURL(file));
  };

  // "full" fit: image stretches across spine + cover as one unit
  // We render it as an absolutely-positioned element behind the scene
  const fullFitImage = fit === "full" && build.coverImage && !showInside;

  return (
    <div className="preview-wrapper" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
      <audio ref={audioRef} src="/sounds/page-flip.mp3" preload="auto" />

      {/* Capture target for PDF — id used by PriceBar */}
      <div id="journal-capture" className="journal-scene">

        {/* Full-bleed image spanning spine + cover */}
        {fullFitImage && (
          <img
            src={build.coverImage}
            alt="cover bg"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 1,
              pointerEvents: "none",
              borderRadius: "4px 10px 10px 4px",
            }}
            draggable={false}
          />
        )}

        {/* Pen clip */}
        <AnimatePresence>
          {build.addOns.penClip && (
            <motion.div className="pen-clip"
              initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}>
              <div className="pen-body" /><div className="pen-tip" /><div className="pen-clip-band" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spine */}
        <motion.div
          className="journal-spine-block"
          style={{
            width: spineWidth,
            height: COVER_H,
            backgroundColor: fullFitImage ? "transparent" : spineColor,
            zIndex: 2,
          }}
          animate={{ width: spineWidth }}
          transition={{ type: "spring", stiffness: 120 }}
        >
          {build.spineText && <span className="spine-text">{build.spineText}</span>}
        </motion.div>

        {/* Cover */}
        <motion.div
          id="journal-cover-el"
          className="journal-cover"
          style={{
            width: COVER_W,
            height: COVER_H,
            backgroundColor: coverColor,
            backgroundImage: TEXTURE_PATTERNS[build.texture],
            backgroundSize: build.texture === "vegan" ? "8px 8px" : "auto",
            zIndex: 2,
          }}
          animate={{ rotateY: flipping ? -15 : 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => setSelectedTextId(null)}
        >
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <defs>
              <clipPath id={`cover-clip-${clipId}`} clipPathUnits="userSpaceOnUse">
                <rect x="0" y="0" width={COVER_W} height={COVER_H} rx="8" />
              </clipPath>
            </defs>
          </svg>

          <AnimatePresence mode="wait">
            {!showInside ? (
              <motion.div key="cover" className="cover-face"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ clipPath: `url(#cover-clip-${clipId})` }}>

                {/* Elastic band */}
                <AnimatePresence>
                  {build.addOns.elasticBand && (
                    <motion.div className="elastic-band"
                      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0 }}
                      transition={{ type: "spring", stiffness: 300 }} />
                  )}
                </AnimatePresence>

                {/* Cover-only fit: full-bleed inside cover div */}
                {fit === "cover" && build.coverImage && (
                  <div className="cover-img-wrap" style={{ position: "absolute", inset: 0, zIndex: 2 }}>
                    <img
                      src={build.coverImage}
                      alt="cover"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      draggable={false}
                    />
                    <button className="img-delete-btn"
                      onClick={(e) => { e.stopPropagation(); setCoverImage(null); }}
                      title="Remove image">✕</button>
                  </div>
                )}

                {/* Free drag mode */}
                {fit === "free" && build.coverImage && (
                  <Rnd bounds="parent"
                    position={{ x: build.coverImageBounds.x, y: build.coverImageBounds.y }}
                    size={{ width: build.coverImageBounds.width, height: build.coverImageBounds.height }}
                    onDragStop={(_, d) => setCoverImageBounds({ ...build.coverImageBounds, x: d.x, y: d.y })}
                    onResizeStop={(_, __, ref, ___, pos) =>
                      setCoverImageBounds({ x: pos.x, y: pos.y, width: ref.offsetWidth, height: ref.offsetHeight })}
                    style={{ zIndex: 2 }}>
                    <div className="cover-img-wrap" style={{ position: "relative", width: "100%", height: "100%" }}>
                      <img src={build.coverImage} alt="cover"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        draggable={false} />
                      <button className="img-delete-btn"
                        onClick={(e) => { e.stopPropagation(); setCoverImage(null); }}
                        title="Remove image">✕</button>
                    </div>
                  </Rnd>
                )}

                {/* Draggable text layers */}
                {build.coverTexts.map((t) => {
                  const tc = TEXT_COLORS[t.color] || TEXT_COLORS.gold;
                  return (
                    <Rnd key={t.id} bounds="parent"
                      position={{ x: t.x, y: t.y }} size={{ width: t.width, height: t.height }}
                      onDragStop={(_, d) => updateCoverText(t.id, { x: d.x, y: d.y })}
                      onResizeStop={(_, __, ref, ___, pos) =>
                        updateCoverText(t.id, { x: pos.x, y: pos.y, width: ref.offsetWidth, height: ref.offsetHeight })}
                      style={{ zIndex: 3 }}
                      onClick={(e) => { e.stopPropagation(); setSelectedTextId(t.id); }}>
                      <div style={{
                        width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: t.font, fontSize: t.size, color: tc.color, textShadow: tc.shadow,
                        cursor: "move", userSelect: "none", letterSpacing: "0.06em",
                        outline: selectedTextId === t.id ? "1px dashed rgba(201,168,76,0.6)" : "none",
                      }}>{t.text}</div>
                    </Rnd>
                  );
                })}

                {build.monogram && (
                  <motion.span className="monogram"
                    initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring" }} style={{ zIndex: 4, position: "relative" }}>
                    {build.monogram}
                  </motion.span>
                )}
                <span className="brand-label">The Paper Lab</span>
              </motion.div>
            ) : (
              <motion.div key="inside" className="inside-face"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <PaperLines type={build.paper} header={build.pageHeader}
                  footer={build.pageFooter} headerSide={build.headerSide} pageIndex={0} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Floating format bar */}
      <AnimatePresence>
        {selectedTextId && (() => {
          const t = build.coverTexts.find((x) => x.id === selectedTextId);
          if (!t) return null;
          return (
            <motion.div className="format-bar"
              initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}>
              <input className="format-text-input" value={t.text}
                onChange={(e) => updateCoverText(t.id, { text: e.target.value })} />
              <select className="format-select" value={t.font}
                onChange={(e) => updateCoverText(t.id, { font: e.target.value })}>
                <option value="Georgia">Georgia</option>
                <option value="Playfair Display">Playfair</option>
                <option value="Inter">Inter</option>
                <option value="Courier New">Courier</option>
              </select>
              <input type="number" className="format-size" value={t.size} min={8} max={72}
                onChange={(e) => updateCoverText(t.id, { size: Number(e.target.value) })} />
              <div className="format-colors">
                {Object.keys(TEXT_COLORS).map((c) => (
                  <button key={c} className={`color-dot color-dot--${c} ${t.color === c ? "active" : ""}`}
                    title={c} onClick={() => updateCoverText(t.id, { color: c })} />
                ))}
              </div>
              <button className="format-remove"
                onClick={() => { removeCoverText(t.id); setSelectedTextId(null); }}>✕</button>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      <div className="preview-actions">
        <button className="flip-btn" onClick={handleFlip} disabled={flipping}>
          {showInside ? "← Cover" : "Flip Page →"}
        </button>
        <button className="flip-btn" onClick={() => fileInputRef.current?.click()}>
          ↑ Upload Image
        </button>
        <input ref={fileInputRef} type="file" accept="image/*"
          style={{ display: "none" }} onChange={handleImageUpload} />
      </div>

      <p className="drop-hint">Drop an image onto the cover · Click text to edit</p>
    </div>
  );
}
