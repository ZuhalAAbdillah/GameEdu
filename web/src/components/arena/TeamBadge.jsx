export default function TeamBadge({ tim }) {
  return (
    <span
      className="sawah-klasemen-badge"
      style={{ background: tim.bg, color: tim.fg }}
    >
      {tim.id}
    </span>
  );
}
