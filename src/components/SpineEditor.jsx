import { useJournalStore } from "../store/journalStore";
import { COVERS } from "../data/options";

const PAGE_COUNTS = [100, 160, 200, 240, 320, 400];

export default function SpineEditor() {
  const { build, setSpineText, setSpineColorMode, setSpineColor, setPageCount } = useJournalStore();
  const coverData = COVERS.find((c) => c.id === build.cover) || COVERS[0];

  return (
    <section className="panel">
      <h3>Spine</h3>

      <label>Spine Text</label>
      <input
        className="monogram-input"
        style={{ fontSize: 13, letterSpacing: "0.1em" }}
        placeholder="e.g. My Journal 2025"
        value={build.spineText}
        onChange={(e) => setSpineText(e.target.value)}
        maxLength={30}
      />

      <label>Page Count (affects thickness)</label>
      <div className="chip-row">
        {PAGE_COUNTS.map((n) => (
          <button key={n} className={`chip ${build.pageCount === n ? "active" : ""}`}
            onClick={() => setPageCount(n)}>
            {n}pp
          </button>
        ))}
      </div>

      <label>Binding Color</label>
      <div className="chip-row">
        <button className={`chip ${build.spineColorMode === "match" ? "active" : ""}`}
          onClick={() => setSpineColorMode("match")}>
          Match Cover
        </button>
        <button className={`chip ${build.spineColorMode === "custom" ? "active" : ""}`}
          onClick={() => setSpineColorMode("custom")}>
          Custom
        </button>
      </div>

      {build.spineColorMode === "custom" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input type="color" value={build.spineColor}
            onChange={(e) => setSpineColor(e.target.value)}
            style={{ width: 36, height: 36, border: "none", background: "none", cursor: "pointer", borderRadius: 4 }} />
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{build.spineColor}</span>
        </div>
      )}
    </section>
  );
}
