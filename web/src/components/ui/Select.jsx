export default function Select({
  id,
  label,
  className = 'select-filter-putih',
  children,
  ...props
}) {
  return (
    <div className="grup-input">
      {label && (
        <label className="label-form" htmlFor={id}>
          {label}
        </label>
      )}
      <select id={id} className={className} {...props}>
        {children}
      </select>
    </div>
  );
}
