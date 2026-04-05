import { useJournalStore } from "../store/journalStore";
import { PAPER_TYPES, PRICING } from "../data/options";

export default function PaperSelector() {
  const { build, setPaper } = useJournalStore();

  return (
    <section className="panel">
      <h3>Interior Paper</h3>
      <div className="paper-grid">
        {PAPER_TYPES.map((p) => (
          <button key={p.id} className={`paper-card ${build.paper === p.id ? "active" : ""}`}
            onClick={() => setPaper(p.id)}>
            <span className="paper-icon">{p.icon}</span>
            <span className="paper-label">{p.label}</span>
            {p.premium && <span className="premium-badge">+Rs {PRICING.premiumPaper.toLocaleString()}</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
