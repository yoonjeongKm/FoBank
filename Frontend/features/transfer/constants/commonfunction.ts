export const formatKRW = (raw?: string) => {
  if (!raw) return '0';
  const onlyDigits = String(raw).replace(/\D/g, '');
  const normalized = onlyDigits.replace(/^0+/, '') || '0';
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

 export const formatAcctNo = (raw?: string) => {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 15) return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
};


 export const formatAccount = (raw: string) =>
  raw.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");


 export function formatDT(v?: string | number) {
  if (v == null) return '-';
  const d =
    typeof v === 'number'
      ? new Date(v)
      : new Date(String(v).includes('T') ? String(v) : String(v).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(v);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd} ${hh}:${mi}:${ss}`; // 24시간제, AM/PM 없음
}
