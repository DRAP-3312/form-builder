import { z } from "zod";
import { TRACKED_PAGES } from "./types";

export const trackedPageSchema = z.enum(TRACKED_PAGES);
