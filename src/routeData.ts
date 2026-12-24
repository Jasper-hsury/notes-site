import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

// 上一則／下一則連到科目首頁時，顯示科目名稱，而不是每科都一樣的「課程總覽」
export const onRequest = defineRouteMiddleware((context) => {
  const { sidebar, pagination } = context.locals.starlightRoute;
  for (const link of [pagination.prev, pagination.next]) {
    const course = sidebar.find((g) => g.type === 'group' && g.entries[0]?.type === 'link' && g.entries[0].href === link?.href);
    if (link && course) link.label = course.label;
  }
});
