<template>
  <div class="picture-list-wrapper">
    <div v-if="loading" class="loading-state">
      <a-spin size="large" />
    </div>

    <div v-else class="list-wrapper">
      <TransitionGroup name="list-card-fade" tag="div" class="list-row-container" appear>
        <div
          v-for="(picture, index) in dataList"
          :key="picture.id"
          class="picture-col-item"
          :style="{ '--delay-order': index }"
        >
          <a-card hoverable class="custom-card" :body-style="{ padding: '12px' }">
            <template #cover>
              <div class="card-img-container" @click="doClickPicture(picture)">
                <img
                  class="card-cover-img"
                  :alt="picture.name"
                  :src="picture.thumbnailUrl ?? picture.url"
                  loading="lazy"
                />
                <div class="card-mask">
                  <span class="mask-text">查看详情</span>
                </div>
              </div>
            </template>

            <div class="card-info">
              <div class="card-header" @click="doClickPicture(picture)">
                <div class="title" :title="picture.name">{{ picture.name }}</div>
              </div>

              <div class="tags-row">
                <a-tag color="green" style="margin-right: 8px">
                  {{ picture.category ?? '默认' }}
                </a-tag>
                <div class="tags-scroll">
                  <a-tag v-for="tag in picture.tags" :key="tag">
                    {{ tag }}
                  </a-tag>
                </div>
              </div>

              <div class="action-row">
                <div class="action-item" @click="(e) => doShare(picture, e)">
                  <a-tooltip title="分享">
                    <share-alt-outlined />
                  </a-tooltip>
                </div>

                <div class="action-item" @click="(e) => doSearch(picture, e)">
                  <a-tooltip title="以图搜图">
                    <search-outlined />
                  </a-tooltip>
                </div>

                <div class="action-item" @click="(e) => doEdit(picture, e)" v-if="canEdit">
                  <a-tooltip title="编辑">
                    <edit-outlined />
                  </a-tooltip>
                </div>

                <div class="action-item" @click="(e) => e.stopPropagation()" v-if="canDelete">
                  <a-popconfirm
                    title="确定删除这张图片吗？"
                    ok-text="是"
                    cancel-text="否"
                    @confirm="(e) => doDelete(picture, e)"
                    @cancel="(e) => e?.stopPropagation()"
                  >
                    <a-tooltip title="删除">
                      <delete-outlined class="delete-icon" />
                    </a-tooltip>
                  </a-popconfirm>
                </div>
              </div>
            </div>
          </a-card>
        </div>
      </TransitionGroup>

      <a-empty v-if="!loading && (!dataList || dataList.length === 0)" description="暂无图片" />
    </div>

    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { deletePicture } from '@/api/PictureController.ts'
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import ShareModal from '@/components/ShareModal.vue'
import { ref } from 'vue'

interface Props {
  dataList?: API.PictureVO[]
  loading?: boolean
  showOp?: boolean
  onReload?: () => void
  canEdit?: boolean
  canDelete?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  dataList: () => [],
  loading: false,
  showOp: false,
  canEdit: false,
  canDelete: false,
})

const router = useRouter()

// 跳转至图片详情
const doClickPicture = (picture: API.PictureVO) => {
  router.push({
    path: `/picture/${picture.id}`,
  })
}

// 编辑
const doEdit = (picture: API.PictureVO, e: Event) => {
  e.stopPropagation()
  router.push({
    path: '/user/add_picture',
    query: {
      id: picture.id,
      spaceId: picture.spaceId,
    },
  })
}

// 删除
const doDelete = async (picture: API.PictureVO, e?: Event) => {
  e?.stopPropagation()
  const id = picture.id
  if (!id) return

  const res = await deletePicture({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    props?.onReload && props.onReload()
  } else {
    message.error('删除失败')
  }
}

// 搜索
const doSearch = (picture: API.PictureVO, e: Event) => {
  e.stopPropagation()
  const spaceIdParam = picture.spaceId ? `&spaceId=${picture.spaceId}` : ''
  window.open(`/search_picture?pictureId=${picture.id}${spaceIdParam}`)
}

// 分享
const shareModalRef = ref()
const shareLink = ref<string>()
const doShare = (picture: API.PictureVO, e: Event) => {
  e.stopPropagation()
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.id}`
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}
</script>

<style scoped>
.picture-list-wrapper {
  min-height: 200px;
}

.loading-state {
  text-align: center;
  padding: 50px 0;
}

/* --- Grid 布局系统 --- */
.list-row-container {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -8px;
}

.picture-col-item {
  padding: 8px;
  box-sizing: border-box;
  width: 100%;
}

@media (min-width: 576px) {
  .picture-col-item {
    width: 50%;
  }
}
@media (min-width: 768px) {
  .picture-col-item {
    width: 33.33%;
  }
}
@media (min-width: 992px) {
  .picture-col-item {
    width: 25%;
  }
}
@media (min-width: 1200px) {
  .picture-col-item {
    width: 20%;
  }
}
@media (min-width: 1600px) {
  .picture-col-item {
    width: 16.66%;
  }
}

/* --- 卡片样式 --- */
.custom-card {
  border-radius: 8px;
  overflow: hidden;
  /* 移除固定的边框颜色，使用 CSS 变量或默认值以适配深色模式 */
  transition: all 0.3s;
}

.custom-card:hover {
  transform: translateY(-4px);
  /* 使用 rgba 阴影，在深色模式下不会太突兀 */
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

/* --- 图片区域 --- */
.card-img-container {
  height: 180px;
  position: relative;
  cursor: pointer;
  overflow: hidden;
  /* 移除固定背景色，适配深色模式 */
}

.card-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.custom-card:hover .card-cover-img {
  transform: scale(1.08);
}

.card-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.mask-text {
  color: #fff;
  font-size: 14px;
  padding: 4px 12px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 20px;
  backdrop-filter: blur(4px);
}

.custom-card:hover .card-mask {
  opacity: 1;
}

/* --- 卡片详情 --- */
.card-header {
  margin-bottom: 8px;
  cursor: pointer;
}

.title {
  font-size: 15px;
  font-weight: 500;
  /* 移除固定颜色 color: #333; 让它跟随主题色 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tags-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  height: 24px;
  overflow: hidden; /* 防止标签换行撑开高度 */
}

/* 标签横向滚动容器 */
.tags-scroll {
  display: flex;
  overflow: hidden;
  white-space: nowrap;
  /* 遮罩效果，让标签看起来是淡出，而不是生硬截断 */
  mask-image: linear-gradient(to right, black 85%, transparent 100%);
  -webkit-mask-image: linear-gradient(to right, black 85%, transparent 100%);
}

/* --- 底部操作栏 (均匀分布) --- */
.action-row {
  display: flex;
  align-items: center;
  padding-top: 10px;
  /* 使用透明度边框，适配深色模式 */
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

/* 如果是深色模式，边框可能需要调整，通常 AntD 会自动处理全局 border-color，
   如果这里 .action-row 的 border-top 看不清楚，可以去掉这行，完全依赖 a-card 的样式 */

.action-item {
  flex: 1; /* 核心：让每个按钮占据均等宽度 */
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: color 0.3s;
  /* 移除固定颜色，跟随主题文字颜色 */
  opacity: 0.7;
}

.action-item:hover {
  opacity: 1;
  color: #1890ff; /* 主题色 hover */
}

.delete-icon:hover {
  color: #ff4d4f;
}

/* --- 动画 --- */
.list-card-fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.list-card-fade-enter-active {
  transition: all 0.5s ease-out;
  transition-delay: calc(var(--delay-order) * 0.05s);
}
</style>
