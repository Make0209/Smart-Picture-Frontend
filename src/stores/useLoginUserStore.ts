// useLoginUserStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getLoginUser } from '@/api/UserController.ts'

export const useLoginUserStore = defineStore('loginUser', () => {
  const loginUser = ref<API.UserLoginVO>({
    userName: '未登录',
  })

  /**
   * 获取当前登录用户
   */
  async function fetchLoginUser() {
    const res = await getLoginUser()
    if (res.data.code === 0 && res.data.data) {
      loginUser.value = res.data.data
    }
  }

  function setLoginUser(newLoginUser: any) {
    loginUser.value = newLoginUser
    // 保存 token 到 localStorage
    if (newLoginUser.token) {
      localStorage.setItem('token', newLoginUser.token)
    }
  }

  /**
   * 退出登录
   */
  function logout() {
    loginUser.value = { userName: '未登录' }
    localStorage.removeItem('token')
  }

  return { loginUser, setLoginUser, fetchLoginUser, logout }
})
