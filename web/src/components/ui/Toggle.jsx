export default function Toggle({ id, checked, onChange }) {
  return (
    <label className="toggle-sakelar" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={onChange} />
      <span className="toggle-jalur" />
    </label>
  );
}
