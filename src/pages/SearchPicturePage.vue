<template>
  <div id="searchPicturePage">
    <div class="header-section">
      <h2 class="page-title">以图搜图</h2>

      <div class="source-section">
        <h3 class="section-subtitle">原图</h3>
        <a-card :bordered="true" style="width: 240px">
          <template #cover>
            <img
              style="height: 180px; object-fit: cover"
              :alt="picture.name"
              :src="picture.thumbnailUrl ?? picture.url"
            />
          </template>
          <a-card-meta :title="picture.name || '识别中...'" />
        </a-card>
      </div>
    </div>

    <div class="result-section">
      <h3 class="section-subtitle" style="margin-top: 24px">识图结果</h3>

      <div v-if="loading" class="loading-state">
        <a-spin size="large" />
      </div>

      <div class="list-wrapper">
        <TransitionGroup
          v-if="!listLoading && dataList.length > 0"
          name="list-card-fade"
          tag="div"
          class="list-row-container"
          appear
        >
          <div
            v-for="(item, index) in dataList"
            :key="item.thumbUrl + index"
            class="picture-col-item"
            :style="{ '--delay-order': index }"
          >
            <a-card hoverable class="result-card" :body-style="{ padding: '12px' }">
              <template #cover>
                <div class="card-img-container" @click="openSource(item.fromUrl)">
                  <img class="card-cover-img" :src="item.thumbUrl" loading="lazy" />
                  <div class="card-mask">
                    <span class="mask-text">点击访问来源</span>
                  </div>
                </div>
              </template>

              <div class="card-info">
                <div class="source-url" :title="item.fromUrl">
                  <span style="color: #999">来源：</span>{{ item.fromUrl }}
                </div>

                <div class="action-row">
                  <div class="action-btn-wrapper">
                    <a-image
                      :src="item.thumbUrl"
                      :preview="{ visible: previewVisible[index], onVisibleChange: (v) => (previewVisible[index] = v) }"
                      style="display: none"
                    />
                    <a-button type="text" size="small" @click="previewVisible[index] = true">
                      <template #icon><EyeOutlined /></template>
                      预览
                    </a-button>
                  </div>

                  <a-button
                    type="text"
                    size="small"
                    class="save-btn"
                    :loading="saveLoading[index]"
                    @click="doAddToLibrary(item, index)"
                  >
                    <template #icon><PlusOutlined /></template>
                    存入私有图库
                  </a-button>
                </div>
              </div>
            </a-card>
          </div>
        </TransitionGroup>
        <a-empty v-else-if="!listLoading && dataList.length === 0" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPictureVoById, searchPictureByPicture, uploadPictureByUrl } from '@/api/PictureController.ts'
