export default function Card({ className = '', children, ...props }) {
  return (
    <section className={`kartu-konten ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}
