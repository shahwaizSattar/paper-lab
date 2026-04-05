import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LandingPage from "./components/LandingPage";
import JournalPreview from "./components/JournalPreview";
import CoverSelector from "./components/CoverSelector";
import CoverCanvas from "./components/CoverCanvas";
import SpineEditor from "./components/SpineEditor";
import PaperSelector from "./components/PaperSelector";
import PageCustomizer from "./components/PageCustomizer";
import MonogramInput from "./components/MonogramInput";
import AddOns from "./components/AddOns";
import PriceBar from "./components/PriceBar";
import OnboardingModal from "./components/OnboardingModal";
import PortfolioDoc from "./components/PortfolioDoc";

// Show portfolio doc if ?portfolio is in the URL
const isPortfolio = new URLSearchParams(window.location.search).has("portfolio");

export default function App() {
  const [inApp, setInApp] = useState(false);

  if (isPortfolio) return <PortfolioDoc />;

  return (
    <AnimatePresence mode="wait">
      {!inApp ? (
        <motion.div key="landing"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35 }}>
          <LandingPage onEnter={() => setInApp(true)} />
        </motion.div>
      ) : (
        <motion.div key="app" className="app"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}>
          <OnboardingModal />
          <header className="app-header">
            <button className="lp-back-btn" onClick={() => setInApp(false)}>← Back</button>
            <span className="logo">✦ The Paper Lab</span>
            <span className="tagline">Design your perfect journal</span>
          </header>

          <main className="app-body">
            <aside className="controls-panel">
              <CoverSelector />
              <CoverCanvas />
              <MonogramInput />
              <AddOns />
            </aside>

            <section className="preview-panel">
              <JournalPreview />
            </section>

            <aside className="summary-panel">
              <PriceBar />
              <SpineEditor />
              <PaperSelector />
              <PageCustomizer />
            </aside>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
