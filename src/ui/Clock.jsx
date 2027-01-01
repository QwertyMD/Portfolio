import { useEffect, useState } from "react";

const nepal = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit", second: "2-digit",
});
const now = () => nepal.format(Date.now());

export default function Clock() {
  const [time, setTime] = useState(now);
  useEffect(() => {
    const timer = setInterval(() => setTime(now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="clock">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
        <circle cx="16" cy="16" r="14" />
        <ellipse cx="16" cy="16" rx="6.5" ry="14" />
        <path d="M2 16h28M4 9q12 4 24 0M4 23q12-4 24 0" />
      </svg>
      <time>{time}</time> NPT
    </div>
  );
}
