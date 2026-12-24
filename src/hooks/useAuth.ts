// hooks/useAuthChecks.ts
import { useAuth } from "../context/AuthContext";

export function useIsStaff(): boolean {
  const { user } = useAuth();
  return Boolean(
    user && ((user as any).is_staff || (user as any).is_superuser),
  );
}