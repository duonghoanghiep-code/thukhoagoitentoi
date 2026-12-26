import { chapters, questions, sections, type Question } from './bank';
import { drawPaper } from './build';
import { makeCourse, type Course } from './course';
import { unseal } from './sealed';
import { quotesOf } from './weapon';

export let bas: Course;

/** Chờ mở phần câu bổ sung rồi mới dựng môn, để tiến độ và đề thi cũ có đủ câu. */
export const ready = unseal<Question>().then((extra) => {
  const all = [...questions, ...extra];
  bas = makeCourse({
    key: 'bas1',
    path: '/bas',
    chapters,
    questions: all,
    sections,
    drawPaper: (used) => drawPaper(all, used),
    quotesOf,
  });
});
