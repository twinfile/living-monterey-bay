import { csv } from '../../../../server/src/core/adapter.ts';

/** ERDDAP csv: header row, units row, then data. */
export const erddapRows = (text: string) => csv(text).slice(1);

export function lastNum(rows: Record<string, string>[], key: string): { v: number; t: string } | undefined {
  for (let i = rows.length - 1; i >= 0; i--) {
    const raw = rows[i][key], t = rows[i].time;
    if (!t || raw == null || raw === '' || raw === 'NaN') continue;
    const v = +raw; if (Number.isFinite(v)) return { v, t };
  }
}

export const enc = (q: string) => q.replace(/>/g, '%3E').replace(/</g, '%3C').replace(/"/g, '%22');
