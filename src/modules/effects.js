// Live India clock.
import { config } from '../config.js';

export function initClock() {
  const el = document.getElementById('clock');
  if (!el) return () => {};
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: config.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => {
    el.textContent = fmt.format(new Date());
    el.setAttribute('datetime', new Date().toISOString());
  };
  tick();
  const id = setInterval(() => { if (!document.hidden) tick(); }, 1000);
  return () => clearInterval(id);
}
