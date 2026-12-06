import "server-only";
import type { UserDTO } from "./types";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
};

export function toUserDTO(user: UserRecord): UserDTO {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: user.role === "admin",
  };
}
