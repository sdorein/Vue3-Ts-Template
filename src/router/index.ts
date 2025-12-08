// router/index.js
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import generatedRoutes from 'virtual:generated-pages'; // 自动生成的路由,代替手动维护路由映射表，及以下两种方案


// 3. 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes: generatedRoutes as RouteRecordRaw[],
});

export default router;
