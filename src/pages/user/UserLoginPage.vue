<template>
  <div id="userAuthPage" :class="[currentTheme === 'dark' ? 'dark-theme' : 'light-theme']">
    <div class="theme-toggle">
      <a-switch
        checked-children="🌙"
        un-checked-children="☀️"
        v-model:checked="currentTheme"
        checked-value="dark"
        un-checked-value="light"
      />
    </div>

    <div class="auth-side-brand">
      <div class="brand-content">
        <h1 class="brand-logo">Cloud Gallery</h1>
        <p class="brand-slogan">捕捉光影，收藏美好</p>
      </div>
      <div class="brand-decoration"></div>
    </div>

    <div class="auth-side-form">
      <div class="form-container">
        <div class="auth-header">
          <h2 class="auth-title">欢迎回来</h2>
          <p class="auth-subtitle">请登录您的账号以继续</p>
        </div>

        <a-form :model="loginForm" layout="vertical" class="auth-form" @finish="handleLogin">
          <a-form-item
            name="userAccount"
            label="账号"
            :rules="[{ required: true, message: '请输入账号' }]"
          >
            <a-input v-model:value="loginForm.userAccount" placeholder="请输入账号" size="large">
              <template #prefix><UserOutlined class="input-icon" /></template>
            </a-input>
          </a-form-item>

          <a-form-item
            name="userPassword"
            label="密码"
            :rules="[{ required: true, message: '请输入密码' }]"
          >
            <a-input-password
              v-model:value="loginForm.userPassword"
              placeholder="请输入密码"
              size="large"
            >
              <template #prefix><LockOutlined class="input-icon" /></template>
            </a-input-password>
          </a-form-item>

          <div class="form-options">
            <a-checkbox v-model:checked="loginForm.remember">记住我</a-checkbox>
            <a class="forgot-link">忘记密码？</a>
          </div>

          <a-button type="primary" html-type="submit" size="large" class="auth-button" block>
            登录
          </a-button>

          <div class="switch-mode">
            没有账号？<router-link to="/user/register" class="link-text">立即注册</router-link>
          </div>
        </a-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, inject, ref } from 'vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { userLogin } from '@/api/UserController.ts'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loginUserStore = useLoginUserStore()

// 核心：注入全局主题
const currentTheme = inject<any>('currentTheme', ref('light'))

const loginForm = reactive<API.UserLoginDTO>({
  userAccount: '',
  userPassword: '',
  remember: true,
})

const handleLogin = async () => {
  try {
    const res = await userLogin(loginForm)
    if (res.data.code === 0 && res.data.data) {
      loginUserStore.setLoginUser(res.data.data)
      await loginUserStore.fetchLoginUser()
      message.success('登录成功！')
      router.push({ path: '/', replace: true })
    } else {
      message.error(res.data.message || '登录失败')
    }
  } catch (error) {
    message.error('登录失败，请稍后重试')
  }
}
</script>

<style scoped>
/* 基础布局 */
#userAuthPage {
  display: flex;
  min-height: 100vh;
  position: relative;
  transition: all 0.3s ease;
}

/* 右上角开关 */
.theme-toggle {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 10;
}

/* 左侧品牌区 */
.auth-side-brand {
  flex: 1.2;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: all 0.5s ease;
}

/* 浅色左侧：清新薄荷 */
.light-theme .auth-side-brand {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4efe9 100%);
}
/* 深色左侧：深邃青 */
.dark-theme .auth-side-brand {
  background: linear-gradient(135deg, #0f172a 0%, #134e4a 100%);
}

.brand-logo {
  font-size: 42px;
  font-weight: 700;
  transition: color 0.3s;
}
.light-theme .brand-logo {
  color: #2d3436;
}
.dark-theme .brand-logo {
  color: #f0f2f5;
}

.brand-slogan {
  font-size: 18px;
  font-weight: 300;
}
.light-theme .brand-slogan {
  color: #636e72;
}
.dark-theme .brand-slogan {
  color: #94a3b8;
}

.brand-decoration {
  position: absolute;
  width: 500px;
  height: 500px;
  border: 40px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  right: -100px;
  bottom: -100px;
}

/* 右侧表单区 */
.auth-side-form {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}
.light-theme .auth-side-form {
  background: #fff;
}
.dark-theme .auth-side-form {
  background: #141414;
}

.form-container {
  width: 100%;
  max-width: 400px;
  padding: 0 40px;
}

.auth-title {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}
.light-theme .auth-title {
  color: #1a1a1a;
}
.dark-theme .auth-title {
  color: #e5e7eb;
}

/* 按钮：始终保持清新绿 */
.auth-button {
  height: 48px;
  background-color: #00b894;
  border-color: #00b894;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 184, 148, 0.2);
}
.auth-button:hover {
  background-color: #00d1a7;
  transform: translateY(-1px);
}

.form-options {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}
.switch-mode {
  text-align: center;
  margin-top: 32px;
  color: #999;
}
.link-text {
  color: #00b894;
  font-weight: 600;
  margin-left: 8px;
}

@media (max-width: 992px) {
  .auth-side-brand {
    display: none;
  }
}

/* ====================== 彻底解决深色模式输入框白底 ====================== */

/* 1. 针对深色模式下的所有输入框外壳 */
.dark-theme :deep(.ant-input-affix-wrapper) {
  background-color: #2a2a2a !important;
  border-color: #444 !important;
}

/* 2. 针对你提到的那个具体 input 标签 */
.dark-theme :deep(input.ant-input) {
  background-color: #2a2a2a !important; /* 强制背景为深色 */
  color: #fff !important; /* 强制文字为白色 */
}

/* 3. 极其重要：解决浏览器自动填充导致的变白（很多时候是这个原因） */
.dark-theme :deep(input:-webkit-autofill),
.dark-theme :deep(input:-webkit-autofill:hover),
.dark-theme :deep(input:-webkit-autofill:focus) {
  -webkit-text-fill-color: #fff !important;
  -webkit-box-shadow: 0 0 0px 1000px #2a2a2a inset !important; /* 用内阴影盖住白色背景 */
  transition: background-color 5000s ease-in-out 0s;
}

/* 4. 适配占位符颜色 */
.dark-theme :deep(input::placeholder) {
  color: rgba(255, 255, 255, 0.3) !important;
}

/* 5. 聚焦时的边框色（清新绿） */
.dark-theme :deep(.ant-input-affix-wrapper-focused) {
  border-color: #00b894 !important;
  box-shadow: 0 0 0 2px rgba(0, 184, 148, 0.2) !important;
}
</style>
