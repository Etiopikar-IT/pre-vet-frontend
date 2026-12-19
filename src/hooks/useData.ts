import { useCallback, useEffect, useState } from "react";

import { AxiosError } from "axios";

import { api } from "../api/api";

interface UseDataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Turn any Axios/network error into a readable string.
 * Handles:
 *  - plain strings (Django HTML or raw text)
 *  - { detail: "..." }  (DRF generic)
 *  - { field: ["msg", ...], ... } (DRF field errors)
 *  - { non_field_errors: ["..."] }
 *  - arrays of strings
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;

    if (typeof data === "string") {
      // Some 4xx/5xx responses return HTML — strip tags
      return data.replace(/<[^>]+>/g, " ").trim() || error.message;
    }

    if (Array.isArray(data)) {
      return data.map(String).join(", ");
    }

    if (data && typeof data === "object") {
      // DRF: { detail: "…" } or { field: ["…"], field2: ["…"] }
      const entries = Object.entries(data as Record<string, unknown>);
      if (entries.length === 0) return error.message;

      const parts = entries.map(([key, value]) => {
        const val = Array.isArray(value)
          ? value.map(String).join(", ")
          : String(value);
        // Hide the "non_field_errors" key for cleaner messages
        return key === "non_field_errors" ? val : `${key}: ${val}`;
      });
      return parts.join(" | ");
    }

    return error.message;
  }

  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export function useData<T>(url: string): UseDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(url));
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    // ← Guard: do nothing when no URL is provided.
    // Prevents "GET /api" 404 when callers pass "" conditionally.
    if (!url) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.get<T>(url);
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}


// import {
//   useCallback,
//   useEffect,
//   useState,
// } from "react";

// import { AxiosError } from "axios";

// import { api } from "../api/api";

// interface UseDataState<T> {
//   data: T | null;
//   loading: boolean;
//   error: string | null;
//   refetch: () => Promise<void>;
// }

// const getErrorMessage = (error: unknown): string => {
//   if (error instanceof AxiosError) {
//     const data = error.response?.data;

//     if (typeof data === "string") {
//       return data;
//     }

//     if (data?.detail) {
//       return data.detail;
//     }

//     if (data && typeof data === "object") {
//       return Object.values(data)
//         .flat()
//         .join(" ");
//     }

//     return error.message;
//   }

//   if (error instanceof Error) {
//     return error.message;
//   }

//   return "Something went wrong.";
// };

// export function useData<T>(
//   url: string,
// ): UseDataState<T> {
//   const [data, setData] = useState<T | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(
//     null,
//   );

//   const fetchData = useCallback(async () => {
//     setLoading(true);
//     setError(null);

//     try {
//       const response = await api.get<T>(url);

//       setData(response.data);
//     } catch (error) {
//       setError(getErrorMessage(error));
//     } finally {
//       setLoading(false);
//     }
//   }, [url]);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   return {
//     data,
//     loading,
//     error,
//     refetch: fetchData,
//   };
// }