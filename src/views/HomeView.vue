<script setup lang="ts">
// 数据 & 依赖
import { computed, onMounted, reactive, ref, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { listPictureTagCategory, listPictureVoByPageWithCache } from '@/api/PictureController.ts'
import { useRouter } from 'vue-router'
import { SearchOutlined, TagsOutlined } from '@ant-design/icons-vue'

const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(true)
const listLoading = ref(true) // 新增：控制动画重新渲染

// 搜索条件
const searchParams = reactive<API.PictureQueryDTO>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
  searchText: undefined,
})

// 分页参数
const pagination = computed(() => ({
  current: searchParams.current ?? 1,
  pageSize: searchParams.pageSize ?? 12,
  total: Number(total.value),
  onChange: (page: number | undefined, pageSize: number | undefined) => {
    searchParams.current = page
    searchParams.pageSize = pageSize
    fetchData()
  },
  showTotal: (t: number) => `共 ${t} 张图片`,
}))

// 分类/标签相关
const categoryList = ref<string[]>([])
const selectedCategory = ref<string>('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<boolean[]>([])

// 获取标签和分类选项
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    categoryList.value = res.data.data.categoryList ?? []
    tagList.value = res.data.data.tagList ?? []
    selectedTagList.value = new Array(tagList.value.length).fill(false)
  } else {
    message.error('加载分类标签失败，' + res.data.message)
  }
}

// 唯一 fetchData（支持 category / tags / search / pagination）
const fetchData = async () => {
  loading.value = true
  listLoading.value = true // 开始加载时隐藏列表
  try {
    const params: any = { ...searchParams, tags: [] }

    if (selectedCategory.value && selectedCategory.value !== 'all') {
      params.category = selectedCategory.value
    }

    // 收集选中标签
    const activeTags: string[] = []
    selectedTagList.value.forEach((isChecked, index) => {
      if (isChecked && tagList.value[index]) activeTags.push(tagList.value[index])
    })
    if (activeTags.length) params.tags = activeTags

    const res = await listPictureVoByPageWithCache(params)
    if (res.data.data) {
      // 确保 tags 字段为数组
      dataList.value = (res.data.data.records ?? []).map((item: any) => {
        if (typeof item.tags === 'string') {
          try {
            item.tags = JSON.parse(item.tags)
          } catch {
            item.tags = []
          }
        }
        return item
      })
      total.value = res.data.data.total ?? 0

      // 关键改动：数据加载完成后，重新渲染动画
      await nextTick()
      listLoading.value = false
    } else {
      message.error('获取数据失败，' + res.data.message)
      dataList.value = []
      total.value = 0
      await nextTick()
      listLoading.value = false
    }
  } catch (err) {
    message.error('获取数据异常')
    dataList.value = []
    total.value = 0
    await nextTick()
    listLoading.value = false
  } finally {
    loading.value = false
  }
}

// 搜索触发
const doSearch = () => {
  searchParams.current = 1
  fetchData()
}

// 跳转详情
const router = useRouter()
const doClickPicture = (picture: API.PictureVO) => {
  router.push({ path: `/picture/${picture.id}` })
}

// 页面初始化
onMounted(() => {
  fetchData()
  getTagCategoryOptions()
})
</script>

