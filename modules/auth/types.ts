import type { z } from "zod";
import type { loginSchema, registerSchema } from "./schemas";

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export type UserDTO = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
};

export type AuthActionResult = {
  message?: string;
};
