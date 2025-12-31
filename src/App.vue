<script setup lang="ts">
import { health } from '@/api/MainController.ts'
import { ref, computed, provide, watch, onMounted } from 'vue'
import { theme as antdTheme } from 'ant-design-vue'
import dayjs from 'dayjs'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { useLoginCheck } from '@/stores/userLoginCheck'

// 直接调用，自动监听登录状态变化
useLoginCheck()
health().then((response) => {
  console.log(response)
})

// 从 localStorage 读取主题，默认为 light
const currentTheme = ref<'light' | 'dark'>('light')

// 初始化主题
onMounted(() => {
  const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
  if (savedTheme) {
    currentTheme.value = savedTheme
  }
})
// 提供主题给所有子组件（包括 Sider）
provide('currentTheme', currentTheme)

// 监听主题变化，保存到 localStorage
watch(
  currentTheme,
  (newTheme) => {
    localStorage.setItem('theme', newTheme)
  },
  { deep: true },
)

// 提供主题给子组件
provide('currentTheme', currentTheme)

// 动态主题配置
const themeConfig = computed(() => ({
  algorithm: currentTheme.value === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
}))

dayjs.locale('zh-cn')
</script>

<template>
  <a-config-provider :theme="themeConfig">
    <div :class="['app-container', currentTheme === 'dark' ? 'dark-theme' : 'light-theme']">
      <!-- 直接渲染路由，让路由决定使用哪个布局 -->
      <a-config-provider :locale="zhCN">
        <router-view />
      </a-config-provider>
    </div>
  </a-config-provider>
</template>

<style>
/* 全局样式，不使用 scoped */
body {
  margin: 0;
  padding: 0;
}

.app-container {
  min-height: 100vh;
  transition:
    background-color 0.3s,
    color 0.3s;
}

.light-theme {
  background-color: #f5f5f5;
  color: #000;
}

.dark-theme {
  background-color: #141414;
  color: #fff;
}

/* Header 样式 - 统一背景色 */
.light-theme .header,
.light-theme #globalHeader,
.light-theme .title-bar,
.light-theme .ant-layout-header {
  background: white !important;
  color: #000;
}

.dark-theme .header,
.dark-theme #globalHeader,
.dark-theme .title-bar,
.dark-theme .ant-layout-header {
  background: #1f1f1f !important;
  color: #fff;
}

/* Menu 组件背景 */
.dark-theme .ant-menu-horizontal {
  background: #1f1f1f !important;
  border-bottom: 1px solid #303030;
}

.light-theme .ant-menu-horizontal {
  background: white !important;
}

/* Menu 项样式 */
.dark-theme .ant-menu-item,
.dark-theme .ant-menu-submenu {
  color: rgba(255, 255, 255, 0.85) !important;
}

.dark-theme .ant-menu-item:hover,
.dark-theme .ant-menu-submenu:hover {
  color: #fff !important;
}

.dark-theme .ant-menu-item-selected {
  color: #1890ff !important;
}

/* Content 样式 */
.light-theme .content {
  background: linear-gradient(to right, #fefefe, #fff) !important;
  color: #000;
}

.dark-theme .content {
  background: linear-gradient(to right, #1a1a1a, #141414) !important;
  color: #fff;
}

/* Footer 样式 */
.light-theme .footer {
  background: #efefef !important;
  color: #000;
}

.dark-theme .footer {
  background: #1f1f1f !important;
  color: #fff;
}

/* 链接颜色 */
.dark-theme .footer a,
.dark-theme a {
  color: #1890ff;
}

.light-theme .footer a {
  color: #1890ff;
}

/* RouterLink 样式 */
.dark-theme .title-bar a,
.light-theme .title-bar a {
  text-decoration: none;
}

/* ====================== Ghost 按钮优化（轻量级，不强制覆盖）====================== */
/* 让 ghost 按钮自动继承主题色，只做轻微调整 */
.ant-btn-background-ghost {
  font-weight: 500;
}

.ant-btn-background-ghost:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 深色模式下的按钮微调 */
.dark-theme .ant-btn-background-ghost:hover {
  box-shadow: 0 2px 8px rgba(255, 255, 255, 0.1);
}

/* ====================== 深色/浅色主题 ====================== */
.light-theme #userAuthPage,
.light-theme #userRegisterPage {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
}
.dark-theme #userAuthPage,
.dark-theme #userRegisterPage {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%) !important;
}

