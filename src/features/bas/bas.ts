import { chapters, questions, sections } from './bank';
import { drawPaper } from './build';
import { makeCourse } from './course';
import { quotesOf } from './weapon';

export const bas = makeCourse({
  key: 'bas1',
  path: '/bas',
  chapters,
  questions,
  sections,
  drawPaper,
  quotesOf,
});
