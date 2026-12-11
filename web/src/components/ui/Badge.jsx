export default function Badge({ varian = 'netral', children }) {
  const peta = {
    netral: 'tag-netral',
    biru: 'pill-sesi pill-sesi-siap',
    mint: 'pill-sesi pill-sesi-aktif',
    oranye: 'pill-review pill-belum',
    selesai: 'pill-sesi pill-sesi-selesai',
  };
  return <span className={peta[varian] ?? 'tag-netral'}>{children}</span>;
}
