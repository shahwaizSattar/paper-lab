import { create } from "zustand";
import { persist } from "zustand/middleware";

const DEFAULT_BUILD = {
  cover: "midnight-blue",
  coverCustomColor: null, // hex string when user picks a custom color, null = use preset
  size: "a5",
  paper: "dotted",
  texture: "linen",
  monogram: "",
  pageCount: 200,
  spineText: "",
  spineColorMode: "match", // "match" | "custom"
  spineColor: "#2d4a3e",
  addOns: { penClip: false, elasticBand: false },
  coverImage: null,
  coverImageBounds: { x: 20, y: 20, width: 120, height: 80 },
  coverImageFit: "free", // "free" | "cover" | "full" (cover+spine)
  coverTexts: [], // [{ id, text, x, y, width, height, font, size, color }]
  pageHeader: "",
  pageFooter: "",
  headerSide: "both", // "both" | "right" | "left"
};

function encodeDesign(build) {
  const safe = { ...build, coverImage: null };
  return btoa(encodeURIComponent(JSON.stringify(safe)));
}

function decodeDesign(str) {
  try {
    return JSON.parse(decodeURIComponent(atob(str)));
  } catch {
    return null;
  }
}

function getInitialState() {
  const params = new URLSearchParams(window.location.search);
  const data = params.get("data");
  if (data) {
    const decoded = decodeDesign(data);
    if (decoded) return decoded;
  }
  return DEFAULT_BUILD;
}

export const useJournalStore = create(
  persist(
    (set, get) => ({
      build: getInitialState(),
      drafts: [],

      setCover: (cover) => set((s) => ({ build: { ...s.build, cover, coverCustomColor: null } })),
      setCoverCustomColor: (hex) => set((s) => ({ build: { ...s.build, coverCustomColor: hex, cover: "custom" } })),
      setSize: (size) => set((s) => ({ build: { ...s.build, size } })),
      setPaper: (paper) => set((s) => ({ build: { ...s.build, paper } })),
      setTexture: (texture) => set((s) => ({ build: { ...s.build, texture } })),
      setMonogram: (monogram) =>
        set((s) => ({ build: { ...s.build, monogram: monogram.slice(0, 3).toUpperCase() } })),
      setPageCount: (pageCount) => set((s) => ({ build: { ...s.build, pageCount } })),
      setSpineText: (spineText) => set((s) => ({ build: { ...s.build, spineText } })),
      setSpineColorMode: (mode) => set((s) => ({ build: { ...s.build, spineColorMode: mode } })),
      setSpineColor: (spineColor) => set((s) => ({ build: { ...s.build, spineColor } })),
      toggleAddOn: (key) =>
        set((s) => ({
          build: { ...s.build, addOns: { ...s.build.addOns, [key]: !s.build.addOns[key] } },
        })),

      setCoverImage: (coverImage) => set((s) => ({ build: { ...s.build, coverImage } })),
      setCoverImageBounds: (coverImageBounds) =>
        set((s) => ({ build: { ...s.build, coverImageBounds } })),
      setCoverImageFit: (coverImageFit) => set((s) => ({ build: { ...s.build, coverImageFit } })),

      addCoverText: () =>
        set((s) => ({
          build: {
            ...s.build,
            coverTexts: [
              ...s.build.coverTexts,
              { id: Date.now(), text: "Your Title", x: 40, y: 60, width: 160, height: 44, font: "Georgia", size: 18, color: "gold" },
            ],
          },
        })),
      updateCoverText: (id, updates) =>
        set((s) => ({
          build: {
            ...s.build,
            coverTexts: s.build.coverTexts.map((t) => (t.id === id ? { ...t, ...updates } : t)),
          },
        })),
      removeCoverText: (id) =>
        set((s) => ({
          build: { ...s.build, coverTexts: s.build.coverTexts.filter((t) => t.id !== id) },
        })),

      setPageHeader: (pageHeader) => set((s) => ({ build: { ...s.build, pageHeader } })),
      setPageFooter: (pageFooter) => set((s) => ({ build: { ...s.build, pageFooter } })),
      setHeaderSide: (headerSide) => set((s) => ({ build: { ...s.build, headerSide } })),

      saveDraft: () => {
        const { build, drafts } = get();
        set({ drafts: [{ ...build, coverImage: null, savedAt: Date.now() }, ...drafts].slice(0, 5) });
      },
      loadDraft: (draft) => set({ build: draft }),

      getShareUrl: () => {
        const { build } = get();
        return `${window.location.origin}${window.location.pathname}?data=${encodeDesign(build)}`;
      },

      reset: () => set({ build: DEFAULT_BUILD }),
    }),
    {
      name: "paper-lab-storage",
      partialize: (state) => ({ drafts: state.drafts }),
    }
  )
);
