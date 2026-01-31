<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { deletePicture, getPictureVoById } from '@/api/PictureController.ts'
import { downloadImage } from '@/utils'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { useRouter } from 'vue-router' // 引入 useRouter
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import ShareModal from '@/components/ShareModal.vue' // 确保路径正确

const props = defineProps<{
  id: string | number
}>()

const router = useRouter() // 获取路由实例
const picture = ref<API.PictureVO>({})
const loginUserStore = useLoginUserStore()

// 获取图片详情
const fetchPictureDetail = async () => {
  try {
    const res = await getPictureVoById(<API.getPictureVOByIdParams>{
      id: props.id,
    })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
    } else {
      message.error('获取图片详情失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取图片详情失败：' + e.message)
  }
}

// 页面加载时检查登录和获取数据
onMounted(() => {
  const loginUser = loginUserStore.loginUser
  // 校验登录状态
  if (!loginUser.id) {
    message.error('请先登录')
    // 跳转到登录页 (假设登录页路径为 /user/login，根据实际情况调整)
    router.push('/user/login')
    return
  }
  fetchPictureDetail()
})

// 是否具有编辑权限
const canEdit = computed(() => {
  const loginUser = loginUserStore.loginUser
  if (!loginUser.id) {
    return false
  }
  const user = picture.value.user || {}
  return loginUser.id === user.id || loginUser.userRole === 'admin'
})

// 编辑
const doEdit = () => {
  router.push('/user/add_picture?id=' + picture.value.id)
}

// 删除
const doDelete = async () => {
  const id = picture.value.id
  if (!id) {
    return
  }
  try {
    const res = await deletePicture({ id })
    if (res.data.code === 0) {
      message.success('删除成功')
      // 删除成功后跳转到主页 (使用 replace 防止用户点回退键又回到该页)
      router.back()
    } else {
      message.error('删除失败')
      // 失败时不跳转，保留在当前页
    }
  } catch (e: any) {
    message.error('删除失败：' + e.message)
  }
}

// 处理下载
const doDownload = () => {
  downloadImage(picture.value.url)
}

function toHexColor(input: string): string {
  const colorValue = input.startsWith('0x') ? input.slice(2) : input
  const hexColor = parseInt(colorValue, 16).toString(16).padStart(6, '0')
  return `#${hexColor}`
}
// 分享弹窗引用
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()

// 分享
// 修改后的 doShare，不再接收参数，直接使用外部定义的 picture 变量
const doShare = () => {
  if (!picture.value.id) {
    message.error('图片信息加载中，请稍后')
    return
  }
  // 设置分享链接
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.value.id}`

  // 检查 ref 是否绑定成功并打开
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  } else {
    console.error('分享弹窗实例未加载')
  }
}
</script>

<template>
  <div id="pictureManagePage">
    <a-row :gutter="[24, 24]" type="flex" align="stretch">
      <a-col :xs="24" :md="16" :xl="18" class="col-left">
        <div class="image-display-container">
          <a-image :src="picture.url" class="main-image-component" :preview="true" />
        </div>
      </a-col>

      <a-col :xs="24" :md="8" :xl="6" class="col-right">
        <a-card class="info-card" :bordered="false">
          <div class="user-section">
            <a-avatar :size="44" :src="picture.user?.userAvatar" />
            <div class="user-meta">
              <div class="user-name">{{ picture.user?.userName || '未知用户' }}</div>
              <div class="publish-time">发布于近期</div>
            </div>
          </div>

          <a-divider />

          <a-descriptions :column="1" size="small">
            <a-descriptions-item label="名称">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>

            <a-descriptions-item label="简介">
              <div class="intro-content">{{ picture.introduction ?? '暂无图片描述' }}</div>
            </a-descriptions-item>

            <a-descriptions-item label="分类">
              <a-tag color="green">{{ picture.category ?? '默认' }}</a-tag>
            </a-descriptions-item>

            <a-descriptions-item label="标签">
              <a-space wrap :size="4">
                <a-tag v-for="tag in picture.tags" :key="tag">{{ tag }}</a-tag>
              </a-space>
            </a-descriptions-item>

            <a-descriptions-item label="规格">
              {{ picture.picFormat }} · {{ picture.picWidth }}x{{ picture.picHeight }}
            </a-descriptions-item>

            <a-descriptions-item label="主色">
              <div class="color-row">
                {{ picture.picColor }}
                <div
                  v-if="picture.picColor"
                  class="color-dot"
                  :style="{ backgroundColor: toHexColor(picture.picColor) }"
                />
              </div>
            </a-descriptions-item>
          </a-descriptions>

          <a-divider />

          <div class="action-group">
            <a-button type="primary" size="large" block class="major-btn" @click="doDownload">
              <template #icon><DownloadOutlined /></template>
              免费下载
            </a-button>

            <div class="minor-ops">
              <a-button class="op-btn" @click="doShare">
                <template #icon><ShareAltOutlined /></template>
                分享
              </a-button>

              <template v-if="canEdit">
                <a-button class="op-btn" @click="doEdit">
                  <template #icon><EditOutlined /></template>
                  编辑
                </a-button>
                <a-popconfirm title="确定删除？" @confirm="doDelete">
                  <a-button class="op-btn" danger ghost>
                    <template #icon><DeleteOutlined /></template>
                    删除
                  </a-button>
                </a-popconfirm>
              </template>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<style scoped>
#pictureManagePage {
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px;
}

/* --- 左侧展示区样式 (增强边框与阴影) --- */
.col-left {
  display: flex;
  flex-direction: column;
}

.image-display-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  /* 调整为更明显的兼容性边框色 */
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: 12px;
  background: transparent;
  padding: 24px;
  box-sizing: border-box;
  overflow: hidden;
  /* 添加柔和的阴影，增强立体感 */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

/* 悬停时边框稍微变深，增加交互感 */
.image-display-container:hover {
  border-color: rgba(128, 128, 128, 0.4);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
}

.image-display-container :deep(.ant-image) {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-display-container :deep(.ant-image-img) {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
  display: block;
}

/* --- 右侧用户信息排列 --- */
.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.user-name {
  font-weight: 600;
  font-size: 15px;
}

.publish-time {
  font-size: 12px;
  color: #999;
}

/* --- 简介与属性 --- */
.intro-content {
  color: #666;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
}

.info-card {
  height: 100%;
  border-radius: 12px;
}

/* --- 按钮对齐与布局 (保持不动) --- */
.action-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.major-btn {
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-weight: 600;
}

.minor-ops {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 10px;
}

.op-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 8px;
  gap: 6px;
}

.op-btn :deep(span) {
  display: inline-flex;
  align-items: center;
}

.op-btn :deep(.anticon) {
  font-size: 16px;
  line-height: 1;
}

.color-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.color-dot {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

/* 深色模式特定微调 */
:where(.dark) .image-display-container {
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}
</style>