import { message } from 'ant-design-vue'
import { PlusOutlined, EyeOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

// 状态管理
const loading = ref(true)
const listLoading = ref(true)
const previewVisible = ref<boolean[]>([])
const saveLoading = ref<boolean[]>([])

// 获取 URL 参数
const spaceId = computed(() => route.query?.spaceId as string)
const pictureId = computed(() => route.query?.pictureId as string)

const picture = ref<API.PictureVO>({})
const dataList = ref<API.ImageSearchResult[]>([])

const openSource = (url: string) => {
  if (url) window.open(url, '_blank')
}

// 存入图库功能
const doAddToLibrary = async (item: API.ImageSearchResult, index: number) => {
  if (saveLoading.value[index]) return

  saveLoading.value[index] = true
  try {
    // 使用 any 类型避免 TypeScript 类型检查，因为我们要传递字符串而不是 number
    const params: any = {
      url: item.thumbUrl,
    }

    // 优先使用 URL 参数中的 spaceId
    let targetSpaceId = spaceId.value

    // 如果 URL 中没有 spaceId，尝试从原图片（用于搜索的图片）获取
    if (!targetSpaceId && picture.value?.spaceId) {
      targetSpaceId = String(picture.value.spaceId)
      console.log('✅ 从原图片获取 spaceId:', targetSpaceId)
    }

    // ⚠️ 关键修复：不转换为 Number，直接传递字符串
    // 原因：JavaScript 的 Number 类型对大整数（如 2010304029308854273）会丢失精度
    // 后端接收 Long 类型时可以从字符串或数字解析
    if (targetSpaceId) {
      // 直接使用字符串值，不进行 Number() 转换
      params.spaceId = String(targetSpaceId)
      console.log('✅ 将存入空间 ID (字符串):', params.spaceId)
      console.log('✅ 原始值验证:', targetSpaceId === params.spaceId ? '✓ 一致' : '✗ 不一致')
    } else {
      console.log('ℹ️ 没有 spaceId，将存入公共空间')
    }

    console.log('📤 发送参数:', JSON.stringify(params))

    // 调用 uploadPictureByUrl 接口
    const res = await uploadPictureByUrl(params)

    if (res.data.code === 0 && res.data.data) {
      const newPictureId = res.data.data.id
      message.success('已存入图库，跳转填写信息...')

      // 跳转到创建图片页面
      const queryParams: any = {
        id: newPictureId,
      }

      // 保持原始字符串值
      if (targetSpaceId) {
        queryParams.spaceId = String(targetSpaceId)
      }

      console.log('🔗 跳转参数:', queryParams)

      await router.push({
        path: '/user/add_picture',
        query: queryParams
      })
    } else {
      message.error('存入失败：' + res.data.message)
    }
  } catch (error: any) {
    message.error('请求异常，请稍后重试')
    console.error('❌ 存入图库失败:', error)
  } finally {
    saveLoading.value[index] = false
  }
}

const fetchData = async () => {
  loading.value = true
  listLoading.value = true
  try {
    const res = await searchPictureByPicture({ pictureId: pictureId.value })
    if (res.data.code === 0) {
      dataList.value = res.data.data ?? []
      previewVisible.value = new Array(dataList.value.length).fill(false)
      saveLoading.value = new Array(dataList.value.length).fill(false)
      await nextTick()
      listLoading.value = false
    }
  } catch (e) {
    message.error('搜索结果加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (pictureId.value) {
    getPictureVoById({ id: pictureId.value }).then(res => {
      if (res.data.code === 0) picture.value = res.data.data
    })
  }
  fetchData()
})
</script>

<style scoped>
#searchPicturePage {
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px;
}

.section-subtitle {
  margin-bottom: 16px;
  font-weight: 600;
  font-size: 16px;
}

/* 布局网格 */
.list-row-container {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -8px;
}

.picture-col-item {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

@media (min-width: 576px) { .picture-col-item { width: 50%; } }
@media (min-width: 768px) { .picture-col-item { width: 33.33%; } }
@media (min-width: 992px) { .picture-col-item { width: 25%; } }
@media (min-width: 1600px) { .picture-col-item { width: 20%; } }

/* 卡片样式 */
.result-card {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}

.result-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-img-container {
  height: 180px;
  position: relative;
  cursor: pointer;
  overflow: hidden;
  background-color: #f0f0f0;
}

.card-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.result-card:hover .card-cover-img { transform: scale(1.05); }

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
  font-size: 13px;
  padding: 4px 10px;
  border: 1px solid rgba(255,255,255,0.7);
  border-radius: 12px;
}

.result-card:hover .card-mask { opacity: 1; }

.card-info { margin-top: 4px; }

.source-url {
  font-size: 12px;
  color: #1890ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 8px;
}

.action-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.save-btn { color: #1890ff; }
.save-btn:hover { background-color: rgba(24, 144, 255, 0.1); }

/* 动画 */
.list-card-fade-enter-from { opacity: 0; transform: translateY(20px); }
.list-card-fade-enter-active {
  transition: all 0.5s ease-out;
  transition-delay: calc(var(--delay-order) * 0.05s);
}

.loading-state { text-align: center; padding: 80px 0; }
</style>
