import { requireUser } from "../session";
import { GreetingText } from "./greeting-text";

export async function UserGreeting() {
  const user = await requireUser();
  const firstName = user.name.trim().split(/\s+/)[0] ?? user.name;

  return <GreetingText name={firstName} />;
}
