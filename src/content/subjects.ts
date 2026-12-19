/**
 * Subjects shown to every account. Content (sections, items) will live in
 * /content/subjects/<slug>/ from Phase 4; for now each subject has one empty
 * placeholder section.
 */
export type Subject = {
  slug: string;
  code: string;
  name: string;
  description: string;
  /** Hue within the warm family so every subject still feels "amber". */
  tone: { from: string; to: string; ink: string };
  emoji: string;
  examDate?: string;
  sections: { slug: string; name: string; empty: boolean }[];
};

const placeholder = [{ slug: 'phan-1', name: 'Phần 1 (chưa có nội dung)', empty: true }];

export const subjects: Subject[] = [
  {
    slug: 'bas',
    code: 'BAS',
    name: 'BAS',
    description: 'Ôn tập theo cấu trúc đề thi của môn.',
    tone: { from: '#FCD34D', to: '#F59E0B', ink: '#7C3E0B' },
    emoji: '🏛️',
    sections: placeholder,
  },
  {
    slug: 'elt1',
    code: 'ELT1',
    name: 'ELT1',
    description: 'Ôn tập theo cấu trúc đề thi của môn.',
    tone: { from: '#FDBA74', to: '#EA7A1A', ink: '#7A330C' },
    emoji: '🍎',
    sections: placeholder,
  },
  {
    slug: 'tthcm',
    code: 'TTHCM',
    name: 'Tư tưởng Hồ Chí Minh',
    description: 'Ôn tập theo cấu trúc đề thi của môn.',
    tone: { from: '#F8B4A0', to: '#D9683F', ink: '#6E2A14' },
    emoji: '📜',
    sections: placeholder,
  },
  {
    slug: 'ling2',
    code: 'Ling2',
    name: 'Ling2',
    description: 'Ôn tập theo cấu trúc đề thi của môn.',
    tone: { from: '#E9D59A', to: '#B8923A', ink: '#5A4512' },
    emoji: '🔤',
    sections: placeholder,
  },
];

export const subjectBySlug = (slug: string) => subjects.find((s) => s.slug === slug);
