"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

/** Opens a random well-rated anime. */
export function useSurprise() {
  const router = useRouter();
  const [isPicking, setIsPicking] = useState(false);

  const surprise = async () => {
    if (isPicking) return;
    setIsPicking(true);
    try {
      const { id } = await apiFetch("/random");
      router.push(`/detail/${id}`);
    } catch (error) {
      console.error("Could not pick a random anime:", error);
    } finally {
      setIsPicking(false);
    }
  };

  return { surprise, isPicking };
}