<template>
  <div id="homePage">
    <!-- 搜索 -->
    <div class="search-bar">
      <a-input-search
        placeholder="从海量图片中搜索"
        v-model:value="searchParams.searchText"
        enter-button="搜索"
        size="large"
        @search="doSearch"
      >
      </a-input-search>
    </div>

    <!-- 分类 Tabs -->
    <a-tabs v-model:activeKey="selectedCategory" @change="doSearch">
      <a-tab-pane key="all" tab="全部" />
      <a-tab-pane v-for="category in categoryList" :key="category" :tab="category" />
    </a-tabs>

    <!-- 标签 -->
    <div class="tag-bar">
      <span class="tag-label"><TagsOutlined /> 标签：</span>
      <a-space :size="[8, 8]" wrap class="tag-list">
        <a-checkable-tag
          v-for="(tag, index) in tagList"
          :key="tag"
          v-model:checked="selectedTagList[index]"
          @change="doSearch"
        >
          {{ tag }}
        </a-checkable-tag>
      </a-space>
    </div>

    <!-- 卡片网格（保留动画） -->
    <div class="list-wrapper">
      <TransitionGroup
        v-if="!listLoading"
        name="list-card-fade"
        tag="div"
        class="list-row-container"
        appear
      >
        <div
          v-for="(picture, index) in dataList"
          :key="picture.id"
          class="picture-col-item"
          :style="{ '--delay-order': index }"
          @click="doClickPicture(picture)"
        >
          <a-card hoverable class="animated-card">
            <template #cover>
              <img
                :src="picture.thumbnailUrl ?? picture.url"
                :alt="picture.name"
                class="card-cover-img"
                loading="lazy"
              />
            </template>
            <a-card-meta :title="picture.name">
              <template #description>
                <div class="card-meta-tags">
                  <a-tag color="green">{{ picture.category ?? '默认' }}</a-tag>
                  <a-tag v-for="(tag, tIdx) in picture.tags || []" :key="tIdx">{{ tag }}</a-tag>
                </div>
              </template>
            </a-card-meta>
          </a-card>
        </div>
      </TransitionGroup>
    </div>

    <!-- 分页 -->
    <div v-if="!loading && dataList.length >= 0" class="pagination-wrap">
      <a-pagination v-bind="pagination" />
    </div>
  </div>
</template>

<style scoped>
/* 基础布局 */
#homePage {
  margin-bottom: 10px;
}

/* 搜索条 */
#homePage .search-bar {
  max-width: 720px;
  margin: 0 auto 16px;
}

/* 标签栏 */
#homePage .tag-bar {
  margin-bottom: 16px;
}
.tag-label {
  margin-right: 8px;
}

/* 列表容器：模拟 a-list 的 gutter: 16 (左右负 margin 抵消 padding) */
.list-row-container {
  display: flex;
  flex-wrap: wrap;
  margin-left: -8px; /* gutter / 2 */
  margin-right: -8px; /* gutter / 2 */
}

/* 单列项：严格匹配 :grid="{ xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }" */
.picture-col-item {
  box-sizing: border-box;
  padding-left: 8px; /* gutter / 2 */
  padding-right: 8px; /* gutter / 2 */
  margin-bottom: 16px; /* gutter */
  width: 100%; /* xs: 1 */
}

/* md: 3 */
@media (min-width: 768px) {
  .picture-col-item {
    width: 33.33333333%;
  }
}

/* lg: 4 */
@media (min-width: 992px) {
  .picture-col-item {
    width: 25%;
  }
}

/* xl: 5 */
@media (min-width: 1200px) {
  .picture-col-item {
    width: 20%;
  }
}

/* xxl: 6 */
@media (min-width: 1600px) {
  .picture-col-item {
    width: 16.66666667%;
  }
}

/* 卡片封面图片 */
.card-cover-img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  display: block;
}

/* 卡片内部 meta 标签排列 */
.card-meta-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

/* ---------------- 动画：staggered fade-in ---------------- */
.list-card-fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.list-card-fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
.list-card-fade-enter-active {
  transition: all 0.48s cubic-bezier(0.55, 0, 0.1, 1);
  transition-delay: calc(0.03s * var(--delay-order));
}
.list-card-fade-leave-active {
  transition: all 0.36s ease;
  position: relative;
}
.list-card-fade-move {
  transition: transform 0.4s ease;
}

/* 卡片 hover 动画 */
.animated-card {
  transition: all 0.28s cubic-bezier(0.2, 0, 0, 1);
  box-shadow:
    0 1px 2px 0 rgba(0, 0, 0, 0.03),
    0 1px 6px -1px rgba(0, 0, 0, 0.02),
    0 2px 4px 0 rgba(0, 0, 0, 0.02);
  cursor: pointer;
}
.animated-card:hover {
  transform: translateY(-6px);
  box-shadow:
    0 8px 26px rgba(0, 0, 0, 0.12),
    0 6px 12px rgba(0, 0, 0, 0.06);
}

/* 分页位置 */
.pagination-wrap {
  text-align: center;
  margin-top: 24px;
}

/* 响应式微调：缩小间距时图片保持良好显示 */
@media (max-width: 576px) {
  .card-cover-img {
    height: 180px;
  }
}
</style>
