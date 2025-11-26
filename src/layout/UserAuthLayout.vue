<!-- UserAuthLayout.vue - 用于登录注册的独立布局 -->
<script setup lang="ts">
// 这是一个简单的布局，只渲染内容，不包含 header 和 footer
</script>

<template>
  <div id="authLayout">
    <router-view />
  </div>
</template>

<style scoped>
#authLayout {
  min-height: 100vh;
  width: 100%;
}
</style>
