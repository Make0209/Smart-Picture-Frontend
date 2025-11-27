<script setup lang="ts">
import { computed, h, inject, ref } from 'vue'
import {
  AntDesignOutlined,
  DatabaseTwoTone,
  HomeTwoTone,
  LogoutOutlined,
} from '@ant-design/icons-vue'
import { type MenuProps, message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { userLogout } from '@/api/UserController.ts'

const router = useRouter()
const route = useRoute()
// 注入主题
const currentTheme = inject<any>('currentTheme', ref('light'))
const isDark = computed(() => currentTheme.value === 'dark')

// 当前选中菜单
const current = ref<string[]>([route.path])
// 监听路由变化，更新当前选中菜单
router.afterEach((to) => {
  current.value = [to.path]
})

const originItems = [
  {
    key: '/',
    icon: () => h(HomeTwoTone),
    label: '主页',
    title: '主页',
  },
  {
    key: '/admin/userManage',
    icon: () => h(DatabaseTwoTone),
    label: '用户管理',
    title: '用户管理',
  },
  {
    key: 'alipay',
    label: h('a', { href: 'https://antdv.com', target: '_blank' }, 'Navigation Four - Link'),
    title: 'Navigation Four - Link',
  },
]

// 过滤菜单项
const filterMenus = (menus = [] as MenuProps['items']) => {
  return menus?.filter((menu) => {
    if (menu.key.startsWith('/admin')) {
      const loginUser = loginUserStore.loginUser
      if (!loginUser || loginUser.userRole !== 'admin') {
        return false
      }
    }
    return true
  })
}

// 展示在菜单的路由数组
const items = computed<MenuProps['items']>(() => filterMenus(originItems))

// 路由跳转事件
const doMenuClick = ({ key }: { key: string }) => {
  router.push({
    path: key,
  })
}
const loginUserStore = useLoginUserStore()
loginUserStore.fetchLoginUser()

async function handleLogout() {
  try {
    const res = await userLogout() // 注意 logout 是 async
    if (res) {
      loginUserStore.logout()
      await router.replace('/')
      message.success('注销成功！')
    }
  } catch (error: any) {
    // 如果后端有返回 message
    message.error(error?.message || '注销失败，请稍后重试')
  }
}
</script>

<template>
  <div id="globalHeader">
    <a-row :wrap="false" align="middle">
      <a-col flex="170px">
        <RouterLink to="/">
          <div class="title-bar">
            <img class="logo" src="../assets/logo.png" alt="logo" />
            <div class="title" :class="{ 'dark-text': isDark }">智能云图库</div>
          </div>
        </RouterLink>
      </a-col>
      <a-col flex="auto">
        <a-menu
          v-model:selectedKeys="current"
          mode="horizontal"
          :items="items"
          @click="doMenuClick"
        />
      </a-col>
      <a-col flex="auto">
        <div class="right-section">
          <!-- 主题切换按钮 -->
          <div class="theme-switcher">
            <a-switch
              checked-children="🌙"
              un-checked-children="☀️"
              v-model:checked="currentTheme"
              :checked-value="'dark'"
              :un-checked-value="'light'"
            />
          </div>
          <!-- 用户登录状态 -->
          <div class="user-login-status">
            <!-- 情况1：用户已登录 (判断 id 是否存在) -->
            <div v-if="loginUserStore.loginUser.id">
              <a-dropdown trigger="hover">
                <!-- 触发源：头像 -->

                <a-avatar
                  :size="30"
                  :src="loginUserStore.loginUser.userAvatar"
                  class="user-avatar"
                  style="display: flex; align-items: center; justify-content: center"
                >
                  <template #icon>
                    <AntDesignOutlined />
                  </template>
                </a-avatar>

                <!-- 悬浮弹出的菜单 -->
                <template #overlay>
                  <a-menu>
                    <a-menu-item disabled style="padding: 5px 12px">
                      <a-tooltip placement="left">
                        <template #title>{{ loginUserStore.loginUser.userName }}</template>
                        <a-typography-text
                          :ellipsis="true"
                          :content="loginUserStore.loginUser.userName"
                          style="color: #999; max-width: 75px; display: inline-block"
                        />
                      </a-tooltip>
                    </a-menu-item>
                    <a-menu-divider />
                    <a-menu-item key="logout" @click="handleLogout">
                      <LogoutOutlined /> 退出登录
                    </a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>

            <!-- 情况2：用户未登录 -->
            <div v-else>
              <router-link to="/user/login">
                <a-button type="primary">登录</a-button>
              </router-link>
            </div>
          </div>
        </div>
      </a-col>
    </a-row>
  </div>
</template>

<style scoped>
#globalHeader {
  height: 100%;
}

.title-bar {
  display: flex;
  align-items: center;
  height: 100%;
}

.title {
  font-size: 18px;
  margin-left: 16px;
  color: #000;
  transition: color 0.3s;
}

.title.dark-text {
  color: #fff;
}

.logo {
  height: 48px;
}

.right-section {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  height: 100%;
}

.theme-switcher {
  display: flex;
  align-items: center;
}

.user-login-status {
  display: flex;
  align-items: center;
  color: #000;
  transition: color 0.3s;
}

.user-login-status .dark-text {
  color: #fff;
}

.user-avatar {
  cursor: pointer; /* 让头像鼠标变成手型 */
  transition: all 0.3s;
}

.user-avatar:hover {
  opacity: 0.8;
}
</style>
