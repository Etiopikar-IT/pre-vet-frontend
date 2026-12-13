// hooks/useTaxonomy.ts
import { useMemo } from "react";

import { endpoints } from "../api/endpoints";
import { useData } from "./useData";

interface ApiSector {
  id: string;
  name: string;
  slug: string;
  roles: string[];
}

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  sectors: { id: string; name: string; slug: string }[];
}

export interface CategoryOption {
  name: string;
  sectors: string[];
}

export interface SectorOption {
  name: string;
  roles: string[];
}

interface UseTaxonomyState {
  categories: CategoryOption[];
  sectors: SectorOption[];
  loading: boolean;
  error: string | null;
}

export function useTaxonomy(): UseTaxonomyState {
  const {
    data: apiSectors,
    loading: sectorsLoading,
    error: sectorsError,
  } = useData<ApiSector[]>(endpoints.taxonomy.sectors);

  const {
    data: apiCategories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useData<ApiCategory[]>(endpoints.taxonomy.categories);

  const loading = sectorsLoading || categoriesLoading;
  const error = sectorsError || categoriesError;

  const sectors: SectorOption[] = useMemo(() => {
    // API is the source of truth. Empty array = show nothing.
    return (apiSectors ?? []).map((s) => ({
      name: s.name,
      roles: s.roles ?? [],
    }));
  }, [apiSectors]);

  const categories: CategoryOption[] = useMemo(() => {
    return (apiCategories ?? []).map((c) => ({
      name: c.name,
      sectors: (c.sectors ?? []).map((s) => s.name),
    }));
  }, [apiCategories]);

  return { categories, sectors, loading, error };
}




// // hooks/useTaxonomy.ts
// import { useMemo } from "react";

// import { CONFIG } from "../components/public/config";
// import { endpoints } from "../api/endpoints";
// import { useData } from "./useData";

// /* ---------- API shapes (match taxonomy serializers) ---------- */
// interface ApiSector {
//   id: string;
//   name: string;
//   slug: string;
//   roles: string[];
// }

// interface ApiCategory {
//   id: string;
//   name: string;
//   slug: string;
//   sectors: { id: string; name: string; slug: string }[];
// }

// /* ---------- Normalized shape used by the UI ---------- */
// export interface CategoryOption {
//   name: string;
//   sectors: string[];
// }

// export interface SectorOption {
//   name: string;
//   roles: string[];
// }

// interface UseTaxonomyState {
//   categories: CategoryOption[];
//   sectors: SectorOption[];
//   loading: boolean;
//   error: string | null;
// }

// /**
//  * Loads categories + sectors from the API.
//  * Falls back to CONFIG (hard-coded) when the request fails or returns empty,
//  * so the apply form always works.
//  */
// export function useTaxonomy(): UseTaxonomyState {
//   const {
//     data: apiSectors,
//     loading: sectorsLoading,
//     error: sectorsError,
//   } = useData<ApiSector[]>(endpoints.taxonomy.sectors);

//   const {
//     data: apiCategories,
//     loading: categoriesLoading,
//     error: categoriesError,
//   } = useData<ApiCategory[]>(endpoints.taxonomy.categories);

//   const loading = sectorsLoading || categoriesLoading;
//   const error = sectorsError || categoriesError;

//   const sectors: SectorOption[] = useMemo(() => {
//     if (apiSectors && apiSectors.length > 0) {
//       return apiSectors.map((s) => ({
//         name: s.name,
//         roles: s.roles ?? [],
//       }));
//     }
//     return CONFIG.sectors.map((s) => ({
//       name: s.name,
//       roles: [...s.roles],
//     }));
//   }, [apiSectors]);

//   const categories: CategoryOption[] = useMemo(() => {
//     if (apiCategories && apiCategories.length > 0) {
//       return apiCategories.map((c) => ({
//         name: c.name,
//         sectors: (c.sectors ?? []).map((s) => s.name),
//       }));
//     }
//     return CONFIG.categories.map((c) => ({
//       name: c.name,
//       sectors: [...c.sectors],
//     }));
//   }, [apiCategories]);

//   return { categories, sectors, loading, error };
// }