export default function Button({
  varian = 'utama',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const petaVarian = {
    utama: 'btn-utama',
    edit: 'btn-edit',
    hapus: 'btn-hapus-soal',
    pakai: 'btn-pakai',
    link: 'btn-link-tambah',
    lihat: 'btn-lihat',
  };
  const kelas = `${petaVarian[varian] ?? 'btn-utama'} ${className}`.trim();
  return (
    <button type={type} className={kelas} {...props}>
      {children}
    </button>
  );
}
