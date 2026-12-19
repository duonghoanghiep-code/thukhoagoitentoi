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
  parts: Part[];
};

export const subjects: Subject[] = [
  { slug: 'bas', code: 'BAS', parts: [{ slug: 'phan-1', title: 'Phần 1' }] },
  { slug: 'elt1', code: 'ELT1', parts: [{ slug: 'phan-1', title: 'Phần 1' }] },
  {
    slug: 'tthcm',
    code: 'TTHCM',
    name: 'Tư tưởng Hồ Chí Minh',
    parts: [{ slug: 'phan-1', title: 'Phần 1' }],
  },
  { slug: 'ling2', code: 'Ling2', parts: [{ slug: 'phan-1', title: 'Phần 1' }] },
];

export const findSubject = (slug?: string) => subjects.find((s) => s.slug === slug);
export const pad = (n: number) => String(n).padStart(2, '0');
