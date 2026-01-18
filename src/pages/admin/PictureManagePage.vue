<template>
  <div id="pictureManagePage">
    <a-flex justify="space-between">
      <h2>图片管理</h2>
      <a-space>
        <a-button type="primary" href="/user/add_picture" target="_blank">
          <span style="color: white"><PlusOutlined /> 创建图片</span>
        </a-button>
        <a-button type="primary" ghost @click="openBatchModal"
          ><PlusOutlined /> 批量创建图片
        </a-button>
      </a-space>
    </a-flex>

    <a-modal
      v-model:open="batchModalVisible"
      title="批量创建图片"
      :footer="null"
      destroy-on-close
      centered
    >
      <AddPictureBatchPage @onSuccess="onBatchSuccess" />
    </a-modal>

    <a-form
      layout="inline"
      :model="searchParams"
      @finish="doSearch"
      style="margin-bottom: 20px; padding-top: 10px"
    >
      <a-form-item label="关键词" name="searchText">
        <a-input v-model:value="searchParams.searchText" placeholder="名称/简介/ID" allow-clear />
      </a-form-item>
      <a-form-item label="分类" name="category">
        <a-input v-model:value="searchParams.category" placeholder="请输入分类" allow-clear />
      </a-form-item>
      <a-form-item label="标签" name="tags">
        <a-select
          v-model:value="searchParams.tags"
          mode="tags"
          placeholder="请输入标签"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="审核状态" name="reviewStatus">
        <a-select
          v-model:value="searchParams.reviewStatus"
          :options="PIC_REVIEW_STATUS_OPTIONS"
          placeholder="请输入审核状态"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>

      <a-form-item>
        <a-button type="primary" html-type="submit"><SearchOutlined /> 搜索</a-button>
      </a-form-item>
    </a-form>

    <a-table
      :columns="columns"
      :data-source="dataList"
      :pagination="pagination"
      :loading="loading"
      @change="doTableChange"
      :scroll="{ x: 1210 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'id'">
          <a-tooltip :title="record.id">
            <span class="ellipsis-text">{{ record.id }}</span>
          </a-tooltip>
        </template>

        <template v-else-if="column.key === 'url'">
          <div class="image-cell-wrapper">
            <a-image :src="record.url" :width="100" :height="100" class="image-preview-wrapper" />
          </div>
        </template>

        <template v-else-if="column.key === 'name'">
          <a-tooltip :title="record.name">
            <span class="ellipsis-text">{{ record.name }}</span>
          </a-tooltip>
        </template>

        <template v-else-if="column.key === 'introduction'">
          <a-dropdown v-if="record.introduction && record.introduction.length > 10">
            <span class="ellipsis-text">{{ record.introduction }}</span>
            <template #overlay>
              <a-menu>
                <a-menu-item disabled>
                  <div style="max-width: 300px; word-wrap: break-word; white-space: normal">
                    {{ record.introduction }}
                  </div>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
          <a-tooltip v-else :title="record.introduction || '-'">
            <span class="ellipsis-text">{{ record.introduction || '-' }}</span>
          </a-tooltip>
        </template>

        <template v-else-if="column.key === 'category'">
          <a-tag v-if="record.category" :color="getCategoryColor(record.category)">
            {{ record.category }}
          </a-tag>
          <span v-else>-</span>
        </template>

        <template v-else-if="column.key === 'tags'">
          <a-space wrap>
            <a-tag v-for="tag in JSON.parse(record.tags || '[]')" :key="tag" color="blue">
              {{ tag }}
            </a-tag>
          </a-space>
        </template>

        <template v-else-if="column.key === 'picInfo'">
          <div>格式: {{ record.picFormat || '-' }}</div>
          <div>尺寸: {{ record.picWidth || '?' }}x{{ record.picHeight || '?' }}</div>
          <div>大小: {{ (record.picSize / 1024).toFixed(2) }}KB</div>
        </template>

        <!-- 审核状态和审核信息合并 -->
        <template v-else-if="column.key === 'reviewStatus'">
          <div class="review-status-wrapper">
            <!-- 状态标签 -->
            <!-- 待处理 -->
            <a-tag
              v-if="record.reviewStatus === PIC_REVIEW_STATUS_ENUM.REVIEWING"
              color="processing"
              style="cursor: pointer; margin-bottom: 4px"
              @click="toggleReviewDetail(record.id)"
            >
              <template #icon>
                <SyncOutlined spin />
              </template>
              待审核
            </a-tag>

            <!-- 通过 / 拒绝 -->
            <a-tag
              v-else
              :color="getReviewStatusColor(record.reviewStatus)"
              style="cursor: pointer; margin-bottom: 4px"
              @click="toggleReviewDetail(record.id)"
            >
              <template #icon>
                <component :is="getReviewStatusIcon(record.reviewStatus)" />
              </template>
              {{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}
            </a-tag>

            <!-- 简略信息 -->
            <div class="review-brief" v-if="!expandedReviewRows.has(record.id)">
              <div class="review-brief-text">审核人: {{ record.reviewerId || '-' }}</div>
              <a-button
                type="link"
                size="small"
                @click="toggleReviewDetail(record.id)"
                style="padding: 0; height: auto"
              >
                展开详情 <DownOutlined style="font-size: 10px" />
              </a-button>
            </div>

            <!-- 详细信息 -->
            <div v-else class="review-detail-expanded">
              <a-divider style="margin: 8px 0" />
              <div class="review-detail-item">
                <span class="review-label">审核人:</span>
                <span class="review-value">{{ record.reviewerId || '-' }}</span>
              </div>
              <div class="review-detail-item">
                <span class="review-label">审核时间:</span>
                <span class="review-value">{{ formatDateTime(record.reviewTime) }}</span>
              </div>
              <div class="review-detail-item">
                <span class="review-label">审核信息:</span>
                <span class="review-value">{{ record.reviewMessage || '-' }}</span>
              </div>
              <a-button
                type="link"
                size="small"
                @click="toggleReviewDetail(record.id)"
                style="padding: 0; height: auto; margin-top: 4px"
              >
                收起 <UpOutlined style="font-size: 10px" />
              </a-button>
            </div>
          </div>
        </template>

        <template v-else-if="column.key === 'createTime'">
          <a-tooltip :title="record.createTime">
            <span class="ellipsis-text">{{ formatDateTime(record.createTime) }}</span>
          </a-tooltip>
        </template>

        <template v-else-if="column.key === 'action'">
          <div class="action-buttons-grid">
            <!-- 通过 -->
            <a-button
              size="small"
              class="btn-pass"
              :disabled="record.reviewStatus === PIC_REVIEW_STATUS_ENUM.PASS"
              @click="handleReview(record, PIC_REVIEW_STATUS_ENUM.PASS)"
            >
              <CheckOutlined />
              通过
            </a-button>

            <!-- 拒绝 -->
            <a-button
              size="small"
              class="btn-reject"
              danger
              :disabled="record.reviewStatus === PIC_REVIEW_STATUS_ENUM.REJECT"
              @click="handleReview(record, PIC_REVIEW_STATUS_ENUM.REJECT)"
            >
              <CloseOutlined />
              拒绝
            </a-button>

            <!-- 编辑（始终可用） -->
            <a-button
              size="small"
              class="btn-edit"
              :href="`/user/add_picture?id=${record.id}`"
              target="_blank"
            >
              <EditOutlined />
              编辑
            </a-button>

            <!-- 删除（始终可用） -->
            <a-popconfirm
              placement="topRight"
              ok-text="确定"
              cancel-text="取消"
              @confirm="doDelete(record.id)"
            >
              <template #title>
                <div class="delete-confirm">
                  <p class="delete-confirm-title">确定要删除该图片吗？</p>
                  <p class="delete-confirm-subtitle">图片名称: {{ record.name }}</p>
                </div>
              </template>

              <a-button size="small" class="btn-delete" danger>
                <DeleteOutlined />
                删除
              </a-button>
            </a-popconfirm>
          </div>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { deletePicture, listPictureByPage, pictureReview } from '@/api/PictureController.ts'
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import {
  PIC_REVIEW_STATUS_ENUM,
  PIC_REVIEW_STATUS_MAP,
  PIC_REVIEW_STATUS_OPTIONS,
} from '@/constans/picture.ts'
import {
  CheckCircleOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  SyncOutlined,
  UpOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue'
import AddPictureBatchPage from '@/pages/admin/AddPictureBatchPage.vue'

/**
 * 格式化日期时间
 * @param dateTimeStr
 */
const formatDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '-'
  return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}

/**
 * 获取分类标签的颜色 (基于分类名称哈希值)
 * @param category
 */
const getCategoryColor = (category: string): string => {
  if (!category) return 'default'
  const categoryHash = category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const colors = ['blue', 'green', 'volcano', 'geekblue', 'magenta', 'cyan', 'lime']
  return colors[categoryHash % colors.length]
}

/**
 * 获取审核状态颜色
 * @param status
 */
const getReviewStatusColor = (status: number): string => {
  switch (status) {
    case PIC_REVIEW_STATUS_ENUM.PASS:
      return 'success'
    case PIC_REVIEW_STATUS_ENUM.REJECT:
      return 'error'
    case PIC_REVIEW_STATUS_ENUM.REVIEWING:
      return 'processing'
    default:
      return 'default'
  }
}

/**
 * 获取审核状态图标
 * @param status
 */
const getReviewStatusIcon = (status: number) => {
  switch (status) {
    case PIC_REVIEW_STATUS_ENUM.PASS:
      return CheckCircleOutlined
    case PIC_REVIEW_STATUS_ENUM.REJECT:
      return CloseCircleOutlined
    case PIC_REVIEW_STATUS_ENUM.REVIEWING:
      return SyncOutlined
    default:
      return ClockCircleOutlined
  }
}

// 展开/收起审核详情的行
const expandedReviewRows = ref<Set<number>>(new Set())

/**
 * 切换审核详情显示
 * @param recordId
 */
const toggleReviewDetail = (recordId: number) => {
  if (expandedReviewRows.value.has(recordId)) {
    expandedReviewRows.value.delete(recordId)
  } else {
    expandedReviewRows.value.add(recordId)
  }
}

// 优化后的表格列定义 - 移除审核信息列
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 120,
    ellipsis: true,
    fixed: 'left',
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '图片',
    dataIndex: 'url',
    key: 'url',
    width: 120,
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
    ellipsis: true,
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '简介',
    dataIndex: 'introduction',
    key: 'introduction',
    width: 130,
    ellipsis: true,
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '分类',
    dataIndex: 'category',
    key: 'category',
    width: 100,
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '标签',
    dataIndex: 'tags',
    key: 'tags',
    width: 120,
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '审核状态',
    dataIndex: 'reviewStatus',
    key: 'reviewStatus',
    width: 200,
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '图片信息',
    dataIndex: 'picInfo',
    key: 'picInfo',
    width: 150,
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
    ellipsis: true,
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
    align: 'center',
    customHeaderCell: () => ({ style: { textAlign: 'center' } }),
  },
]

