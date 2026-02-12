// useLoginCheck.ts
import { onUnmounted, ref, watch } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { health } from '@/api/MainController.ts'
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
        stopHealthCheck()
        await loginUserStore.logout() // 清空本地和后端登录状态

        message.warning('登录已过期，请重新登录')
        // 跳转到主页并刷新页面
        window.location.href = '/'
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
    if (intervalId.value) return

    intervalId.value = setInterval(
      () => {
        checkLoginStatus()
      },
      2 * 60 * 1000,
    )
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
      if (newUserName && newUserName !== '未登录') {
        startHealthCheck()
      } else {
        stopHealthCheck()
      }
    },
    { immediate: true }, // 立即执行一次检查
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
