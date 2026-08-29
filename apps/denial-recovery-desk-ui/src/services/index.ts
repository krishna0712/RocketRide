import { demoService } from "./demo";
import { liveService } from "./live";
export * from "./types";
export const isDemo = import.meta.env.VITE_DEMO_MODE !== "false";
export const service = isDemo ? demoService : liveService;
