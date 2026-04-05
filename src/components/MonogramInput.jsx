import { useJournalStore } from "../store/journalStore";
import { PRICING } from "../data/options";

export default function MonogramInput() {
  const { build, setMonogram } = useJournalStore();

  return (
    <section className="panel">
      <h3>Gold Foil Monogram <span className="price-tag">+Rs {PRICING.goldFoil.toLocaleString()}</span></h3>
      <p className="hint">Up to 3 initials — appears on the cover in gold foil.</p>
      <div className="monogram-field">
        <input type="text" maxLength={3} placeholder="e.g. J.D."
          value={build.monogram} onChange={(e) => setMonogram(e.target.value)}
          className="monogram-input" />
        <span className="monogram-preview">{build.monogram || "···"}</span>
      </div>
    </section>
  );
}
