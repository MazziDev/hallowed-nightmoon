import { create } from "zustand";

export type HotspotId =
  | "mare-imbrium"
  | "tycho"
  | "oceanus-procellarum"
  | "apollo-11"
  | "south-pole-aitken"
  | "arthur";

export interface ConstellationNode {
  id: string;
  title: string;
  description: string;
}

interface ExperienceState {
  performanceMode: boolean;
  discoveredHotspots: HotspotId[];
  discoveredConstellations: string[];
  exalted: boolean;
  togglePerformanceMode: () => void;
  markHotspotDiscovered: (id: HotspotId) => void;
  toggleConstellation: (id: string) => void;
  resetJourney: () => void;
}

const EXALT_THRESHOLD = 6;

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  performanceMode: false,
  discoveredHotspots: [],
  discoveredConstellations: [],
  exalted: false,
  togglePerformanceMode: () =>
    set((state) => ({ performanceMode: !state.performanceMode })),
  markHotspotDiscovered: (id) => {
    const { discoveredHotspots, exalted } = get();
    if (discoveredHotspots.includes(id)) return;

    const updatedHotspots = [...discoveredHotspots, id];
    const shouldExalt = !exalted && updatedHotspots.length >= EXALT_THRESHOLD;

    set({
      discoveredHotspots: updatedHotspots,
      exalted: shouldExalt ? true : exalted,
    });
  },
  toggleConstellation: (id) => {
    const { discoveredConstellations, exalted } = get();
    const exists = discoveredConstellations.includes(id);
    const updated = exists
      ? discoveredConstellations
      : [...discoveredConstellations, id];

    const shouldExalt = !exalted && updated.length >= EXALT_THRESHOLD;

    set({
      discoveredConstellations: updated,
      exalted: shouldExalt ? true : exalted,
    });
  },
  resetJourney: () =>
    set({
      performanceMode: false,
      discoveredHotspots: [],
      discoveredConstellations: [],
      exalted: false,
    }),
}));
