<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { deletePicture, getPictureVoById } from '@/api/PictureController.ts'
import { downloadImage, formatSize } from '@/utils'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { useRouter } from 'vue-router' // 引入 useRouter
import { DeleteOutlined, DownloadOutlined, EditOutlined } from '@ant-design/icons-vue'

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
</script>

<template>
  <div id="pictureManagePage">
    <a-row :gutter="[24, 24]" type="flex">
      <a-col :sm="24" :md="16" :xl="18" class="col-image">
        <a-card class="image-card" :bordered="false" title="图片预览">
          <div class="image-wrapper">
            <a-image :src="picture.url" class="main-image" style="height: 420px" />
          </div>
        </a-card>
      </a-col>

      <a-col :sm="24" :md="8" :xl="6" class="col-info">
        <a-card title="图片信息" class="info-card" :bordered="false">
          <div class="user-info">
            <a-avatar :size="46" :src="picture.user?.userAvatar" />
            <div class="user-meta">
              <div class="user-name">{{ picture.user?.userName }}</div>
              <div class="publish-time">发布于近期</div>
            </div>
          </div>

          <a-divider style="margin: 16px 0" />

          <a-descriptions :column="1" size="small" class="custom-descriptions">
            <a-descriptions-item label="名称">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>
            <a-descriptions-item label="简介">
              {{ picture.introduction ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="分类">
              {{ picture.category ?? '默认' }}
            </a-descriptions-item>
            <a-descriptions-item label="标签">
              <a-tag v-for="tag in picture.tags" :key="tag" color="blue">
                {{ tag }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="格式">
              {{ picture.picFormat ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="尺寸">
              {{ picture.picWidth ?? '-' }} x {{ picture.picHeight ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="大小">
              {{ formatSize(picture.picSize) }}
            </a-descriptions-item>
          </a-descriptions>

          <a-divider style="margin: 16px 0" />

          <div class="action-buttons">
            <a-button type="primary" size="large" block @click="doDownload">
              免费下载
              <template #icon>
                <DownloadOutlined />
              </template>
            </a-button>

            <div v-if="canEdit" class="edit-buttons">
              <a-button type="default" size="large" block @click="doEdit">
                编辑
                <template #icon>
                  <EditOutlined />
                </template>
              </a-button>
              <a-button danger size="large" block @click="doDelete">
                删除
                <template #icon>
                  <DeleteOutlined />
                </template>
              </a-button>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<style scoped>
#pictureManagePage {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px;
}

.custom-descriptions :deep(.ant-descriptions-item-content) {
  /* 强制内容为单行，并隐藏溢出部分 */
  overflow: hidden;
  white-space: nowrap;
}

/* --- 布局核心 --- */

/* 1. 设置 Col 为 flex 容器，使得内部的 Card 能占满高度 */
.col-image,
.col-info {
  display: flex;
  flex-direction: column;
}

/* 2. 右侧信息卡片：自然高度，它决定了左侧的高度 */
.info-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  min-width: 320px;
}

/* 3. 左侧图片卡片：跟随右侧高度 */
.image-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  flex: 1; /* 撑满 Col，高度会自动匹配右侧最该的兄弟元素 */
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止图片溢出圆角 */
}

/* 重写 Ant Design Card Body 样式，使其填满卡片 */
.image-card :deep(.ant-card-body) {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 强制图片自适应容器，但不超出容器 */
.image-wrapper :deep(.ant-image) {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* --- 细节样式 --- */

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-weight: 600;
  font-size: 16px;
  color: #333;
}

.publish-time {
  font-size: 12px;
  color: #888;
}

.action-buttons {
  margin-top: auto; /* 如果右侧内容很少，按钮也会贴在最下方 */
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.edit-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
</style>
