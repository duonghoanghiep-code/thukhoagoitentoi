import { Field, Input } from '@/components/ui';

export type ProgramDraft = {
  display_name: string;
  cohort: string;
  major: string;
  program_credits: string;
  target_cgpa: string;
};

/** Parses "3,6" or "3.6". Returns null for empty, NaN for invalid. */
export function parseDecimal(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

export function validateProgram(d: ProgramDraft): string | null {
  if (!d.display_name.trim()) return 'Tên hiển thị không được để trống.';
  const credits = Number(d.program_credits);
  if (!Number.isInteger(credits) || credits < 1 || credits > 400)
    return 'Tổng tín chỉ cần là số nguyên từ 1 đến 400.';
  const t = parseDecimal(d.target_cgpa);
  if (t !== null && (Number.isNaN(t) || t < 0 || t > 4))
    return 'CGPA mục tiêu cần trong khoảng 0 – 4.';
  return null;
}

export function ProgramFields({
  draft,
  onChange,
}: {
  draft: ProgramDraft;
  onChange: (d: ProgramDraft) => void;
}) {
  const set = (k: keyof ProgramDraft) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...draft, [k]: e.target.value });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Tên hiển thị" htmlFor="pf-name">
          <Input id="pf-name" value={draft.display_name} onChange={set('display_name')} />
        </Field>
      </div>
      <Field label="Khoá" htmlFor="pf-cohort" hint="VD: QH2023">
        <Input id="pf-cohort" value={draft.cohort} onChange={set('cohort')} placeholder="QH2023" />
      </Field>
      <Field label="Ngành" htmlFor="pf-major">
        <Input
          id="pf-major"
          value={draft.major}
          onChange={set('major')}
          placeholder="Sư phạm Tiếng Anh"
        />
      </Field>
      <Field label="Tổng tín chỉ chương trình" htmlFor="pf-credits">
        <Input
          id="pf-credits"
          inputMode="numeric"
          value={draft.program_credits}
          onChange={set('program_credits')}
        />
      </Field>
      <Field label="CGPA mục tiêu khi ra trường" htmlFor="pf-target" hint="Thang 4, VD: 3,60">
        <Input
          id="pf-target"
          inputMode="decimal"
          value={draft.target_cgpa}
          onChange={set('target_cgpa')}
          placeholder="3,60"
        />
      </Field>
    </div>
  );
}

export const draftFromProfile = (p: {
  display_name: string;
  cohort: string | null;
  major: string | null;
  program_credits: number;
  target_cgpa: number | null;
}): ProgramDraft => ({
  display_name: p.display_name,
  cohort: p.cohort ?? '',
  major: p.major ?? '',
  program_credits: String(p.program_credits),
  target_cgpa: p.target_cgpa == null ? '' : String(p.target_cgpa).replace('.', ','),
});

export const patchFromDraft = (d: ProgramDraft) => ({
  display_name: d.display_name.trim(),
  cohort: d.cohort.trim() || null,
  major: d.major.trim() || null,
  program_credits: Number(d.program_credits),
  target_cgpa: parseDecimal(d.target_cgpa),
});
