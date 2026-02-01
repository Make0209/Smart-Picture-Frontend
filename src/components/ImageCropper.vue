<template>
  <a-modal
    class="image-cropper"
    v-model:visible="visible"
    title="编辑图片"
    :footer="false"
    @cancel="closeModal"
    :width="800"
    :destroyOnClose="true"
  >
    <div v-if="visible && currentImageUrl" class="cropper-wrapper">
      <vue-cropper
        ref="cropperRef"
        :img="currentImageUrl"
        :autoCrop="true"
        :fixedBox="false"
        :centerBox="true"
        :canMoveBox="true"
        :canMove="true"
        :info="true"
        :autoCropWidth="300"
        :autoCropHeight="300"
        outputType="png"
        :full="false"
        :high="true"
      />
    </div>

    <div style="margin-bottom: 16px" />

    <!-- 图片操作 -->
    <div class="image-cropper-actions">
      <a-space>
        <a-button @click="rotateLeft">向左旋转</a-button>
        <a-button @click="rotateRight">向右旋转</a-button>
        <a-button @click="changeScale(1)">放大</a-button>
        <a-button @click="changeScale(-1)">缩小</a-button>
        <a-button type="primary" :loading="loading" @click="handleConfirm"> 确认 </a-button>
      </a-space>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { message } from 'ant-design-vue'
import { uploadPicture } from '@/api/PictureController.ts'
import 'vue-cropper/dist/index.css'
import { VueCropper } from 'vue-cropper'

interface Props {
  imageUrl?: string
  picture?: API.PictureVO
  spaceId?: string | number
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()

// 编辑器组件的引用
const cropperRef = ref()

// 当前要编辑的图片URL
const currentImageUrl = ref<string>('')

// 向左旋转
const rotateLeft = () => {
  if (cropperRef.value) {
    cropperRef.value.rotateLeft()
  }
}

// 向右旋转
const rotateRight = () => {
  if (cropperRef.value) {
    cropperRef.value.rotateRight()
  }
}

// 缩放
const changeScale = (num: number) => {
  if (cropperRef.value) {
    cropperRef.value.changeScale(num)
  }
}

// 是否可见
const visible = ref(false)

// 打开弹窗
const openModal = () => {
  console.log('Opening modal')
  console.log('imageUrl:', props.imageUrl)
  console.log('picture.url:', props.picture?.url)

  // 获取图片URL
  const imgUrl = props.imageUrl || props.picture?.url || ''

  if (!imgUrl) {
    message.error('图片地址不存在')
    return
  }

  console.log('Using image URL:', imgUrl.substring(0, 100) + '...')

  // 设置图片URL
  currentImageUrl.value = imgUrl

  // 打开弹窗
  visible.value = true

  // 确保cropper渲染后刷新
  nextTick(() => {
    setTimeout(() => {
      if (cropperRef.value) {
        try {
          console.log('Refreshing cropper')
          cropperRef.value.refresh()
        } catch (error) {
          console.error('Error refreshing cropper:', error)
        }
      }
    }, 300)
  })
}

// 关闭弹窗
const closeModal = () => {
  visible.value = false
  // 延迟清空，避免关闭动画时出现闪烁
  setTimeout(() => {
    currentImageUrl.value = ''
  }, 300)
}

// 暴露函数给父组件
defineExpose({
  openModal,
})

const loading = ref<boolean>(false)

// 确认裁剪
const handleConfirm = () => {
  if (!cropperRef.value) {
    message.error('编辑器未初始化')
    return
  }

  try {
    cropperRef.value.getCropBlob((blob: Blob) => {
      if (!blob) {
        message.error('获取图片失败')
        return
      }

      console.log('Got blob, size:', blob.size)

      const fileName = (props.picture?.name || 'image') + '.png'
      const file = new File([blob], fileName, { type: blob.type })
      // 上传图片
      handleUpload({ file })
    })
  } catch (error) {
    console.error('Error getting crop blob:', error)
    message.error('裁剪失败：' + error)
  }
}

/**
 * 上传
 */
const handleUpload = async ({ file }: any) => {
  loading.value = true
  try {
    const params: API.PictureUploadDTO = props.picture ? { id: props.picture.id as any } : {}
    params.spaceId = props.spaceId as any

    console.log('Uploading with params:', params)

    const res = await uploadPicture(params, file)

    if (res.data.code === 0 && res.data.data) {
      message.success('图片编辑成功')
      props.onSuccess?.(res.data.data)
      closeModal()
    } else {
      message.error('图片上传失败，' + res.data.message)
    }
  } catch (error) {
    console.error('上传错误:', error)
    message.error('接口请求异常')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.image-cropper {
  text-align: center;
}

.cropper-wrapper {
  width: 100%;
  height: 500px;
  margin-bottom: 16px;
  background: #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cropper-wrapper :deep(.vue-cropper) {
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
}

.image-cropper-actions {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}
</style>
