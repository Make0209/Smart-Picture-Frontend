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

    <!-- 上传前的按钮：清除、确认上传、编辑图片 -->
    <transition name="slide-down">
      <div v-if="selectedFile && !picture?.url" class="floating-button-group">
        <a-button
          class="action-button"
          :icon="h(DeleteOutlined)"
          @click="handleClear"
          :disabled="loading"
        >
          清除
        </a-button>
        <a-button
          class="action-button"
          type="primary"
          :icon="h(CloudUploadOutlined)"
          @click="handleConfirmUpload"
          :loading="loading"
        >
          确认上传
        </a-button>
        <a-button class="action-button" :icon="h(EditOutlined)" @click="doEditPicture">
          编辑图片
        </a-button>
      </div>
    </transition>

    <!-- 上传后的按钮：AI扩图 -->
    <transition name="slide-down">
      <div v-if="picture?.url && !selectedFile" class="floating-button-group">
        <a-button
          class="action-button"
          type="primary"
          :icon="h(FullscreenOutlined)"
          @click="doImagePainting"
        >
          AI 扩图
        </a-button>
      </div>
    </transition>

    <!-- 图片编辑组件 -->
    <ImageCropper
      ref="imageCropperRef"
      :imageUrl="previewUrl"
      :picture="picture"
      :spaceId="spaceId"
      :space="space"
      :onSuccess="onEditSuccess"
    />

    <!-- AI扩图组件 -->
    <ImageOutPainting
      ref="imageOutPaintingRef"
      :picture="picture"
      :spaceId="spaceId"
      :onSuccess="onEditSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { h, ref, watch, watchEffect } from 'vue'
import {
  PlusOutlined,
  LoadingOutlined,
  EditOutlined,
  FullscreenOutlined,
  DeleteOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { UploadProps } from 'ant-design-vue'
import { uploadPicture } from '@/api/PictureController.ts'
import ImageCropper from '@/components/ImageCropper.vue'
import ImageOutPainting from '@/components/ImageOutPainting.vue'
import { getSpaceVoById } from '@/api/SpaceController.ts'

const loading = ref<boolean>(false)
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string>('')

interface Props {
  picture?: API.PictureVO
  spaceId?: number | undefined
  onSuccess?: (newPicture: API.PictureVO) => void
}
const props = defineProps<Props>()

// 监听 picture 的变化，清空本地预览状态
watch(
  () => props.picture,
  (newPicture) => {
    if (newPicture?.url) {
      selectedFile.value = null
      previewUrl.value = ''
    }
  },
  { immediate: true },
)

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp'
  if (!isJpgOrPng) {
    message.error('不支持的图片格式！')
  }
  const isLt3M = file.size / 1024 / 1024 < 3
  if (!isLt3M) {
    message.error('不能上传超过 3M 的图片！')
  }
  return isJpgOrPng && isLt3M
}

const handleChange = (info: any) => {
  const file = info.file.originFileObj || info.file
  if (!file) return

  const isJpgOrPng =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp'
  const isLt3M = file.size / 1024 / 1024 < 3

  if (isJpgOrPng && isLt3M) {
    selectedFile.value = file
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
    const params: API.uploadPictureParams = {
      id: props.picture?.id,
      spaceId: props.spaceId,
    }

    const res = await uploadPicture(params, selectedFile.value)

    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      selectedFile.value = null
      previewUrl.value = ''
      props.onSuccess?.(res.data.data)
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

// 图片编辑
const imageCropperRef = ref()
const doEditPicture = () => {
  if (!previewUrl.value) {
    message.warning('请先选择图片')
    return
  }
  if (imageCropperRef.value) {
    imageCropperRef.value.openModal()
  }
}

// AI 扩图
const imageOutPaintingRef = ref()
const doImagePainting = () => {
  if (!props.picture?.id) {
    message.warning('图片信息不存在')
    return
  }
  if (imageOutPaintingRef.value) {
    imageOutPaintingRef.value.openModal()
  }
}

// 编辑/扩图成功回调
const onEditSuccess = (newPicture: API.PictureVO) => {
  props.onSuccess?.(newPicture)
}

const space = ref<API.SpaceVO>()

// 获取空间信息
const fetchSpace = async () => {
  // 获取数据
  if (spaceId.value) {
    const res = await getSpaceVoById({
      id: spaceId.value,
    })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    }
  }
}

watchEffect(() => {
  fetchSpace()
})
</script>

<style scoped>
.picture-upload-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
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

/* 悬浮按钮组 */
.floating-button-group {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  justify-content: center;
  width: auto;
  max-width: calc(100% - 24px);
  z-index: 10;
}

/* 统一按钮样式 */
.action-button {
  min-width: 110px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.action-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 向下滑动动画 */
.slide-down-enter-from {
  opacity: 0;
  transform: translate(-50%, -20px);
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.slide-down-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}

.slide-down-enter-to,
.slide-down-leave-from {
  transform: translateX(-50%);
}
</style>
