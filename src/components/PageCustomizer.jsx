import { useJournalStore } from "../store/journalStore";

export default function PageCustomizer() {
  const { build, setPageHeader, setPageFooter, setHeaderSide } = useJournalStore();

  return (
    <section className="panel">
      <h3>Page Layout</h3>

      <label>Global Header</label>
      <input
        className="monogram-input"
        style={{ fontSize: 13, letterSpacing: "0.05em" }}
        placeholder="e.g. Property of..."
        value={build.pageHeader}
        onChange={(e) => setPageHeader(e.target.value)}
        maxLength={40}
      />

      <label>Header appears on</label>
      <div className="chip-row">
        {[["both", "All Pages"], ["right", "Right Only"], ["left", "Left Only"]].map(([v, l]) => (
          <button key={v} className={`chip ${build.headerSide === v ? "active" : ""}`}
            onClick={() => setHeaderSide(v)}>
            {l}
          </button>
        ))}
      </div>

      <label>Global Footer</label>
      <input
        className="monogram-input"
        style={{ fontSize: 13, letterSpacing: "0.05em" }}
        placeholder="e.g. Page {n} · My Journal"
        value={build.pageFooter}
        onChange={(e) => setPageFooter(e.target.value)}
        maxLength={40}
      />
    </section>
  );
}
