<template>
  <div id="userRegisterPage" :class="[currentTheme === 'dark' ? 'dark-theme' : 'light-theme']">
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
        <h1 class="brand-logo">Join Us</h1>
        <p class="brand-slogan">开启您的智能视觉之旅</p>
      </div>
      <div class="brand-decoration"></div>
    </div>

    <div class="auth-side-form">
      <div class="form-container">
        <div class="auth-header">
          <h2 class="auth-title">创建账号</h2>
          <p class="auth-subtitle">加入我们的云图库社区</p>
        </div>

        <a-form
          :model="registerForm"
          :rules="rules"
          layout="vertical"
          class="auth-form"
          @finish="handleRegister"
        >
          <a-form-item name="userAccount" label="账号">
            <a-input
              v-model:value="registerForm.userAccount"
              placeholder="请输入账号（至少4位）"
              size="large"
            >
              <template #prefix><UserOutlined class="input-icon" /></template>
            </a-input>
          </a-form-item>

          <a-form-item name="userPassword" label="密码">
            <a-input-password
              v-model:value="registerForm.userPassword"
              placeholder="请输入密码（至少8位）"
              size="large"
            >
              <template #prefix><LockOutlined class="input-icon" /></template>
            </a-input-password>
          </a-form-item>

          <a-form-item name="checkPassword" label="确认密码">
            <a-input-password
              v-model:value="registerForm.checkPassword"
              placeholder="请再次输入密码"
              size="large"
            >
              <template #prefix><LockOutlined class="input-icon" /></template>
            </a-input-password>
          </a-form-item>

          <a-button type="primary" html-type="submit" size="large" class="auth-button" block>
            注册
          </a-button>

          <div class="switch-mode">
            已有账号？<router-link to="/user/login" class="link-text">返回登录</router-link>
          </div>
        </a-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, inject, ref } from 'vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { userRegister } from '@/api/UserController.ts'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const currentTheme = inject<any>('currentTheme', ref('light'))

const registerForm = reactive<API.UserRegisterDTO>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
})

const rules = {
  userAccount: [
    { required: true, message: '请输入账号' },
    { min: 4, message: '至少4位' },
  ],
  userPassword: [
    { required: true, message: '请输入密码' },
    { min: 8, message: '至少8位' },
  ],
  checkPassword: [
    { required: true, message: '请确认密码' },
    {
      validator: (_: any, value: string) => {
        if (value !== registerForm.userPassword) return Promise.reject('两次密码不一致')
        return Promise.resolve()
      },
    },
  ],
}

const handleRegister = async () => {
  try {
    const res = await userRegister(registerForm)
    if (res.data.code === 0) {
      message.success('注册成功！')
      router.push('/user/login')
    } else {
      message.error(res.data.message || '注册失败')
    }
  } catch (error) {
    message.error('注册失败，请稍后重试')
  }
}
</script>

<style scoped>
/* 此处样式与登录页基本一致，仅主色调改为蓝色系 */
#userRegisterPage {
  display: flex;
  min-height: 100vh;
  position: relative;
  transition: all 0.3s;
}
.theme-toggle {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 10;
}

.auth-side-brand {
  flex: 1.2;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.light-theme .auth-side-brand {
  background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%);
}
.dark-theme .auth-side-brand {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
}

.light-theme .brand-logo {
  color: #0369a1;
}
.dark-theme .brand-logo {
  color: #f0f2f5;
}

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
.auth-button {
  height: 48px;
  background-color: #0ea5e9;
  border-color: #0ea5e9;
  border-radius: 10px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.2);
}
.auth-button:hover {
  background-color: #38bdf8;
  transform: translateY(-1px);
}
.link-text {
  color: #0ea5e9;
  font-weight: 600;
}
.switch-mode {
  text-align: center;
  margin-top: 32px;
  color: #999;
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
