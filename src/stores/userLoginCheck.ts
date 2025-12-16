// useLoginCheck.ts
import { onUnmounted, ref, watch } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { health } from '@/api/mainController' // 导入你的health接口
import { message } from 'ant-design-vue'
import router from '@/router'

export function useLoginCheck() {
  const loginUserStore = useLoginUserStore()
  const intervalId = ref<ReturnType<typeof setInterval> | null>(null)
  const isChecking = ref(false)

  // 检查登录状态
  const checkLoginStatus = async () => {
    if (isChecking.value) return

    try {
      isChecking.value = true
      const response = await health()

      // 如果服务返回未登录状态
      if (response.data?.code === 40100) {
        message.warning('登录已过期，请重新登录')
        stopHealthCheck()
        loginUserStore.logout() // 清空本地登录状态
        window.location.href = `/user/login?redirect=${window.location.href}`
        await router.push('/')
      }
    } catch (error) {
      console.error('健康检查失败:', error)
      // 网络错误不直接跳转，继续检查
    } finally {
      isChecking.value = false
    }
  }

  // 启动定时检查（每隔2分钟）
  const startHealthCheck = () => {
    if (intervalId.value) return // 防止重复启动

    intervalId.value = setInterval(
      () => {
        checkLoginStatus()
      },
      2 * 60 * 1000,
    ) // 2分钟 = 120000毫秒
  }

  // 停止定时检查
  const stopHealthCheck = () => {
    if (intervalId.value) {
      clearInterval(intervalId.value)
      intervalId.value = null
    }
  }

  // 监听登录状态，只有登录后才启动定时检查
  watch(
    () => loginUserStore.loginUser.userName,
    (newUserName) => {
      // 如果登录成功（userName 不是 '未登录'）
      if (newUserName && newUserName !== '未登录') {
        startHealthCheck()
      } else {
        // 如果退出登录，停止检查
        stopHealthCheck()
      }
    },
  )

  // 组件卸载时停止检查
  onUnmounted(() => {
    stopHealthCheck()
  })

  return {
    startHealthCheck,
    stopHealthCheck,
    checkLoginStatus,
    isChecking,
  }
}

// -------------------------------------------

// App.vue 使用示例
// <template>
//   <div id="app">
//     <router-view />
//   </div>
// </template>

// <script setup lang="ts">
// import { useLoginCheck } from '@/hooks/useLoginCheck'
//
// // 使用 Hook，自动监听登录状态变化
// useLoginCheck()
// </script>
