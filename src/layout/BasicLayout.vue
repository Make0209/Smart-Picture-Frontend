<template>
  <div id="basicLayout">
    <a-layout style="min-height: 100vh">
      <!-- 顶部 Header -->
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>

      <!-- 嵌套 Layout：包含 Sider 和 Content -->
      <a-layout>
        <!-- 侧边栏（固定定位） -->
        <GlobalSider ref="siderRef" />

        <!-- 主内容区 -->
        <a-layout-content :style="contentStyle" class="content">
          <router-view />
        </a-layout-content>
      </a-layout>

      <!-- 底部 Footer -->

      <a-layout-footer class="footer">
        <div class="footer-content">
          <a href="https://gitee.com/kefanM" target="_blank" class="footer-link">
            云图库 by可凡
          </a>
          <span class="divider">|</span>
          <span class="备案号"> 备案号：蒙ICP备2026001194号</span>
        </div>
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalSider from '@/components/GlobalSider.vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'

const loginUserStore = useLoginUserStore()
const siderRef = ref()
const siderCollapsed = ref(false)

// 监听侧边栏收起状态的变化
watchEffect(() => {
  if (siderRef.value?.collapsed !== undefined) {
    siderCollapsed.value = siderRef.value.collapsed
  }
})

// 动态计算内容区的样式
const contentStyle = computed(() => {
  if (!loginUserStore.loginUser.id) {
    // 未登录时，没有侧边栏
    return {
      marginLeft: '0px',
      transition: 'margin-left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    }
  }

  // 已登录时，根据侧边栏状态调整左边距
  return {
    marginLeft: siderCollapsed.value ? '45px' : '150px',
    transition: 'margin-left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  }
})
</script>

<style scoped>
#basicLayout .footer {
  padding: 16px;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  text-align: center;
  transition:
    background-color 0.3s,
    color 0.3s;
  z-index: 999;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
}

#basicLayout .content {
  margin-bottom: 45px;
  padding: 20px;
  transition:
    background-color 0.3s,
    color 0.3s;
  min-height: calc(100vh - 45px - 45px);
}

#basicLayout .header {
  padding-inline: 20px;
  margin-bottom: 0;
  color: unset;
  transition:
    background-color 0.3s,
    color 0.3s;
  position: sticky;
  top: 0;
  z-index: 100;
}
</style>
