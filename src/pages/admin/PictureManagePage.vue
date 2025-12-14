<script setup lang="ts">
import { deletePicture, listPictureByPage } from '@/api/PictureController.ts'
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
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

// 优化后的表格列定义
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 180,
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
    width: 170,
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
    width: 130,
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
</script>

<template>
  <div id="pictureManagePage">
    <a-flex justify="space-between">
      <h2>图片管理</h2>
      <a-button type="primary" href="/add_picture" target="_blank">
        <span style = "color: white">+ 创建图片</span>
      </a-button>
    </a-flex>

    <a-form layout="inline" :model="searchParams" @finish="doSearch" style="margin-bottom: 20px">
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
      <a-form-item>
        <a-button type="primary" html-type="submit">搜索</a-button>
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

        <template v-else-if="column.key === 'createTime'">
          <a-tooltip :title="record.createTime">
            <span class="ellipsis-text">{{ formatDateTime(record.createTime) }}</span>
          </a-tooltip>
        </template>

        <template v-else-if="column.key === 'action'">
          <a-space :size="8">
            <a-button
              type="primary"
              ghost
              size="small"
              :href="`/add_picture?id=${record.id}`"
              target="_blank"
            >
              编辑
            </a-button>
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
              <a-button type="primary" danger ghost size="small"> 删除 </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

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
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
}

/* 恢复其他列的默认 display 行为，并设置垂直居中 */
#pictureManagePage :deep(.ant-table-tbody > tr > td:not([data-column-key='url'])) {
  display: table-cell;
  vertical-align: middle; /* 确保内容在单元格内垂直居中 */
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
  background-color: #f7f7f7; /* 填充空白区域 */
}

/* 关键：让 a-image 内部的 img 使用 object-fit: contain，避免挤压 */
#pictureManagePage :deep(.image-preview-wrapper .ant-image-img) {
  width: 100px !important;
  height: 100px !important;
  object-fit: contain !important; /* 保持图片比例，不裁剪不拉伸 */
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
</style>
