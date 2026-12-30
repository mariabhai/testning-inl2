"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

export default function CheckPayment() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [refreshing, startTransition] = useTransition();

  useEffect(() => {
    const stop = setTimeout(() => setChecking(false), 30_000);
    return () => clearTimeout(stop);
  }, []);

  useEffect(() => {
    if (!checking || refreshing) return;

    const nextCheck = setTimeout(() => {
      startTransition(() => router.refresh());
    }, 2_000);
    return () => clearTimeout(nextCheck);
  }, [checking, refreshing, router]);

  if (!checking) return null;

  return (
    <output className="checkout-checking">
      <span className="checkout-checking-spinner" aria-hidden="true" />
      Kollar betalningen…
    </output>
  );
}
