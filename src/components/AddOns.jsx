import { useJournalStore } from "../store/journalStore";
import { PRICING } from "../data/options";

const ADD_ONS = [
  { key: "penClip",     label: "Clip-on Pen",   priceKey: "penClip",     emoji: "🖊️" },
  { key: "elasticBand", label: "Elastic Band",  priceKey: "elasticBand", emoji: "🔖" },
];

export default function AddOns() {
  const { build, toggleAddOn } = useJournalStore();

  return (
    <section className="panel">
      <h3>Add-ons</h3>
      <div className="addon-list">
        {ADD_ONS.map(({ key, label, priceKey, emoji }) => (
          <label key={key} className={`addon-row ${build.addOns[key] ? "checked" : ""}`}>
            <input type="checkbox" checked={build.addOns[key]} onChange={() => toggleAddOn(key)} />
            <span className="addon-emoji">{emoji}</span>
            <span className="addon-label">{label}</span>
            <span className="addon-price">+Rs {PRICING[priceKey].toLocaleString()}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
