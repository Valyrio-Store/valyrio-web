import { getAllProuducs, getProuductById } from "../../Api/user/productsApi";
import { useAsync } from "./useAsync";

// Cache en memoria para no repetir la carga del catálogo al navegar.
let catalogCache = null;

export const loadCatalog = async () => {
  if (!catalogCache) {
    catalogCache = getAllProuducs().catch((e) => {
      catalogCache = null;
      throw e;
    });
  }
  return catalogCache;
};

export const useProducts = () => useAsync(loadCatalog, []);

export const useProduct = (id) => useAsync(() => getProuductById(id), [id]);
