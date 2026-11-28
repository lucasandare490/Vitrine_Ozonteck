/** A browser description, not proof of a trusted device or an inventory of other sessions. */
export function accountDeviceLabel(ua: string) {
  const platform = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|Macintosh.*Mobile/i.test(ua) ? 'iPhone/iPad' : /Windows/i.test(ua) ? 'Windows' : /Macintosh/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'este dispositivo';
  const browser = /OPR\/|OPiOS\//.test(ua) ? 'Opera' : /Edg(?:A|iOS)?\//.test(ua) ? 'Microsoft Edge' : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox' : /Chrome\/|CriOS\//.test(ua) ? 'Chrome ou navegador compatível' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
  return `${browser} • ${platform}`;
}
