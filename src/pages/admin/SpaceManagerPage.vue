<template>
  <div id="spaceManagePage">
    <a-flex justify="space-between">
      <h2>空间管理</h2>
      <a-space>
        <a-button type="primary" @click="openCreateModal">
          <span style="color: white"><PlusOutlined /> 创建空间</span>
        </a-button>
      </a-space>
    </a-flex>

    <a-form
      layout="inline"
      :model="searchParams"
      @finish="doSearch"
      style="margin-bottom: 20px; margin-top: 10px"
    >
      <a-form-item label="空间名称" name="spaceName">
        <a-input v-model:value="searchParams.spaceName" placeholder="请输入空间名称" allow-clear />
      </a-form-item>
      <a-form-item label="空间级别" name="spaceLevel">
        <a-select
          v-model:value="searchParams.spaceLevel"
          :options="SPACE_LEVEL_OPTIONS"
          placeholder="请输入空间级别"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="用户 ID" name="userId">
        <a-input v-model:value="searchParams.userId" placeholder="请输入用户 ID" allow-clear />
      </a-form-item>

      <a-form-item label="空间类别" name="spaceType">
        <a-select
          v-model:value="searchParams.spaceType"
          :options="SPACE_TYPE_OPTIONS"
          placeholder="请输入空间类别"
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
      :scroll="{ x: 1000 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'spaceLevel'">
          <a-tag :color="getSpaceLevelColor(record.spaceLevel)">
            {{ SPACE_LEVEL_MAP[record.spaceLevel] }}
          </a-tag>
        </template>
        <!-- 空间类别 -->
        <template v-if="column.dataIndex === 'spaceType'">
          <a-tag>{{ SPACE_TYPE_MAP[record.spaceType] }}</a-tag>
        </template>

        <template v-if="column.dataIndex === 'spaceUseInfo'">
          <div class="usage-bar-container">
            <div class="usage-row">
              <span class="usage-label">空间</span>
              <div class="usage-progress">
                <a-tooltip
                  :title="`${formatSize(record.totalSize)} / ${formatSize(record.maxSize)}`"
                >
                  <a-progress
                    :percent="Number(((record.totalSize / record.maxSize) * 100).toFixed(1))"
                    :size="['100%', 6]"
                    :stroke-color="getUsageColor(record.totalSize, record.maxSize)"
                    :show-info="false"
                  />
                </a-tooltip>
              </div>
              <span class="usage-text"
                >{{ ((record.totalSize / record.maxSize) * 100).toFixed(0) }}%</span
              >
            </div>

            <div class="usage-row" style="margin-top: 6px">
              <span class="usage-label">数量</span>
              <div class="usage-progress">
                <a-tooltip :title="`${record.totalCount} / ${record.maxCount}`">
                  <a-progress
                    :percent="Number(((record.totalCount / record.maxCount) * 100).toFixed(1))"
                    :size="['100%', 6]"
                    :stroke-color="getUsageColor(record.totalCount, record.maxCount)"
                    :show-info="false"
                  />
                </a-tooltip>
              </div>
              <span class="usage-text">{{ record.totalCount }} / {{ record.maxCount }}</span>
            </div>
          </div>
        </template>

        <template v-else-if="column.dataIndex === 'createTime'">
          <span style="font-size: 13px">{{ formatDateTime(record.createTime) }}</span>
        </template>
        <template v-else-if="column.dataIndex === 'editTime'">
          <span style="font-size: 13px">{{ formatDateTime(record.editTime) }}</span>
        </template>

        <template v-else-if="column.key === 'action'">
          <a-space :size="4" wrap>
            <a-button
              type="link"
              size="small"
              :href="`/admin/space_analyze?spaceId=${record.id}`"
              target="_blank"
            >
              <PieChartOutlined /> 分析
            </a-button>
            <a-divider type="vertical" style="margin: 0" />
            <a-button type="link" size="small" @click="openEditModal(record)">
              <EditOutlined /> 编辑
            </a-button>
            <a-divider type="vertical" style="margin: 0" />
            <a-popconfirm
              title="确定要删除该空间吗？"
              ok-text="确定"
              cancel-text="取消"
              @confirm="doDelete(record.id)"
            >
              <a-button type="link" danger size="small"> <DeleteOutlined /> 删除 </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :footer="null"
      destroy-on-close
      centered
      width="600px"
    >
      <a-form
        layout="vertical"
        :model="formData"
        name="spaceForm"
        @finish="handleSubmit"
        style="padding: 10px 0"
      >
        <a-form-item
          label="空间名称"
          name="spaceName"
          :rules="[{ required: true, message: '请输入空间名称' }]"
        >
          <a-input v-model:value="formData.spaceName" placeholder="请输入空间名称" allow-clear />
        </a-form-item>

        <a-form-item label="空间级别" name="spaceLevel">
          <a-select
            v-model:value="formData.spaceLevel"
            :options="SPACE_LEVEL_OPTIONS"
            placeholder="请选择空间级别"
            allow-clear
          />
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" style="width: 100%" :loading="submitLoading">
            {{ isEdit ? '更新信息' : '立即创建' }}
          </a-button>
        </a-form-item>
      </a-form>

      <a-card title="空间级别介绍" size="small" class="level-info-card">
        <a-typography-paragraph type="secondary">
          * 目前仅支持开通普通版，如需升级空间，请联系管理员
          <a href="https://gitee.com/kefanM">可凡</a>。
        </a-typography-paragraph>
        <div v-for="level in spaceLevelList" :key="level.value" class="level-item">
          <a-tag :color="getSpaceLevelColor(<number>level.value)">{{ level.text }}</a-tag>
          <span>大小: {{ formatSize(level.maxSize) }} / 数量: {{ level.maxCount }}</span>
        </div>
      </a-card>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  addSpace,
  deleteSpace,
  listSpaceByPage,
  listSpaceLevel,
  updateSpace,
} from '@/api/SpaceController.ts'
import {
  SPACE_LEVEL_ENUM,
  SPACE_LEVEL_MAP,
  SPACE_LEVEL_OPTIONS,
  SPACE_TYPE_MAP,
  SPACE_TYPE_OPTIONS,
} from '@/constans/space.ts'
import { formatSize } from '@/utils'
import dayjs from 'dayjs'
import {
  DeleteOutlined,
  EditOutlined,
  PieChartOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue'

// --- 表格列定义 (优化样式) ---
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    width: 80,
    align: 'center',
  },
  {
    title: '空间名称',
    dataIndex: 'spaceName',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: '空间级别',
    dataIndex: 'spaceLevel',
    align: 'center',
    width: 100,
  },
  {
    title: '空间类别',
    dataIndex: 'spaceType',
    align: 'center',
    width: 100,
  },
  {
    title: '使用情况',
    dataIndex: 'spaceUseInfo',
    align: 'center',
    width: 200,
  },
  {
    title: '用户 ID',
    dataIndex: 'userId',
    width: 100,
    align: 'center',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    align: 'center',
    width: 140,
  },
  {
    title: '编辑时间',
    dataIndex: 'editTime',
    align: 'center',
    width: 140,
  },
  {
    title: '操作',
    key: 'action',
    align: 'center',
    fixed: 'right',
    width: 150,
  },
]

