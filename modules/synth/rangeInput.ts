export type RangeInputRule = {
  min: number;
  max: number;
  step: number;
};

function decimals(step: number): number {
  const [, fraction = ''] = String(step).split('.');
  return fraction.length;
}

// 入力欄の文字列を数値にする。空欄や数字でない入力は null を返す
export function parseRangeInput(text: string, { min, max, step }: RangeInputRule): number | null {
  // 全角の数字やマイナスも受け付ける
  const normalized = text.normalize('NFKC').trim().replace(/[−ー]/g, '-');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;

  const value = Number(normalized);
  if (value <= min) return min;
  if (value >= max) return max;

  const rounded = Number((Math.round(value / step) * step).toFixed(decimals(step)));
  // -0 を 0 にそろえる
  return Math.min(Math.max(rounded, min), max) + 0;
}
