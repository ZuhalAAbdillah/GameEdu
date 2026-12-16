export default function Input({
  id,
  label,
  className = 'input-putih',
  ...props
}) {
  return (
    <div className="grup-input">
      {label && (
        <label className="label-form" htmlFor={id}>
          {label}
        </label>
      )}
      <input id={id} className={className} {...props} />
    </div>
  );
}
