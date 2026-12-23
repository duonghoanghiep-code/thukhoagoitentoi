import { byId, pointsOf } from './bank';
import { score } from './grade';
import type { Mock, Work } from './store';

export const scoreOf = (w: Work, id: string) => score(byId.get(id)!, w.answers[id], w.marks[id]);

export const mockPoints = (m: Mock) =>
  m.ids.reduce((t, id) => t + scoreOf(m, id) * pointsOf(byId.get(id)!), 0);
