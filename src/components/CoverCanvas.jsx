import { useJournalStore } from "../store/journalStore";

const FIT_OPTIONS = [
  { id: "free",  label: "Free Drag" },
  { id: "cover", label: "Fit Cover" },
  { id: "full",  label: "Fit Cover + Spine" },
];

export default function CoverCanvas() {
  const { build, addCoverText, setCoverImageFit, setCoverImage } = useJournalStore();

  return (
    <section className="panel">
      <h3>Cover Canvas</h3>
      <p className="hint">Upload an image or add text layers. Drag to reposition, resize handles to scale.</p>

      <button className="btn-secondary" style={{ marginTop: 4 }} onClick={addCoverText}>
        + Add Text Layer
      </button>

      {build.coverTexts.length > 0 && (
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {build.coverTexts.length} text layer{build.coverTexts.length > 1 ? "s" : ""} — click on cover to select
        </div>
      )}

      {build.coverImage && (
        <>
          <label>Image Fit</label>
          <div className="chip-row">
            {FIT_OPTIONS.map((f) => (
              <button
                key={f.id}
                className={`chip ${build.coverImageFit === f.id ? "active" : ""}`}
                onClick={() => setCoverImageFit(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            className="btn-ghost"
            style={{ textAlign: "left", color: "#e05555", padding: "4px 0" }}
            onClick={() => setCoverImage(null)}
          >
            ✕ Remove Image
          </button>
        </>
      )}
    </section>
  );
}
