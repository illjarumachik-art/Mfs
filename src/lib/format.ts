export function formatMoney(value: number) {
  return `${value.toFixed(2)} BYN`;
}

export function formatDateTime(iso: string) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function digitsPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function maskSecret(value: string) {
  if (!value) return "";
  const tail = value.slice(-4);
  return `скрыт, last4 ${tail}`;
}
