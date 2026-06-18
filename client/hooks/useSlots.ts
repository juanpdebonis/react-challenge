import { useCallback, useEffect, useState } from "react";
import { fetchSlots } from "../api/slots.api";
import type { Slot } from "../types";

export function useSlots() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshSlots = useCallback(async () => {
    setLoadError(null);
    try {
      const next = await fetchSlots();
      setSlots(next);
    } catch (error) {
      setLoadError((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSlots();
  }, [refreshSlots]);

  return {
    isLoading,
    loadError,
    refreshSlots,
    setSlots,
    slots,
  };
}
