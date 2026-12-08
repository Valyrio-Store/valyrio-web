import { getProducts, getProductById } from "../../api/products";
import { useAsync } from "./use-async";

// Cache en memoria para no repetir la carga del catálogo al navegar.
let catalogCache = null;

export const loadCatalog = async () => {
  if (!catalogCache) {
    catalogCache = getProducts().catch((e) => {
      catalogCache = null;
      throw e;
    });
  }
  return catalogCache;
};

export const useProducts = () => useAsync(loadCatalog, []);

export const useProduct = (id) => useAsync(() => getProductById(id), [id]);
