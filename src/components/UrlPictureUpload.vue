<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { uploadPictureByUrl } from '@/api/PictureController.ts'

// ✅ 正确定义 props
interface Props {
  picture?: API.PictureVO
}

const props = withDefaults(defineProps<Props>(), {
  picture: undefined,
})

// ✅ 定义 emits
const emit = defineEmits<{
  success: [picture: API.PictureVO]
}>()

const loading = ref<boolean>(false)
const fileUrl = ref<string>('')

/**
 * 上传
 */
const handleUpload = async () => {
  // 验证 URL
  if (!fileUrl.value || !fileUrl.value.trim()) {
    message.warning('请输入图片 URL')
    return
  }

  // URL 格式验证
  try {
    new URL(fileUrl.value)
  } catch (e) {
    message.error('请输入有效的 URL 地址')
    return
  }

  loading.value = true
  try {
    // ✅ 修复：字段名改为 url
    const params: API.PictureUploadDTO = {
      url: fileUrl.value,
    }

    // 如果是编辑模式，传入 id
    if (props.picture?.id) {
      params.id = props.picture.id
    }

    const res = await uploadPictureByUrl(params)

    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      // ✅ 修复：使用 emit 传递给父组件
      emit('success', res.data.data)
      // 清空输入框
      fileUrl.value = ''
    } else {
      message.error('图片上传失败，' + res.data.message)
    }
  } catch (error: any) {
    console.error('图片上传失败:', error)
    message.error('图片上传失败：' + (error.message || '网络错误'))
  } finally {
    loading.value = false
  }
}

// 按 Enter 键提交
const handleKeyPress = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleUpload()
  }
}
</script>

<template>
  <div class="url-picture-upload">
    <a-input-group compact style="margin-bottom: 16px">
      <a-input
        v-model:value="fileUrl"
        style="width: calc(100% - 120px)"
        placeholder="请输入图片 URL（支持 http:// 或 https://）"
        @keypress="handleKeyPress"
        :disabled="loading"
      />
      <a-button type="primary" :loading="loading" @click="handleUpload" style="width: 120px">
        {{ loading ? '上传中' : '提交' }}
      </a-button>
    </a-input-group>

    <!-- ✅ 修复：使用 props.picture -->
    <div v-if="props.picture?.url" class="preview-container">
      <p class="preview-label">当前图片：</p>
      <img :src="props.picture.url" alt="预览图片" class="preview-image" />
    </div>
  </div>
</template>

<style scoped>
.url-picture-upload {
  width: 100%;
}

.preview-container {
  margin-top: 16px;
  text-align: center;
}

.preview-label {
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.65);
  font-size: 14px;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  object-fit: contain;
}
</style>
