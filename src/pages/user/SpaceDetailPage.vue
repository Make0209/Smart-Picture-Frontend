<script setup lang="ts">
import { computed, h, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { getSpaceVoById } from '@/api/SpaceController.ts'
import { listPictureVoByPage, searchPictureByColor } from '@/api/PictureController.ts'
import { formatSize } from '@/utils'
import PictureList from '@/components/PictureList.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'
import { BarChartOutlined, EditOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons-vue'
import { SPACE_LEVEL_ENUM, SPACE_PERMISSION_ENUM } from '@/constans/space.ts'
import { ColorPicker } from 'vue3-colorpicker'
import BatchEditPictureModal from '@/components/BatchEditPictureModal.vue'
import { useRouter } from 'vue-router'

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

// 监听props.id的变化，当空间ID改变时重新获取数据
watch(
  () => props.id,
  async (newId, oldId) => {
    if (newId !== oldId) {
      // 清空现有数据
      space.value = {}
      dataList.value = []
      // 重新获取空间详情和图片列表
      await fetchSpaceDetail()
      await fetchData()
    }
  },
  { immediate: false },
)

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
  const params = {
    spaceId: props.id,
    ...searchParams.value,
  }
  try {
    const res = await listPictureVoByPage(params)
    if (res.data.code === 0 && res.data.data) {
      // ✅ 关键修改：确保每个图片对象都包含 spaceId
      // ⚠️ 重要：使用字符串格式，避免大整数精度丢失
      dataList.value = (res.data.data.records ?? []).map((picture) => ({
        ...picture,
        // 确保 spaceId 是字符串格式，避免 Number 类型的精度问题
        spaceId: picture.spaceId ? String(picture.spaceId) : String(props.id),
      }))
      total.value = Number(res.data.data.total) ?? 0

      console.log('✅ 图片列表已加载，spaceId:', props.id)
      if (dataList.value.length > 0) {
        console.log(
          '📋 示例图片数据 spaceId:',
          dataList.value[0].spaceId,
          '(类型:',
          typeof dataList.value[0].spaceId,
          ')',
        )
      }
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取数据失败：' + e.message)
  }
  loading.value = false
}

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
const onColorChange = async (color: string) => {
  const res = await searchPictureByColor({
    picColor: color,
    spaceId: props.id,
  })
  if (res.data.code === 0 && res.data.data) {
    const data = res.data.data ?? []
    dataList.value = data
    total.value = data.length
  } else {
    message.error('获取数据失败，' + res.data.message)
  }
}

// 分享弹窗引用
const batchEditPictureModalRef = ref()

// 批量编辑成功后，刷新数据
const onBatchEditPictureSuccess = () => {
  fetchData()
}

// 打开批量编辑弹窗
const doBatchEdit = () => {
  if (batchEditPictureModalRef.value) {
    batchEditPictureModalRef.value.openModal()
  }
}

const router = useRouter()

// 跳转到空间分析页面
const goToSpaceAnalyze = () => {
  router.push({
    path: '/user/space_analyze',
    query: { spaceId: props.id },
  })
}

// 通用权限检查函数
function createPermissionChecker(permission: string) {
  return computed(() => {
    return (space.value.permissionList ?? []).includes(permission)
  })
}

// 定义权限检查
const canManageSpaceUser = createPermissionChecker(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE)
const canUploadPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD)
const canEditPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDeletePicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)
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

          <BatchEditPictureModal
            ref="batchEditPictureModalRef"
            :spaceId="String(id)"
            :pictureList="dataList"
            :onSuccess="onBatchEditPictureSuccess"
          />
          <a-button :icon="h(EditOutlined)" @click="doBatchEdit" v-if="canEditPicture">
            批量编辑</a-button
          >

          <a-button
            v-if="canManageSpaceUser"
            type="primary"
            ghost
            :icon="h(TeamOutlined)"
            :href="`/user/spaceUserManage/${id}`"
            target="_blank"
          >
            成员管理
          </a-button>

          <a-button type="primary" ghost :icon="h(BarChartOutlined)" @click="goToSpaceAnalyze">
            空间分析
          </a-button>

          <a-button
            v-if="canUploadPicture"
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

    <!-- 按颜色搜索 -->
    <a-form-item label="按颜色搜索" style="margin-top: 16px">
      <color-picker format="hex" @pureColorChange="onColorChange" />
    </a-form-item>

    <div class="content-list">
      <PictureList
        :dataList="dataList"
        :loading="loading"
        showOp
        :onReload="fetchData"
        :canEdit="canEditPicture"
        :canDelete="canDeletePicture"
      />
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
