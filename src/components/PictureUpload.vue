<template>
  <div class="picture-upload-container">
    <div class="picture-upload">
      <a-upload
        list-type="picture-card"
        :show-upload-list="false"
        :custom-request="() => {}"
        :before-upload="beforeUpload"
        @change="handleChange"
        :disabled="loading || !!picture?.url"
      >
        <img v-if="previewUrl || picture?.url" :src="previewUrl || picture?.url" alt="avatar" />
        <div v-else class="upload-placeholder">
          <loading-outlined v-if="loading"></loading-outlined>
          <plus-outlined v-else></plus-outlined>
          <div class="ant-upload-text">点击或拖拽上传图片</div>
        </div>
      </a-upload>
    </div>

    <!-- 按钮区域：固定占位，内部按钮显隐带过渡 -->
    <!-- 悬浮按钮层 -->
    <transition name="slide-down">
      <div v-if="selectedFile" class="floating-button-group">
        <a-button @click="handleClear" :disabled="loading" style="flex: 1"> 清除 </a-button>
        <a-button type="primary" @click="handleConfirmUpload" :loading="loading" style="flex: 1">
          确认上传
        </a-button>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { PlusOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { UploadProps } from 'ant-design-vue'
import { uploadPicture } from '@/api/PictureController.ts'

const loading = ref<boolean>(false)
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string>('')

interface Props {
  picture?: API.PictureVO
  spaceId?: number | undefined
  onSuccess?: (newPicture: API.PictureVO) => void
}
const props = defineProps<Props>()

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp'
  if (!isJpgOrPng) {
    message.error('不支持的图片格式！')
  }
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    message.error('不能上传超过 2M 的图片！')
  }
  return isJpgOrPng && isLt2M
}

const handleChange = (info: any) => {
  const file = info.file.originFileObj || info.file
  if (!file) return

  // 先进行验证
  const isJpgOrPng =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (isJpgOrPng && isLt2M) {
    selectedFile.value = file
    // 创建预览 URL
    const reader = new FileReader()
    reader.onload = (e) => {
      previewUrl.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const handleClear = () => {
  selectedFile.value = null
  previewUrl.value = ''
  message.info('已清除选择')
}

const handleConfirmUpload = async () => {
  if (!selectedFile.value) {
    message.warning('请先选择图片')
    return
  }

  loading.value = true
  try {
    // 构造后端需要的 params（根据你的后端定义，可能 id/spaceId 是通过 query 传，也可能是 DTO 传）
    // 如果后端 @RequestPart("data") 已经包含了这些，这里传空对象即可
    const params: API.uploadPictureParams = {
      id: props.picture?.id,
      spaceId: props.spaceId,
    }

    // 传入文件对象
    const res = await uploadPicture(params, selectedFile.value)

    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      props.onSuccess?.(res.data.data)
      selectedFile.value = null
      previewUrl.value = ''
    } else {
      message.error('图片上传失败，' + res.data.message)
    }
  } catch (error) {
    console.error(error)
    message.error('图片上传失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.picture-upload-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative; /* ⭐ 关键 */
}

.picture-upload {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.picture-upload :deep(.ant-upload) {
  width: 100% !important;
  height: 100% !important;
  min-height: 152px;
  min-width: 152px;
  background-color: transparent !important;
  border: none !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.picture-upload img {
  max-width: 300px;
  max-height: 300px;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
  cursor: default;
}

.picture-upload :deep(.ant-upload.ant-upload-disabled) {
  cursor: not-allowed;
  opacity: 1;
}

.picture-upload :deep(.ant-upload.ant-upload-disabled:hover) {
  border-color: transparent;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.upload-placeholder i {
  font-size: 32px;
  color: #999;
}

.upload-placeholder .ant-upload-text {
  margin-top: 8px;
  color: #666;
  font-size: 14px;
}

/* 悬浮按钮组（不占文档流） */
.floating-button-group {
  position: absolute;
  left: 50%;
  bottom: 12px; /* 距离容器底部 */
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  width: 360px;
  max-width: calc(100% - 24px);
  z-index: 10;
}

/* ---------------- 新增：按钮占位容器 ---------------- */
.button-box {
  /* 固定高度用于占位，避免按钮显隐导致整体高度变化 */
  height: 56px; /* 可根据按钮高度微调 */
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center; /* 居中按钮组 */
  overflow: hidden; /* 隐藏过渡动画期间的溢出 */
  width: 100%;
}

/* 按钮组样式 - 居中并限制最大宽度 */
.button-group {
  display: flex;
  gap: 12px;
  width: 360px; /* 按钮组固定宽度，内部按钮 flex:1 平分 */
  max-width: 100%;
  align-items: center;
}

/* ------------------- 向下滑动动画 ------------------- */
.slide-down-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