// 数据
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(false)

// 搜索条件
const searchParams = reactive<API.PictureQueryDTO>({
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
  tags: undefined,
})

// 分页参数
const pagination = computed(() => {
  return {
    current: searchParams.current ?? 1,
    pageSize: searchParams.pageSize ?? 10,
    total: Number(total.value),
    showSizeChanger: true,
    showTotal: (total: number) => `共 ${total} 条`,
    pageSizeOptions: ['10', '20', '50', '100'],
  }
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const res = await listPictureByPage({
      ...searchParams,
      nullSpaceId: false,
      tags:
        Array.isArray(searchParams.tags) && searchParams.tags.length > 0
          ? searchParams.tags
          : undefined,
    })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = res.data.data.total ?? 0
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    message.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 页面加载时请求一次
onMounted(() => {
  fetchData()
})

// 获取数据
const doSearch = () => {
  searchParams.current = 1
  fetchData()
}

// 表格变化处理
const doTableChange = (page: any) => {
  searchParams.current = page.current
  searchParams.pageSize = page.pageSize
  fetchData()
}

/**
 * 删除图片
 * @param id
 */
const doDelete = async (id: number) => {
  try {
    const res = await deletePicture({ id })
    if (res.data.code === 0 && res.data.data) {
      message.success('删除成功')
      if (dataList.value.length === 1 && searchParams.current > 1) {
        searchParams.current -= 1
      }
      await fetchData()
    } else {
      message.error('删除失败，' + res.data.message)
    }
  } catch (error) {
    message.error('删除失败')
  }
}

const handleReview = async (record: API.Picture, reviewStatus: number) => {
  const reviewMessage =
    reviewStatus === PIC_REVIEW_STATUS_ENUM.PASS ? '管理员操作通过' : '管理员操作拒绝'
  const res = await pictureReview({
    id: record.id,
    reviewStatus,
    reviewMessage,
  })
  if (res.data.code === 0) {
    message.success('审核操作成功')
    // 重新获取列表
    await fetchData()
  } else {
    message.error('审核操作失败，' + res.data.message)
  }
}

// --- 新增逻辑开始 ---
const batchModalVisible = ref(false)

// 打开弹窗
const openBatchModal = () => {
  batchModalVisible.value = true
}

// 子组件操作成功后的回调
const onBatchSuccess = () => {
  // 1. 关闭弹窗
  batchModalVisible.value = false
  // 2. 刷新列表 (调用你原本写好的获取数据方法)
  fetchData()
}
// --- 新增逻辑结束 ---
</script>

<style scoped>
.ellipsis-text {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  cursor: pointer;
}

/* 优化：强制所有表头居中 */
#pictureManagePage :deep(.ant-table-column-title) {
  text-align: center;
}

/* 覆盖 Ant Design Form 默认的 margin-bottom，让表单更紧凑 */
#pictureManagePage :deep(.ant-form-item) {
  margin-bottom: 10px;
}

