/**
 * Nội dung ôn thi. Mỗi môn có các phần theo đúng cấu trúc đề thi.
 * Hiện các phần đang để trống; nội dung sẽ được bổ sung cho từng môn.
 */
export type Part = {
  slug: string;
  title: string;
};

export type Subject = {
  slug: string;
  code: string;
  /** Tên đầy đủ, để trống nếu chưa chốt. */
  name?: string;
  /** Ngày thi, YYYY-MM-DD (giờ Việt Nam). */
  examDate: string;
  parts: Part[];
};

export const subjects: Subject[] = [
  {
    slug: 'bas',
    code: 'BAS',
    examDate: '2026-12-28',
    parts: [
      { slug: 'part-1', title: 'Part 1' },
      { slug: 'part-2', title: 'Part 2' },
      { slug: 'part-3', title: 'Part 3' },
    ],
  },
  {
    slug: 'elt1',
    code: 'ELT1',
    examDate: '2026-12-29',
    parts: [
      { slug: 'part-1', title: 'Part 1' },
      { slug: 'practice-1', title: 'Practice 1' },
      { slug: 'practice-2', title: 'Practice 2' },
    ],
  },
  {
    slug: 'tthcm',
    code: 'TTHCM',
    examDate: '2026-12-30',
    name: 'Tư tưởng Hồ Chí Minh',
    parts: [{ slug: 'phan-1', title: 'Phần 1' }],
  },
  {
    slug: 'ling2',
    code: 'Ling2',
    examDate: '2027-01-11',
    parts: [{ slug: 'phan-1', title: 'Phần 1' }],
  },
];

export const findSubject = (slug?: string) => subjects.find((s) => s.slug === slug);
export const pad = (n: number) => String(n).padStart(2, '0');

/** Hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
function todayVN(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}

/** Số ngày còn lại đến ngày thi (0 = hôm nay, âm = đã qua). */
export function daysUntil(date: string): number {
  return Math.round((Date.parse(date) - Date.parse(todayVN())) / 86_400_000);
}

export function dLabel(date: string): string {
  const d = daysUntil(date);
  if (d === 0) return 'D-Day';
  return d > 0 ? `D-${d}` : 'Đã thi';
}

/** 28/12/2026 */
export const viDate = (date: string) => date.split('-').reverse().join('/');
