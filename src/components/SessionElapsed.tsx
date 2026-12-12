import { Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDuration } from "../utils/format";

export function SessionElapsed({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const interval = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
    };
  }, [startedAt]);
  return <div className="elapsed-time" role="timer" aria-label="Tiempo de sesión completa">
    <Clock3 size={16} aria-hidden="true" />
    <span>Tiempo de sesión completa: {formatDuration(Math.max(0, Math.floor((now - startedAt) / 1000)))}</span>
  </div>;
}
