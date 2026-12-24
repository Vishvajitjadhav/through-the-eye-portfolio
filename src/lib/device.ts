/**
 * Phones and tablets: touch-first or narrow screens, or little memory. Mobile browsers kill a tab
 * that uses too much GPU memory (the page opens, then crashes), so these get a lighter scene.
 * Decided once at load; it does not change while the page is open.
 */
export const IS_LOW_POWER: boolean = (() => {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.matchMedia('(max-width: 760px)').matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return coarse || narrow || (memory !== undefined && memory <= 4);
})();
