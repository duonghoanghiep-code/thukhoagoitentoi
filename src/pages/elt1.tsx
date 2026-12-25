import { Outlet } from 'react-router-dom';
import { elt1 } from '@/features/elt1/elt1';
import { CourseContext } from '@/features/bas/course';

/* Gộp các trang của môn để tải riêng: ngân hàng đề chỉ tải khi mở môn này. */
export { Elt1Page } from './Elt1Page';

export const Course = () => (
  <CourseContext.Provider value={elt1}>
    <Outlet />
  </CourseContext.Provider>
);
