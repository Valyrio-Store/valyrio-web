import { Navigate, useLocation, useParams } from "react-router-dom";
import { translateLegacyHash, translateLegacySearch } from "./legacy-routes";

/** Redirige una URL antigua a la actual, conservando y traduciendo la búsqueda y el ancla. */
export default function LegacyRedirect({ to }) {
  const params = useParams();
  const { search, hash } = useLocation();
  const pathname = typeof to === "function" ? to(params) : to;
  return <Navigate to={{ pathname, search: translateLegacySearch(search), hash: translateLegacyHash(hash) }} replace />;
}