.light-theme .auth-card {
  background: white !important;
  color: #1a202c !important;
}
.dark-theme .auth-card {
  background: #2a2a2a !important;
  color: #fff !important;
}

.light-theme .auth-title {
  color: #1a202c !important;
}
.dark-theme .auth-title {
  color: #fff !important;
}
.light-theme .auth-subtitle {
  color: #718096 !important;
}
.dark-theme .auth-subtitle {
  color: #a0a0a0 !important;
}

/* ====================== 输入框统一样式 ====================== */
.dark-theme .ant-input,
.dark-theme .ant-input-password input,
.dark-theme .ant-input-affix-wrapper {
  background-color: #2a2a2a !important;
  border-color: #444 !important;
  color: #fff !important;
}
.dark-theme .ant-input::placeholder,
.dark-theme .ant-input-password input::placeholder {
  color: #999 !important;
}
.dark-theme .input-icon {
  color: #999 !important;
}
.dark-theme .ant-input-password-icon {
  color: #999 !important;
}
.dark-theme .ant-input:hover,
.dark-theme .ant-input-password:hover input,
.dark-theme .ant-input-affix-wrapper:hover,
.dark-theme .ant-input:focus,
.dark-theme .ant-input-password input:focus,
.dark-theme .ant-input-affix-wrapper:focus {
  background-color: #2a2a2a !important;
  border-color: #667eea !important;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1) !important;
}

/* Checkbox 深色适配 */
.dark-theme .ant-checkbox-wrapper {
  color: #fff !important;
}
.dark-theme .ant-checkbox-inner {
  background-color: #2a2a2a !important;
  border-color: #444 !important;
}
.dark-theme .ant-checkbox-checked .ant-checkbox-inner {
  background-color: #667eea !important;
  border-color: #667eea !important;
}

/* 表单验证错误提示 */
.dark-theme .ant-form-item-explain-error {
  color: #ff4d4f !important;
}

/* ====================== Ghost 按钮样式修复 ====================== */
/* 浅色模式 - Ghost 按钮 */
.light-theme .ant-btn-primary.ant-btn-background-ghost {
  color: #1890ff !important;
  border-color: #1890ff !important;
  background: transparent !important;
}

.light-theme .ant-btn-primary.ant-btn-background-ghost:hover {
  color: #40a9ff !important;
  border-color: #40a9ff !important;
  background: rgba(24, 144, 255, 0.06) !important;
}

.light-theme .ant-btn-primary.ant-btn-background-ghost span {
  color: #1890ff !important;
}

.light-theme .ant-btn-primary.ant-btn-background-ghost:hover span {
  color: #40a9ff !important;
}

/* 浅色模式 - Ghost 危险按钮 */
.light-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost {
  color: #ff4d4f !important;
  border-color: #ff4d4f !important;
  background: transparent !important;
}

.light-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost:hover {
  color: #ff7875 !important;
  border-color: #ff7875 !important;
  background: rgba(255, 77, 79, 0.06) !important;
}

.light-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost span {
  color: #ff4d4f !important;
}

.light-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost:hover span {
  color: #ff7875 !important;
}

/* 深色模式 - Ghost 按钮 */
.dark-theme .ant-btn-primary.ant-btn-background-ghost {
  color: #1890ff !important;
  border-color: #1890ff !important;
  background: transparent !important;
}

.dark-theme .ant-btn-primary.ant-btn-background-ghost:hover {
  color: #40a9ff !important;
  border-color: #40a9ff !important;
  background: rgba(24, 144, 255, 0.1) !important;
}

.dark-theme .ant-btn-primary.ant-btn-background-ghost span {
  color: #1890ff !important;
}

.dark-theme .ant-btn-primary.ant-btn-background-ghost:hover span {
  color: #40a9ff !important;
}

/* 深色模式 - Ghost 危险按钮 */
.dark-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost {
  color: #ff4d4f !important;
  border-color: #ff4d4f !important;
  background: transparent !important;
}

.dark-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost:hover {
  color: #ff7875 !important;
  border-color: #ff7875 !important;
  background: rgba(255, 77, 79, 0.1) !important;
}

.dark-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost span {
  color: #ff4d4f !important;
}

.dark-theme .ant-btn-primary.ant-btn-dangerous.ant-btn-background-ghost:hover span {
  color: #ff7875 !important;
}
</style>
