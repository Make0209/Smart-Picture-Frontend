<script setup lang="ts">
import { reactive, inject, computed } from 'vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { userLogin } from '@/api/UserController.ts'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loginUserStore = useLoginUserStore()

// 注入主题
const currentTheme = inject<never>('currentTheme')
const isDark = computed(() => currentTheme?.value === 'dark')

// 登录表单
const loginForm = reactive<API.UserLoginDTO>({
  userAccount: '',
  userPassword: '',
  remember: true,
})

// 登录处理
const handleLogin = async () => {
  try {
    const res = await userLogin(loginForm)
    if (res.data.code === 0 && res.data.data) {
      loginUserStore.setLoginUser(res.data.data)
      await loginUserStore.fetchLoginUser()
      message.success('登录成功！')
      await router.push({ path: '/', replace: true })
    } else {
      message.error(res.data.message || '登录失败')
    }
  } catch (error) {
    console.error('登录失败', error)
    message.error('登录失败，请稍后重试')
  }
}

const onLoginFailed = (errorInfo: never) => {
  console.log('登录验证失败:', errorInfo)
}
</script>

<template>
  <div id="userAuthPage">
    <!-- 背景装饰圆，营造氛围 -->
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>

    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <!-- 这里可以放一个 Logo 图片，如果有的话 -->
          <!-- <img src="/logo.png" class="auth-logo" /> -->
          <h1 class="auth-title">Cloud Gallery</h1>
          <p class="auth-subtitle">智能云图库 · 记录美好瞬间</p>
        </div>

        <!-- 登录表单 -->
        <a-form
          :model="loginForm"
          name="login_form"
          class="auth-form"
          @finish="handleLogin"
          @finishFailed="onLoginFailed"
        >
          <a-form-item
            name="userAccount"
            :rules="[
              { required: true, message: '请输入账号' },
              { min: 4, message: '账号长度不能小于 4 位' },
              { pattern: /^[A-Za-z0-9_]+$/, message: '账号只能包含字母、数字和下划线' },
            ]"
          >
            <a-input
              v-model:value="loginForm.userAccount"
              size="large"
              placeholder="请输入账号"
              allow-clear
            >
              <template #prefix>
                <UserOutlined class="input-icon" />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item
            name="userPassword"
            :rules="[
              { required: true, message: '请输入密码' },
              { min: 8, message: '密码长度不能小于 8 位' },
              { pattern: /^\S+$/, message: '密码不能包含空格' },
            ]"
          >
            <a-input-password
              v-model:value="loginForm.userPassword"
              size="large"
              placeholder="请输入密码"
              allow-clear
            >
              <template #prefix>
                <LockOutlined class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item>
            <div class="form-options">
              <a-checkbox v-model:checked="loginForm.remember">记住我</a-checkbox>
              <a class="forgot-link" href="#">忘记密码？</a>
            </div>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" html-type="submit" size="large" class="auth-button" block>
              立即登录
            </a-button>
          </a-form-item>

          <div class="switch-mode">
            还没有账号？
            <router-link to="/user/register" class="link-text">立即注册</router-link>
          </div>
        </a-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 页面整体布局与背景 */
#userAuthPage {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 深色科技感背景，适合图片库 */
  background-color: #f0f2f5;
  background-image:
    radial-gradient(at 0% 0%, hsla(253, 16%, 7%, 1) 0, transparent 50%),
    radial-gradient(at 50% 0%, hsla(225, 39%, 30%, 1) 0, transparent 50%),
    radial-gradient(at 100% 0%, hsla(339, 49%, 30%, 1) 0, transparent 50%);
  background-size: cover;
  padding: 20px;
  overflow: hidden;
}

/* 动态背景装饰球 */
.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  z-index: 0;
  animation: float 10s infinite ease-in-out alternate;
}
.shape-1 {
  width: 300px;
  height: 300px;
  background: #764ba2;
  top: -50px;
  left: -50px;
}
.shape-2 {
  width: 400px;
  height: 400px;
  background: #667eea;
  bottom: -100px;
  right: -100px;
  animation-delay: -5s;
}

@keyframes float {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(30px, 50px);
  }
}

/* 容器与卡片 */
.auth-container {
  width: 100%;
  max-width: 420px;
  z-index: 1; /* 确保在背景之上 */
}

.auth-card {
  /* 毛玻璃效果 */
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  padding: 48px 40px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 标题区域 */
.auth-header {
  text-align: center;
  margin-bottom: 40px;
}

.auth-title {
  font-size: 28px;
  font-weight: 800;
  /* 渐变文字 */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 8px 0;
  letter-spacing: 1px;
}

.auth-subtitle {
  font-size: 15px;
  color: #8c8c8c;
  margin: 0;
}

/* 表单样式 */
.auth-form {
  margin-top: 24px;
}

.input-icon {
  color: #bfbfbf;
  transition: color 0.3s;
}

/* 按钮样式 */
.auth-button {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 22px; /* 圆角按钮更现代 */
  box-shadow: 0 4px 15px rgba(118, 75, 162, 0.3);
  transition: all 0.3s ease;
}

.auth-button:hover {
  background: linear-gradient(90deg, #764ba2 0%, #667eea 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(118, 75, 162, 0.4);
}

/* 底部链接 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.forgot-link {
  color: #8c8c8c;
  font-size: 14px;
  transition: color 0.3s;
}
.forgot-link:hover {
  color: #667eea;
}

.switch-mode {
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: #8c8c8c;
}

.link-text {
  color: #667eea;
  font-weight: 600;
  margin-left: 5px;
  position: relative;
}

.link-text::after {
  content: '';
  position: absolute;
  width: 0;
  height: 2px;
  bottom: -2px;
  left: 0;
  background-color: #667eea;
  transition: width 0.3s;
}

.link-text:hover::after {
  width: 100%;
}

/* Ant Design 覆盖样式 */
:deep(.ant-input-affix-wrapper) {
  border-radius: 12px;
  padding: 10px 16px;
  border-color: #eaeaea;
  background: rgba(255, 255, 255, 0.6); /* 输入框也稍微透明 */
}

:deep(.ant-input-affix-wrapper:hover),
:deep(.ant-input-affix-wrapper:focus),
:deep(.ant-input-affix-wrapper-focused) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
  background: white;
}

:deep(.ant-input-affix-wrapper:focus) .input-icon,
:deep(.ant-input-affix-wrapper-focused) .input-icon {
  color: #667eea;
}

:deep(.ant-input) {
  background: transparent;
}
</style>
