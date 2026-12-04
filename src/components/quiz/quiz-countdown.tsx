"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function QuizCountdown({ opensAt }: { opensAt: string }) {
  const router = useRouter();
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    let overdue = 0;
    const tick = () => {
      const ms = Date.parse(opensAt) - Date.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      // Keep retrying in case this device's clock runs ahead of the server.
      if (ms <= 0 && overdue++ % 3 === 0) router.refresh();
    };
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [opensAt, router]);

  if (remaining === null) return null;

  const days = Math.floor(remaining / 86400);
  const clock = [remaining / 3600, remaining / 60, remaining]
    .map((v, i) => String(Math.floor(v) % (i === 0 ? 24 : 60)).padStart(2, "0"))
    .join(":");

  return (
    <p
      role="timer"
      className="brutal-border bg-gk-mustard px-5 py-3 font-display text-3xl font-bold tabular-nums text-gk-black"
    >
      {days > 0 ? `${days} hari ` : ""}
      {clock}
    </p>
  );
}