/* --- 固定行高与图片样式优化 --- */

/* 仅图片列需要 Flex 居中，确保图片在固定高度的单元格内居中 */
#pictureManagePage :deep(.ant-table-tbody > tr > td[data-column-key='url']) {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 恢复其他列的默认 display 行为，并设置垂直居中 */
#pictureManagePage :deep(.ant-table-tbody > tr > td:not([data-column-key='url'])) {
  display: table-cell;
  vertical-align: middle;
  padding-top: 8px;
  padding-bottom: 8px;
}

/* 图片单元格的包装器，用于确保整个单元格内容居中 */
.image-cell-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

/* 图片容器样式 */
#pictureManagePage :deep(.image-preview-wrapper) {
  border-radius: 8px;
  overflow: hidden;
  cursor: zoom-in;
  background-color: #f7f7f7;
}

/* 关键：让 a-image 内部的 img 使用 object-fit: contain，避免挤压 */
#pictureManagePage :deep(.image-preview-wrapper .ant-image-img) {
  width: 100px !important;
  height: 100px !important;
  object-fit: contain !important;
  display: block !important;
}

/* 预览遮罩样式 */
#pictureManagePage :deep(.image-preview-wrapper .ant-image-mask) {
  opacity: 0;
  transition: opacity 0.3s;
  border-radius: 8px;
}

