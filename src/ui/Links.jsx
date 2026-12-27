// Where a project can be opened or read.
export default function Links({ project: p }) {
  if (!p.live && !p.code) return <p className="links links-none">Private for now</p>;
  return (
    <p className="links">
      {p.live && (
        <a className="button" href={p.live} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`}>
          Open
        </a>
      )}
      {p.code && (
        <a className={p.live ? "button button-quiet" : "button"} href={p.code} target="_blank" rel="noreferrer" aria-label={`${p.name} code on GitHub`}>
          Code
        </a>
      )}
    </p>
  );
}
