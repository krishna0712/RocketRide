import { create } from "zustand";
import type { DeskUser, PipelineRun } from "./services";
type Store = {
  user: DeskUser | null;
  selectedClaim: string;
  run: PipelineRun | null;
  setUser: (u: Store["user"]) => void;
  selectClaim: (id: string) => void;
  setRun: (r: PipelineRun | null) => void;
};
export const useDeskStore = create<Store>((set) => ({
  user: null,
  selectedClaim: "CLAIM-2048",
  run: null,
  setUser: (user) => set({ user }),
  selectClaim: (selectedClaim) => set({ selectedClaim }),
  setRun: (run) => set({ run }),
}));
