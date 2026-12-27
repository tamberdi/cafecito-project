import { useState, useEffect } from "react";

// The current time, checked every 15 seconds so the clocks stay right
export function useNow() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15 * 1000);
    return () => clearInterval(timer);
  }, []);

  return now;
}
