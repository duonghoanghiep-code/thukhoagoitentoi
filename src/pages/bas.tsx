import { Outlet } from 'react-router-dom';
import { bas } from '@/features/bas/bas';
import { CourseContext } from '@/features/bas/course';

/* Gộp các trang của môn để tải riêng: ngân hàng đề chỉ tải khi mở môn này. */
export { BasPage } from './BasPage';
export { EssayPage } from '@/features/bas/essay/EssayPage';

export { ready } from '@/features/bas/bas';

export const Course = () => (
  <CourseContext.Provider value={bas}>
    <Outlet />
  </CourseContext.Provider>
);
