const digits = '٠١٢٣٤٥٦٧٨٩';
export const ar = (n: number | string): string => String(n).replace(/\d/g, (d) => digits[Number(d)]);

export const clock = (ms: number): string => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return ar(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
};
