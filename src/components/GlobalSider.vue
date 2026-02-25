<template>
  <a-layout-sider
    v-if="loginUserStore.loginUser.id"
    v-model:collapsed="collapsed"
    :trigger="null"
    width="150"
    collapsed-width="45"
    class="global-sider"
    :theme="currentTheme === 'dark' ? 'dark' : 'light'"
    style="position: fixed; left: 0; top: 64px"
  >
    <a-menu
      mode="inline"
      v-model:selectedKeys="current"
      :items="menuItems"
      @click="doMenuClick"
      class="sider-menu"
      :theme="currentTheme === 'dark' ? 'dark' : 'light'"
    />

    <div class="collapsed-trigger" @click="toggleCollapsed">
      <component :is="collapsed ? MenuUnfoldOutlined : MenuFoldOutlined" />
      <span v-if="!collapsed" class="trigger-text">收起</span>
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import {
  CloudTwoTone,
  FlagTwoTone,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PictureTwoTone,
} from '@ant-design/icons-vue'
import { computed, h, inject, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { SPACE_TYPE_ENUM } from '@/constans/space.ts'
import { message } from 'ant-design-vue'
import { listMyTeamSpace } from '@/api/spaceUserController.ts'

const loginUserStore = useLoginUserStore()
const router = useRouter()
const route = useRoute()

const collapsed = ref(false)
const current = ref<string[]>([])

/**
 * Map actual route path to menu item key.
 * - Any `/user/space/:id` route should highlight the "我的空间" menu item if it's personal space.
 * - Any `/user/space/:id` route should highlight the corresponding team space menu item if it's team space.
 * - Any `/user/add_space` route should highlight the "创建团队" menu item.
 * - You can extend this mapping if other routes should be grouped under a menu item.
 */
const getMenuKeyFromRoute = (path: string) => {
  // 空间详情页处理
  if (path.startsWith('/user/space/')) {
    // 提取空间ID
    const pathParts = path.split('/');
    const spaceId = pathParts[pathParts.length - 1];
    
    // 检查该空间ID是否在团队空间列表中
    const isTeamSpace = teamSpaceList.value.some(spaceUser => 
      String(spaceUser.spaceId) === spaceId
    );
    
    // 如果是团队空间，则返回对应的空间路径
    if (isTeamSpace) {
      return path; // 返回精确匹配的路径，使对应的团队空间菜单高亮
    }
    
    // 如果不是团队空间（即个人空间），则映射到"我的空间"
    return '/user/my_space';
  }
  
  // 添加空间页面映射到创建团队菜单
  if (path.startsWith('/user/add_space')) {
    return '/user/add_space?type=' + SPACE_TYPE_ENUM.TEAM
  }
  
  // default: use path directly (root "/" or other exact paths)
  return path
}

const fixedMenuItems = computed(() => [
  {
    key: '/',
    label: '公共图库',
    icon: h(PictureTwoTone),
    class: currentTheme.value === 'dark' ? 'dark-menu-item' : 'light-menu-item',
  },
  {
    key: '/user/my_space',
    label: '我的空间',
    icon: h(CloudTwoTone),
    class: currentTheme.value === 'dark' ? 'dark-menu-item' : 'light-menu-item',
  },
  {
    key: '/user/add_space?type=' + SPACE_TYPE_ENUM.TEAM,
    label: '创建团队',
    icon: h(FlagTwoTone),
    class: currentTheme.value === 'dark' ? 'dark-menu-item' : 'light-menu-item',
  },
])

const teamSpaceList = ref<API.SpaceUserVO[]>([])
const menuItems = computed(() => {
  // 没有团队空间，只展示固定菜单
  if (teamSpaceList.value.length < 1) {
    return fixedMenuItems.value
  }
  // 展示团队空间分组
  const teamSpaceSubMenus = teamSpaceList.value.map((spaceUser) => {
    const space = spaceUser.space
    return {
      key: '/user/space/' + spaceUser.spaceId,
      label: space?.spaceName,
    }
  })
  const teamSpaceMenuGroup = {
    type: 'group',
    label: '我的团队',
    key: 'teamSpace',
    children: teamSpaceSubMenus,
  }
  return [...fixedMenuItems.value, teamSpaceMenuGroup]
})

// 加载团队空间列表
const fetchTeamSpaceList = async () => {
  const res = await listMyTeamSpace()
  if (res.data.code === 0 && res.data.data) {
    teamSpaceList.value = res.data.data
  } else {
    message.error('加载我的团队空间失败，' + res.data.message)
  }
}

/**
 * 监听变量，改变时触发数据的重新加载
 */
watchEffect(() => {
  // 登录才加载
  if (loginUserStore.loginUser.id) {
    fetchTeamSpaceList()
  }
})

watchEffect(() => {
  current.value = [getMenuKeyFromRoute(route.path)]
})

const doMenuClick = ({ key }: { key: string }) => {
  router.push(key)
}

const toggleCollapsed = () => {
  collapsed.value = !collapsed.value
}

defineExpose({
  collapsed,
})
const currentTheme = inject<'light' | 'dark'>('currentTheme', 'light')
</script>

<style scoped>
.global-sider {
  /* 调整高度：100vh - header高度 - footer高度 */
  height: calc(100vh - 64px - 45px);
  position: fixed !important;
  top: 64px !important;
  left: 0 !important;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  z-index: 10; /* 降低z-index，确保footer在上面 */
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform;
  transform: translateX(0) !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box;
  overflow-x: hidden;
}

/* 浅色模式 */
.global-sider:not(.ant-layout-sider-dark) {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

/* 深色模式 */
.global-sider.ant-layout-sider-dark {
  background: linear-gradient(180deg, #1f1f1f 0%, #141414 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
}

/* 折叠按钮区域 - 修改样式，让它位于菜单下方，不是固定在底部 */
.collapsed-trigger {
  padding: 35px;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
  user-select: none;
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
  border-left: none !important;
  border-right: none !important;
  outline: none;
  /* 移除任何固定定位，让它作为正常flex项目 */
  position: static;
  margin-top: auto; /* 这将把按钮推到容器的底部 */
  flex-shrink: 0; /* 防止按钮被压缩 */
}

/* 浅色模式按钮样式 */
.global-sider:not(.ant-layout-sider-dark) .collapsed-trigger {
  background: transparent;
  color: rgba(0, 0, 0, 0.65);
}

.global-sider:not(.ant-layout-sider-dark) .collapsed-trigger:hover {
  background: rgba(0, 0, 0, 0.02);
  color: #1890ff;
}

/* 深色模式按钮样式 */
.global-sider.ant-layout-sider-dark .collapsed-trigger {
  background: transparent;
  color: rgba(255, 255, 255, 0.65);
}

.global-sider.ant-layout-sider-dark .collapsed-trigger:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #1890ff;
}

.trigger-text {
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s;
}

.global-sider :deep(.ant-layout-sider-children) {
  background: transparent;
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  /* 确保children容器也是flex列布局 */
  min-height: 0; /* 防止flex溢出 */
}

/* 自定义菜单项样式 */
.global-sider :deep(.sider-menu) {
  background: transparent !important;
  border: none !important;
  flex: 1; /* 让菜单占据可用空间 */
  overflow-y: auto; /* 允许菜单滚动 */
  overflow-x: hidden;
  /* 添加一些底部内边距，避免最后一个菜单项被折叠按钮遮挡 */
  padding-bottom: 8px;
}

.global-sider :deep(.sider-menu .ant-menu-item) {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 6px;
  margin: 4px 8px;
  border: none !important;
}

/* 浅色模式菜单项 */
.global-sider:not(.ant-layout-sider-dark) :deep(.sider-menu .ant-menu-item) {
  color: rgba(0, 0, 0, 0.65);
}

.global-sider:not(.ant-layout-sider-dark) :deep(.sider-menu .ant-menu-item:hover) {
  background: rgba(0, 0, 0, 0.04);
  color: #1890ff;
}

.global-sider:not(.ant-layout-sider-dark) :deep(.sider-menu .ant-menu-item-selected) {
  background: #1890ff;
  color: white !important;
}

/* 深色模式菜单项 - 修复问题1：选中项文字颜色 */
.global-sider.ant-layout-sider-dark :deep(.sider-menu .ant-menu-item) {
  color: rgba(255, 255, 255, 0.65);
}

.global-sider.ant-layout-sider-dark :deep(.sider-menu .ant-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: #1890ff;
}

.global-sider.ant-layout-sider-dark :deep(.sider-menu .ant-menu-item-selected) {
  background: #1890ff;
  color: white !important;
}

/* 确保图标正常显示 */
.global-sider :deep(.ant-menu-item .anticon) {
  font-size: 16px;
  display: inline-block;
}

/* 解决折叠状态下图标对齐问题 - 问题2 */
.global-sider :deep(.ant-menu-inline-collapsed) {
  width: 45px;
}

.global-sider :deep(.ant-menu-inline-collapsed > .ant-menu-item) {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 16px !important;
  margin: 4px 0 !important;
  width: 100%;
  box-sizing: border-box;
}

.global-sider :deep(.ant-menu-inline-collapsed > .ant-menu-item .ant-menu-item-icon) {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0 !important;
  font-size: 18px;
}

.global-sider :deep(.ant-menu-inline-collapsed > .ant-menu-item .ant-menu-title-content) {
  display: none;
}

/* 折叠按钮图标样式调整 */
.collapsed-trigger :deep(.anticon) {
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
}

/* 折叠状态下侧边栏调整 */
.global-sider.ant-layout-sider-collapsed {
  min-width: 45px !important;
  max-width: 45px !important;
  width: 45px !important;
}

/* 确保折叠状态下菜单项与折叠按钮对齐 */
.global-sider.ant-layout-sider-collapsed :deep(.sider-menu) {
  padding: 0;
}

/* 折叠按钮在折叠状态下的调整 */
.global-sider.ant-layout-sider-collapsed .collapsed-trigger {
  padding: 16px 0 !important;
  justify-content: center;
}

/* 移除媒体查询中可能导致位置变化的样式 */
@media (max-width: 992px) {
  .global-sider {
    /* 确保在小屏幕下也保持相同位置，同样减去footer高度 */
    top: 64px !important;
    left: 0 !important;
    height: calc(100vh - 64px - 45px); /* 同样减去footer高度 */
    z-index: 10;
    transform: none !important;
  }
}

/* 防止任何可能的重置样式覆盖 */
:global(.ant-layout-sider) {
  /* 确保不会被布局系统重新定位 */
  position: relative !important;
}

/* 确保全局侧边栏的固定定位不受影响 */
:global(.ant-layout-has-sider) {
  /* 这个类通常用于有侧边栏的布局，我们确保它不影响我们的固定定位 */
  position: static !important;
}
</style>
