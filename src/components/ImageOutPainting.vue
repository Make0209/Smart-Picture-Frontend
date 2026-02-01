<template>
  <a-modal
    class="image-out-painting"
    v-model:visible="visible"
    title="AI 扩图"
    :footer="false"
    @cancel="closeModal"
    :width="900"
  >
    <a-row :gutter="16">
      <a-col :span="12">
        <h4>原始图片</h4>
        <div class="image-container">
          <img :src="picture?.url" :alt="picture?.name" />
        </div>
      </a-col>
      <a-col :span="12">
        <h4>扩图结果</h4>
        <div class="image-container">
          <img v-if="resultImageUrl" :src="resultImageUrl" :alt="picture?.name" />
          <div v-else class="placeholder">
            <a-empty description="点击生成图片查看结果" />
          </div>
        </div>
      </a-col>
    </a-row>

    <div style="margin-top: 24px" />

    <a-flex gap="16" justify="center">
      <a-button type="primary" :loading="!!taskId" ghost @click="createTask"> 生成图片 </a-button>
      <a-button type="primary" v-if="resultImageUrl" :loading="uploadLoading" @click="handleUpload">
        应用结果
      </a-button>
    </a-flex>
  </a-modal>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import {
  createPictureOutPaintingTask,
  getOutPaintingTaskResult,
  uploadPictureByUrl,
} from '@/api/PictureController.ts'
import { message } from 'ant-design-vue'

interface Props {
  picture?: API.PictureVO
  spaceId?: number
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()

// 是否可见
const visible = ref(false)

// 打开弹窗
const openModal = () => {
  visible.value = true
  // 重置状态
  resultImageUrl.value = undefined
  clearPolling()
}

// 关闭弹窗
const closeModal = () => {
  visible.value = false
  clearPolling()
}

// 暴露函数给父组件
defineExpose({
  openModal,
})

const resultImageUrl = ref<string>()

// 任务 id
let taskId = ref<string>()

/**
 * 创建任务
 */
const createTask = async () => {
  if (!props.picture?.id) {
    message.error('图片信息不存在')
    return
  }

  try {
    const res = await createPictureOutPaintingTask({
      pictureId: props.picture.id,
      parameters: {
        xScale: 2,
        yScale: 2,
      },
    })

    if (res.data.code === 0 && res.data.data) {
      message.success('创建任务成功，请耐心等待，不要退出界面')
      console.log('Task ID:', res.data.data.output.taskId)
      taskId.value = res.data.data.output.taskId
      startPolling()
    } else {
      message.error('创建任务失败，' + res.data.message)
    }
  } catch (error) {
    console.error('创建任务失败:', error)
    message.error('创建任务失败，请稍后重试')
  }
}

// 轮询定时器
let pollingTimer: NodeJS.Timeout | null = null

// 清理轮询定时器
const clearPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
    taskId.value = undefined
  }
}

// 开始轮询
const startPolling = () => {
  if (!taskId.value) return

  pollingTimer = setInterval(async () => {
    try {
      const res = await getOutPaintingTaskResult({
        taskId: taskId.value!,
      })

      if (res.data.code === 0 && res.data.data) {
        const taskResult = res.data.data.output

        if (taskResult.taskStatus === 'SUCCEEDED') {
          message.success('扩图任务成功')
          resultImageUrl.value = taskResult.outputImageUrl
          clearPolling()
        } else if (taskResult.taskStatus === 'FAILED') {
          message.error('扩图任务失败: ' + (taskResult.message || '未知错误'))
          clearPolling()
        }
        // PENDING, RUNNING 等状态继续轮询
      }
    } catch (error) {
      console.error('轮询任务状态失败', error)
      message.error('检测任务状态失败，请稍后重试')
      clearPolling()
    }
  }, 3000) // 每隔 3 秒轮询一次
}

// 清理定时器，避免内存泄漏
onUnmounted(() => {
  clearPolling()
})

const uploadLoading = ref<boolean>(false)

const handleUpload = async () => {
  if (!resultImageUrl.value) {
    message.error('没有可用的扩图结果')
    return
  }

  uploadLoading.value = true
  try {
    // 根据 API.PictureUploadDTO 定义：应该是 url 而不是 fileUrl
    const params: API.PictureUploadDTO = {
      url: resultImageUrl.value, // 修复此处：fileUrl -> url
      spaceId: props.spaceId,
    }

    if (props.picture?.id) {
      params.id = props.picture.id
    }

    const res = await uploadPictureByUrl(params)

    if (res.data.code === 0 && res.data.data) {
      message.success('图片应用成功')
      props.onSuccess?.(res.data.data)
      closeModal()
    } else {
      message.error('操作失败，' + res.data.message)
    }
  } catch (error) {
    console.error('上传失败:', error)
    message.error('图片应用失败，请检查网络或参数')
  } finally {
    uploadLoading.value = false
  }
}
</script>

<style scoped>
.image-out-painting {
  text-align: center;
}

.image-container {
  width: 100%;
  height: 300px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #fafafa;
}

.image-container img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

h4 {
  margin-bottom: 12px;
  font-weight: 600;
  color: #333;
}
</style>
