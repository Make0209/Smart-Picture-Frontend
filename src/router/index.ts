import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BasicLayout from '@/layout/BasicLayout.vue'
import UserAuthLayout from '@/layout/UserAuthLayout.vue'
import AddPicturePage from '@/pages/user/AddPicturePage.vue'
import PictureManagePage from '@/pages/admin/PictureManagePage.vue'
import PictureDetailPage from '@/pages/user/PictureDetailPage.vue'
import AddPictureBatchPage from '@/pages/admin/AddPictureBatchPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 需要显示 header 和 footer 的页面（使用 BasicLayout）
    {
      path: '/',
      component: BasicLayout,
      children: [
        {
          path: '/',
          name: '主页',
          component: HomeView,
        },
        {
          path: 'admin/userManage',
          name: '用户管理',
          component: () => import('@/pages/admin/UserManagePage.vue'),
        },
        {
          path: '/user/add_picture',
          name: '创建图片',
          component: AddPicturePage,
        },
        {
          path: '/admin/pictureManage',
          name: '图片管理',
          component: PictureManagePage,
        },
        {
          path: '/picture/:id',
          name: '图片详情',
          component: PictureDetailPage,
          props: true,
        },
        {
          path: '/admin/add_picture/batch',
          name: '批量创建图片',
          component: AddPictureBatchPage,
        },
      ],
    },
    // 独立页面（不显示 header 和 footer）
    {
      path: '/user',
      component: UserAuthLayout,
      children: [
        {
          path: 'login',
          name: '用户登录',
          component: () => import('@/pages/user/UserLoginPage.vue'),
        },
        {
          path: 'register',
          name: '用户注册',
          component: () => import('@/pages/user/UserRegisterPage.vue'),
        },
      ],
    },
  ],
})

export default router
