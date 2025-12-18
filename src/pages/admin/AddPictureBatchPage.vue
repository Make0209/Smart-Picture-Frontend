<script setup lang="ts">
import { message } from 'ant-design-vue'
import { uploadPictureByBatch } from '@/api/PictureController.ts'
import { reactive, ref } from 'vue'
import router from '@/router'

// 1. 定义事件，告诉父组件"我完成了"
const emit = defineEmits(['onSuccess'])

const formData = reactive<API.PictureUploadByBatchDTO>({
  count: 10,
})
const loading = ref(false)

const handleSubmit = async (values: any) => {
  loading.value = true
  const res = await uploadPictureByBatch({
    ...formData,
  })
  if (res.data.code === 0 && res.data.data) {
    message.success(`创建成功，共 ${res.data.data} 条`)
    await router.push({ path: '/' })
    emit('onSuccess')
  } else {
    message.error('创建失败，' + res.data.message)
  }
  loading.value = false
}
</script>

<template>
  <div id="addPictureBatchPage">
    <a-form layout="vertical" :model="formData" @finish="handleSubmit">
      <a-form-item label="关键词" name="searchText">
        <a-input v-model:value="formData.searchText" placeholder="请输入关键词" />
      </a-form-item>
      <a-form-item label="抓取数量" name="count">
        <a-input-number
          v-model:value="formData.count"
          placeholder="请输入数量"
          style="min-width: 180px"
          :min="1"
          :max="30"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="名称前缀" name="namePrefix">
        <a-input v-model:value="formData.namePrefix" placeholder="请输入名称前缀，会自动补充序号" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" html-type="submit" style="width: 100%" :loading="loading">
          执行任务
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<style scoped></style>
