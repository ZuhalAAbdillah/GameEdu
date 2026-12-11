export default function BloomBadge({ bloom }) {
  let kelas = 'badge-bloom badge-biru';
  if (bloom === 'C1' || bloom === 'C2') kelas = 'badge-bloom badge-oranye';
  else if (bloom === 'C3') kelas = 'badge-bloom badge-mint';

  return <div className={kelas}>{bloom}</div>;
}
