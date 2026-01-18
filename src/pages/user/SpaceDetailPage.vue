<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { getSpaceVoById } from '@/api/SpaceController.ts'
import { listPictureVoByPage } from '@/api/PictureController.ts'
import { formatSize } from '@/utils'
import PictureList from '@/components/PictureList.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { SPACE_LEVEL_ENUM } from '@/constans/space.ts'

const props = defineProps<{
  id: string | number
}>()
const space = ref<API.SpaceVO>({})

// 获取空间详情
const fetchSpaceDetail = async () => {
  try {
    const res = await getSpaceVoById({
      id: props.id,
    })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    } else {
      message.error('获取空间详情失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取空间详情失败：' + e.message)
  }
}

onMounted(() => {
  fetchSpaceDetail()
})

// 数据
const dataList = ref([])
const total = ref(0)
const loading = ref(true)

// 分页参数
const onPageChange = (page: number | undefined, pageSize: number | undefined) => {
  searchParams.value.current = page
  searchParams.value.pageSize = pageSize
  fetchData()
}

// 页面加载时请求一次
onMounted(() => {
  fetchData()
})

// 搜索条件
const searchParams = ref<API.PictureQueryDTO>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

// 搜索
const onSearch = (newSearchParams: API.PictureQueryDTO) => {
  searchParams.value = {
    ...searchParams.value,
    ...newSearchParams,
    current: 1,
  }
  fetchData()
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  // 转换搜索参数
  const params = {
    spaceId: props.id,
    ...searchParams.value,
  }
  try {
    const res = await listPictureVoByPage(params)
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      // 关键修改点：使用 Number() 强制转换，确保传给组件的是数字类型
      total.value = Number(res.data.data.total) ?? 0
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取数据失败：' + e.message)
  }
  loading.value = false
}

// 优化：允许参数为 undefined，增加代码健壮性
const getSpaceLevelColor = (level: number | undefined) => {
  switch (level) {
    case SPACE_LEVEL_ENUM.COMMON:
      return 'default'
    case SPACE_LEVEL_ENUM.PROFESSIONAL:
      return 'blue'
    case SPACE_LEVEL_ENUM.FLAGSHIP:
      return 'gold'
    default:
      return 'default'
  }
}

const getSpaceLevelText = (level: number | undefined) => {
  switch (level) {
    case SPACE_LEVEL_ENUM.COMMON:
      return '普通版'
    case SPACE_LEVEL_ENUM.PROFESSIONAL:
      return '专业版'
    case SPACE_LEVEL_ENUM.FLAGSHIP:
      return '旗舰版'
    default:
      return '普通版'
  }
}
</script>
<template>
  <div class="space-detail-container">
    <div class="header-section">
      <div class="title-info">
        <h2 class="space-title">{{ space?.spaceName }}</h2>
        <a-tag :color="getSpaceLevelColor(space.spaceLevel)">
          {{ getSpaceLevelText(space.spaceLevel) }}
        </a-tag>
      </div>

      <div class="action-info">
        <a-space size="large">
          <div class="usage-info">
            <span class="usage-label">存储空间：</span>
            <a-tooltip
              :title="`占用 ${formatSize(space.totalSize)} / ${formatSize(space.maxSize)}`"
            >
              <a-progress
                type="circle"
                :percent="
                  space.maxSize ? Number(((space.totalSize * 100) / space.maxSize).toFixed(1)) : 0
                "
                :size="42"
                stroke-color="#1890ff"
              />
            </a-tooltip>
          </div>

          <a-button
            type="primary"
            :href="`/user/add_picture?spaceId=${id}`"
            target="_blank"
            size="large"
          >
            <span style="color: white"><PlusOutlined /> 创建图片 </span>
          </a-button>
        </a-space>
      </div>
    </div>

    <PictureSearchForm :onSearch="onSearch" />

    <div class="content-list">
      <PictureList :dataList="dataList" :loading="loading" showOp :onReload="fetchData" />
    </div>

    <div class="pagination-footer">
      <a-pagination
        v-model:current="searchParams.current"
        v-model:pageSize="searchParams.pageSize"
        :total="total"
        :show-total="() => `图片总数 ${total} / ${space.maxCount}`"
        @change="onPageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.space-detail-container {
  padding: 0 4px;
}

/* 头部布局 */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.title-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.space-title {
  margin: 0;
  font-weight: 600;
}

.usage-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.usage-label {
  color: #8c8c8c;
  font-size: 14px;
}

/* 列表容器 */
.content-list {
  margin-top: 16px;
  min-height: 400px;
}

/* 分页右对齐 */
.pagination-footer {
  margin-top: 24px;
  padding-bottom: 24px;
  display: flex;
  justify-content: flex-end;
}
</style>