// --- 数据状态 ---
const dataList = ref<API.SpaceVO[]>([])
const total = ref(0)
const loading = ref(false)
const spaceLevelList = ref<API.SpaceLevelVO[]>([])

// 搜索条件
const searchParams = reactive<API.SpaceQueryDTO>({
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
  spaceName: undefined,
  spaceLevel: undefined,
  userId: undefined,
})

// 分页配置
const pagination = computed(() => ({
  current: searchParams.current ?? 1,
  pageSize: searchParams.pageSize ?? 10,
  total: total.value,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
}))

// --- 辅助函数 ---
const formatDateTime = (dateStr: string) => {
  return dateStr ? dayjs(dateStr).format('YYYY-MM-DD HH:mm:ss') : '-'
}

// 区分不同等级的颜色
const getSpaceLevelColor = (level: number) => {
  switch (level) {
    case SPACE_LEVEL_ENUM.COMMON:
      return 'default' // 灰色
    case SPACE_LEVEL_ENUM.PROFESSIONAL:
      return 'blue' // 蓝色
    case SPACE_LEVEL_ENUM.FLAGSHIP:
      return 'gold' // 金色
    default:
      return 'default'
  }
}

// --- API交互 ---

// 获取空间列表
const fetchData = async () => {
  loading.value = true
  try {
    const res = await listSpaceByPage({ ...searchParams })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = res.data.data.total ?? 0
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    message.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 获取空间级别介绍 (用于模态框展示)
const fetchSpaceLevelList = async () => {
  const res = await listSpaceLevel()
  if (res.data.code === 0 && res.data.data) {
    spaceLevelList.value = res.data.data
  }
}

// 搜索
const doSearch = () => {
  searchParams.current = 1
  fetchData()
}

// 表格分页/排序变化
const doTableChange = (page: any) => {
  searchParams.current = page.current
  searchParams.pageSize = page.pageSize
  fetchData()
}

// 删除空间
const doDelete = async (id: number) => {
  try {
    const res = await deleteSpace({ id })
    if (res.data.code === 0) {
      message.success('删除成功')
      if (dataList.value.length === 1 && searchParams.current! > 1) {
        searchParams.current! -= 1
      }
      await fetchData()
    } else {
      message.error('删除失败，' + res.data.message)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    message.error('删除失败')
  }
}

// --- 模态框 & 表单逻辑 (新增/编辑) ---

const modalVisible = ref(false)
const modalTitle = ref('创建空间')
const isEdit = ref(false)
const submitLoading = ref(false)

// 表单数据
const formData = reactive<API.SpaceAddDTO | API.SpaceUpdateDTO>({
  spaceName: '',
  spaceLevel: SPACE_LEVEL_ENUM.COMMON,
})
// 如果是编辑，需要存一下ID
const editId = ref<number | undefined>(undefined)

// 打开创建模态框
const openCreateModal = () => {
  isEdit.value = false
  modalTitle.value = '创建空间'
  editId.value = undefined
  // 重置表单
  formData.spaceName = ''
  formData.spaceLevel = SPACE_LEVEL_ENUM.COMMON

  modalVisible.value = true
}

// 打开编辑模态框
const openEditModal = (record: API.SpaceVO) => {
  isEdit.value = true
  modalTitle.value = '编辑空间'
  editId.value = record.id
  // 回填表单
  formData.spaceName = record.spaceName
  formData.spaceLevel = record.spaceLevel

  modalVisible.value = true
}

// 提交表单 (兼容 创建 和 更新)
const handleSubmit = async () => {
  submitLoading.value = true
  try {
    let res
    if (isEdit.value && editId.value) {
      // 更新逻辑
      res = await updateSpace({
        id: editId.value,
        ...formData,
      })
    } else {
      // 创建逻辑
      res = await addSpace({
        ...formData,
      })
    }

    if (res.data.code === 0) {
      message.success(isEdit.value ? '修改成功' : '创建成功')
      modalVisible.value = false
      await fetchData() // 刷新列表
    } else {
      message.error((isEdit.value ? '修改' : '创建') + '失败，' + res.data.message)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    message.error('操作失败')
  } finally {
    submitLoading.value = false
  }
}

// 页面加载
onMounted(() => {
  fetchData()
  fetchSpaceLevelList()
})
/**
 * 根据用量获取进度条颜色
 * @param current 当前值
 * @param max 最大值
 */
const getUsageColor = (current: number, max: number) => {
  if (!max) return '#52c41a' // 避免除以0
  const percent = current / max
  if (percent > 0.9) return '#ff4d4f' // 红色 (危险)
  if (percent > 0.8) return '#faad14' // 橙色 (警告)
  return '#1677ff' // 蓝色 (正常)
}
</script>

<style scoped>
/* 覆盖 Ant Design Form 默认的 margin-bottom，让搜索栏更紧凑 */
#spaceManagePage :deep(.ant-form-item) {
  margin-bottom: 10px;
}

/* 强制表头居中 */
#spaceManagePage :deep(.ant-table-column-title) {
  text-align: center;
}

/* 级别介绍条目 */
.level-item {
  margin-top: 8px;
  font-size: 13px;
  color: #666;
}
/* --- 使用情况列样式 (定长对齐版) --- */
.usage-bar-container {
  width: 100%;
  padding: 0 4px;
}

.usage-row {
  display: flex;
  align-items: center;
  /* 确保行内元素垂直居中 */
}

.usage-label {
  font-size: 12px;
  /* 固定宽度：左侧标签统一宽度 */
  width: 32px;
  text-align: left;
  flex-shrink: 0; /* 防止被挤压 */
}

.usage-progress {
  /* 核心：自动充满中间剩余空间 */
  flex: 1;
  margin: 0 8px; /* 进度条左右间距 */
  display: flex;
  align-items: center;
}

.usage-progress .ant-progress {
  margin-bottom: 0;
  line-height: 1;
  width: 100%; /* 确保内部进度条充满容器 */
}

.usage-text {
  font-size: 12px;
  color: #666;
  /* 固定宽度：右侧数值统一宽度，确保进度条右侧对齐 */
  width: 60px;
  text-align: right; /* 数字右对齐更整齐 */
  flex-shrink: 0;

  /* 超出部分省略，防止数字过大破坏布局（可选）*/
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
