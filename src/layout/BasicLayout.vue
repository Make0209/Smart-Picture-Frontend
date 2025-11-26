<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue'
</script>

<template>
  <div id="basicLayout">
    <a-layout style="min-height: 100vh">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>
      <a-layout-content class="content">
        <!-- 这里渲染需要 header/footer 的子路由 -->
        <router-view />
      </a-layout-content>
      <a-layout-footer class="footer">
        <a href="https://gitee.com/kefanM" target="_blank">云图库 by可凡</a>
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<style scoped>
#basicLayout .footer {
  padding: 16px;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  text-align: center;
  transition: background-color 0.3s, color 0.3s;
}

#basicLayout .content {
  margin-bottom: 28px;
  padding: 20px;
  transition: background-color 0.3s, color 0.3s;
}

#basicLayout .header {
  padding-inline: 20px;
  margin-bottom: 16px;
  color: unset;
  transition: background-color 0.3s, color 0.3s;
}
</style>
