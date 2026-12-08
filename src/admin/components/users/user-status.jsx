import { Status } from "../ui";
import { isActive } from "./user-utils";

/** Estado de la cuenta (Activo en verde). */
export default function UserStatus({ user }) {
  return <Status tone={isActive(user) ? "ok" : ""}>{user.estado}</Status>;
}
