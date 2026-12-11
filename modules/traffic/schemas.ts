import { z } from "zod";

export const trackPageViewSchema = z.discriminatedUnion("page", [
  z.object({ page: z.literal("HOME") }),
  z.object({ page: z.literal("LOGIN") }),
  z.object({ page: z.literal("REGISTER") }),
  z.object({ page: z.literal("PUBLIC_FORM"), slug: z.string().min(1).max(100) }),
]);

export type TrackPageViewInput = z.infer<typeof trackPageViewSchema>;
