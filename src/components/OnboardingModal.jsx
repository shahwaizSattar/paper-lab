import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  {
    emoji: "✦",
    title: "Welcome to The Paper Lab",
    body: "Design a premium journal from scratch — cover, spine, paper, and monogram. Every choice is yours.",
    cta: "Let's start",
  },
  {
    emoji: "🎨",
    title: "Pick your cover",
    body: "Choose from 16 curated colors or dial in any hex with the custom color picker. Then set the texture — linen, leather, or vegan.",
    cta: "Got it",
  },
  {
    emoji: "🖼️",
    title: "Make it yours",
    body: "Upload a photo and drag it anywhere on the cover. Add text layers with gold foil, silver, or ink styling. Resize, reposition, done.",
    cta: "Nice",
  },
  {
    emoji: "📖",
    title: "Design the spine & pages",
    body: "Set spine text and watch the thickness change with page count. Choose lined, dotted, blank, or weekly planner paper — with a custom header and footer.",
    cta: "Almost there",
  },
  {
    emoji: "📄",
    title: "Export your design",
    body: "Download a PDF with your cover and interior page side by side, or grab the Blueprint JSON for print-ready specs. Share your design via URL — no account needed.",
    cta: "Start designing →",
  },
];

const STORAGE_KEY = "paper-lab-onboarded";

export default function OnboardingModal() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else dismiss();
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="ob-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
        >
          <motion.div
            className="ob-modal"
            initial={{ scale: 0.88, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Progress dots */}
            <div className="ob-dots">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  className={`ob-dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
                  onClick={() => setStep(i)}
                  aria-label={`Step ${i + 1}`}
                />
              ))}
            </div>

            {/* Step content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                className="ob-content"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="ob-emoji">{current.emoji}</div>
                <h2 className="ob-title">{current.title}</h2>
                <p className="ob-body">{current.body}</p>
              </motion.div>
            </AnimatePresence>

            {/* Actions */}
            <div className="ob-actions">
              <button className="ob-skip" onClick={dismiss}>Skip tour</button>
              <button className="ob-next" onClick={next}>
                {current.cta}
              </button>
            </div>

            {/* Step counter */}
            <div className="ob-counter">{step + 1} / {STEPS.length}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
