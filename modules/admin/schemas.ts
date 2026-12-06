import { z } from "zod";

export const MAX_BAN_REASON_LENGTH = 200;

export const blockUserSchema = z.object({
  reason: z.string().trim().max(MAX_BAN_REASON_LENGTH),
});

export const userIdSchema = z.string().min(1).max(100);
