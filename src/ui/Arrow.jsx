export default function Arrow({ diagonal = false }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={diagonal ? "M5 19 19 5M6 5h13v13" : "M3 12h18m-8-8 8 8-8 8"} />
    </svg>
  );
}
