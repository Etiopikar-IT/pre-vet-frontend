import { useCallback, useState } from "react";
import { AxiosError } from "axios";
import { api } from "../api/api";

interface UseCreateState<TResponse> {
  data: TResponse | null;
  loading: boolean;
  error: string | null;
  /** HTTP status of the last response (or error response). null if no request yet. */
  status: number | null;
  create: (url: string, payload: unknown) => Promise<TResponse | null>;
  reset: () => void;
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data && typeof data === "object") {
      return Object.values(data).flat().join(" ");
    }
    return error.message;
  }
  return "Something went wrong.";
};

export function useCreate<TResponse>(): UseCreateState<TResponse> {
  const [data, setData] = useState<TResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);

  const create = async (
    url: string,
    payload: unknown,
  ): Promise<TResponse | null> => {
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      const response = await api.post<TResponse>(url, payload);
      setData(response.data);
      setStatus(response.status);
      return response.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        setStatus(err.response?.status ?? null);
      }
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setStatus(null);
    setLoading(false);
  }, []);

  return { data, loading, error, status, create, reset };
}