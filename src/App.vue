<script setup lang="ts">
import BasicLayout from '@/layout/BasicLayout.vue'
import { health } from '@/api/mainController.ts'

health().then((response) => {
  console.log(response)
})
</script>

<template>
  <div class="app">
    <BasicLayout />
  </div>
</template>

<style scoped></style>