/* 鼠标悬停时显示遮罩 */
#pictureManagePage :deep(.image-preview-wrapper:hover .ant-image-mask) {
  opacity: 1;
  background: rgba(0, 0, 0, 0.4);
}

/* --- 删除确认弹窗样式 --- */
.delete-confirm {
  max-width: 260px;
}

.delete-confirm-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.delete-confirm-subtitle {
  margin: 8px 0 0 0;
  font-size: 12px;
  opacity: 0.7;
}

/* --- 优化后的操作按钮样式（网格布局） --- */
.action-buttons-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  width: 100%;
}

.action-buttons-grid .a-button {
  font-size: 12px;
}

/* --- 审核状态和信息合并样式 --- */
.review-status-wrapper {
  text-align: left;
  padding: 4px 0;
}

.review-brief {
  margin-top: 4px;
  padding: 4px 0;
}

.review-brief-text {
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
}

.review-detail-expanded {
  margin-top: 4px;
  padding: 4px 0;
}

.review-detail-item {
  display: flex;
  margin-bottom: 4px;
  font-size: 12px;
  line-height: 1.5;
}

.review-label {
  font-weight: 500;
  color: #666;
  min-width: 70px;
  flex-shrink: 0;
}

.review-value {
  color: #333;
  word-break: break-all;
}
</style>
