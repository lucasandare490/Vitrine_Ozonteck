export function benefitPrice(original: number, current: number, enabled: boolean, ready: boolean) {
  const base = Math.round(Number(original) * 100), value = Math.round(Number(current) * 100);
  const discounted = enabled && ready && Number.isFinite(base) && Number.isFinite(value) && value > 0 && base > value;
  return { discounted, percent: discounted ? Math.round((base - value) / base * 100) : 0 };
}
