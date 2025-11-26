<script setup lang="ts">
import { reactive, inject, computed } from 'vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { userRegister } from '@/api/UserController.ts'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 注入主题
const currentTheme = inject<never>('currentTheme')
const isDark = computed(() => currentTheme?.value === 'dark')

// 注册表单
const registerForm = reactive<API.UserRegisterDTO>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
})

// 注册处理
const handleRegister = async () => {
  try {
    const res = await userRegister(registerForm)
    if (res.data.code === 0) {
      message.success('注册成功！请登录')
      // 跳转到登录页面
      await router.push({ path: '/user/login', replace: true })
    } else {
      message.error(res.data.message || '注册失败')
    }
  } catch (error) {
    console.error('注册失败', error)
    message.error('注册失败，请稍后重试')
  }
}

const rules = {
  userAccount: [
    { required: true, message: '请输入账号！' },
    { min: 4, message: '账号长度不能小于 4 位' },
  ],
  userPassword: [
    { required: true, message: '请输入密码！' },
    { min: 8, message: '密码长度不能小于 8 位' },
  ],
  checkPassword: [
    { required: true, message: '请确认密码！' },
    {
      validator: (_: any, value: string, callback: any) => {
        if (!value) {
          callback(new Error('请确认密码！'))
        } else if (value !== registerForm.userPassword) {
          callback(new Error('两次密码输入不一致！'))
        } else {
          callback()
        }
      },
    },
  ],
}


const onRegisterFailed = (errorInfo: never) => {
  console.log('注册验证失败:', errorInfo)
}
</script>

<template>
  <div id="userRegisterPage">
    <!-- 背景装饰圆，保持风格统一 -->
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>
    <div class="bg-shape shape-3"></div>

    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">加入 Cloud Gallery</h1>
          <p class="auth-subtitle">开启您的智能视觉之旅</p>
        </div>

        <!-- 注册表单 -->
        <a-form
          :model="registerForm"
          :rules="rules"
          name="register_form"
          class="auth-form"
          @finish="handleRegister"
          @finishFailed="onRegisterFailed"
        >
          <a-form-item name="userAccount">
            <a-input
              v-model:value="registerForm.userAccount"
              size="large"
              placeholder="请输入账号（至少4位）"
              allow-clear
            >
              <template #prefix>
                <UserOutlined class="input-icon" />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="userPassword">
            <a-input-password
              v-model:value="registerForm.userPassword"
              size="large"
              placeholder="请输入密码（至少8位）"
              allow-clear
            >
              <template #prefix>
                <LockOutlined class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item name="checkPassword">
            <a-input-password
              v-model:value="registerForm.checkPassword"
              size="large"
              placeholder="请再次确认密码"
              allow-clear
            >
              <template #prefix>
                <LockOutlined class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item>
            <a-button type="primary" html-type="submit" size="large" class="auth-button" block>
              立即注册
            </a-button>
          </a-form-item>
        </a-form>
        <div class="switch-mode">
          已有账号？
          <router-link to="/user/login" class="link-text">立即登录</router-link>
        </div>


      </div>
    </div>
  </div>
</template>

<style scoped>
/* 页面整体布局与背景 */
#userRegisterPage {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 稍微不同的渐变角度，但色系保持一致 */
  background-color: #f0f2f5;
  background-image: radial-gradient(at 100% 100%, hsla(253,16%,7%,1) 0, transparent 50%),
  radial-gradient(at 0% 0%, hsla(225,39%,30%,1) 0, transparent 50%),
  radial-gradient(at 50% 50%, hsla(339,49%,30%,1) 0, transparent 50%);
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
  animation: float 8s infinite ease-in-out alternate;
}
.shape-1 {
  width: 200px;
  height: 200px;
  background: #764ba2;
  top: 10%;
  left: 10%;
}
.shape-2 {
  width: 300px;
  height: 300px;
  background: #667eea;
  bottom: 10%;
  right: 10%;
  animation-duration: 12s;
}
/* 注册页多一个光斑 */
.shape-3 {
  width: 150px;
  height: 150px;
  background: #ff758c; /* 添加一点暖色点缀 */
  top: 40%;
  left: 60%;
  opacity: 0.6;
  animation-duration: 10s;
}

@keyframes float {
  0% { transform: translate(0, 0); }
  100% { transform: translate(20px, 40px); }
}

/* 容器与卡片 */
.auth-container {
  width: 100%;
  max-width: 420px;
  z-index: 1;
}

.auth-card {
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
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 标题区域 */
.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-title {
  font-size: 28px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 8px 0;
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
  border-radius: 22px;
  box-shadow: 0 4px 15px rgba(118, 75, 162, 0.3);
  transition: all 0.3s ease;
  margin-top: 10px;
}

.auth-button:hover {
  background: linear-gradient(90deg, #764ba2 0%, #667eea 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(118, 75, 162, 0.4);
}

/* 底部链接 */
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
  background: rgba(255, 255, 255, 0.6);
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
