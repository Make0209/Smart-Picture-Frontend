<template>
  <a-form layout="inline" :model="searchParams" @finish="doSearch" style="margin-bottom: 10px">
    <a-form-item label="账号">
      <a-input v-model:value="searchParams.userAccount" placeholder="输入账号" allow-clear />
    </a-form-item>
    <a-form-item label="用户名">
      <a-input v-model:value="searchParams.userName" placeholder="输入用户名" allow-clear />
    </a-form-item>
    <a-form-item label="简介">
      <a-input v-model:value="searchParams.userProfile" placeholder="输入用户名" allow-clear />
    </a-form-item>
    <a-form-item label="用户角色">
      <a-select v-model:value="searchParams.userRole" placeholder="请选择用户角色" allow-clear>
        <a-select-option value="admin">管理员</a-select-option>
        <a-select-option value="user">普通用户</a-select-option>
      </a-select>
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
  >
    <template #bodyCell="{ column, record }">
      <!-- ID列 -->
      <template v-if="column.key === 'id'">
        <a-tooltip :title="record.id">
          <span class="ellipsis-text">{{ record.id }}</span>
        </a-tooltip>
      </template>

      <!-- 账号列 -->
      <template v-else-if="column.key === 'userAccount'">
        <a-tooltip :title="record.userAccount">
          <span class="ellipsis-text">{{ record.userAccount }}</span>
        </a-tooltip>
      </template>

      <!-- 头像列 -->
      <template v-else-if="column.key === 'userAvatar'">
        <a-tooltip :title="record.userName">
          <a-avatar :src="record.userAvatar" :size="40">
            {{ record.userName?.charAt(0) }}
          </a-avatar>
        </a-tooltip>
      </template>

      <!-- 用户名列 - 带下拉查看或 Tooltip -->
      <template v-else-if="column.key === 'userName'">
        <!-- 如果用户名过长，使用下拉菜单 -->
        <!-- 如果用户名不长，使用 Tooltip -->
        <a-tooltip :title="record.userName">
          <span class="ellipsis-text">{{ record.userName }}</span>
        </a-tooltip>
      </template>

      <!-- 简介列 - 带下拉查看或 Tooltip -->
      <template v-else-if="column.key === 'userProfile'">
        <!-- 如果简介过长，使用下拉菜单 -->
        <a-dropdown v-if="record.userProfile && record.userProfile.length > 15">
          <span class="ellipsis-text">{{ record.userProfile }}</span>
          <template #overlay>
            <a-menu>
              <a-menu-item disabled>
                <div style="max-width: 300px; word-wrap: break-word; white-space: normal">
                  {{ record.userProfile }}
                </div>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
        <!-- 如果简介不长，使用 Tooltip -->
        <a-tooltip v-else :title="record.userProfile || '-'">
          <span class="ellipsis-text">{{ record.userProfile || '-' }}</span>
        </a-tooltip>
      </template>

      <!-- 用户角色列 - 使用 tag，不需要 Tooltip -->
      <template v-else-if="column.key === 'userRole'">
        <a-tag :color="getRoleColor(record.userRole)">
          {{ getRoleText(record.userRole) }}
        </a-tag>
      </template>

      <!-- 创建时间列 - 格式化显示，带 Tooltip -->
      <template v-else-if="column.key === 'createTime'">
        <a-tooltip :title="record.createTime">
          <span class="ellipsis-text">{{ formatDateTime(record.createTime) }}</span>
        </a-tooltip>
      </template>

      <!-- 更新时间列 - 格式化显示，带 Tooltip -->
      <template v-else-if="column.key === 'updateTime'">
        <a-tooltip :title="record.updateTime">
          <span class="ellipsis-text">{{ formatDateTime(record.updateTime) }}</span>
        </a-tooltip>
      </template>

      <!-- 操作列 -->
      <template v-else-if="column.key === 'action'">
        <a-space :size="8">
          <a-button
            type="primary"
            ghost
            size="small"
            class="action-btn edit-btn"
            @click="handleEdit(record)"
          >
            编辑
          </a-button>
          <a-popconfirm
            placement="topRight"
            ok-text="确定"
            cancel-text="取消"
            @confirm="handleDelete(record)"
          >
            <template #title>
              <div class="delete-confirm">
                <p class="delete-confirm-title">确定要删除该用户吗？</p>
                <p class="delete-confirm-subtitle">用户名: {{ record.userName }}</p>
              </div>
            </template>
            <a-button type="primary" danger ghost size="small" class="action-btn delete-btn">
              删除
            </a-button>
          </a-popconfirm>
        </a-space>
      </template>
    </template>
  </a-table>
</template>

<script lang="ts" setup>
import { message } from 'ant-design-vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { listUserVoByPage, userDelete } from '@/api/UserController.ts'
import { SearchOutlined} from '@ant-design/icons-vue'

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 80,
    ellipsis: true,
  },
  {
    title: '账号',
    dataIndex: 'userAccount',
    key: 'userAccount',
    width: 120,
    ellipsis: true,
  },
  {
    title: '用户名',
    dataIndex: 'userName',
    key: 'userName',
    width: 150,
    ellipsis: true,
  },
  {
    title: '头像',
    dataIndex: 'userAvatar',
    key: 'userAvatar',
    width: 80,
    align: 'center',
  },
  {
    title: '简介',
    dataIndex: 'userProfile',
    key: 'userProfile',
    width: 200,
    ellipsis: true,
  },
  {
    title: '用户角色',
    dataIndex: 'userRole',
    key: 'userRole',
    width: 100,
    align: 'center',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
    ellipsis: true,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
    align: 'center',
  },
]

// 数据
const dataList = ref([])
const total = ref(0)
const loading = ref(false)

// 搜索条件
const searchParams = reactive<API.UserQueryDTO>({
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'ascend',
})

// 获取数据
const doSearch = () => {
  // 重置页码
  searchParams.current = 1
  fetchData()
}

// 获取用户角色的颜色
const getRoleColor = (role: string) => {
  const roleColorMap: Record<string, string> = {
    admin: 'green',
    user: 'blue',
    vip: 'gold',
  }
  return roleColorMap[role] || 'default'
}

// 获取用户角色的文本
const getRoleText = (role: string) => {
  const roleTextMap: Record<string, string> = {
    admin: '管理员',
    user: '普通用户',
    vip: 'VIP用户',
  }
  return roleTextMap[role] || role
}

// 格式化日期时间
const formatDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '-'
  try {
    const date = new Date(dateTimeStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  } catch (error) {
    return dateTimeStr
  }
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const res = await listUserVoByPage({
      ...searchParams,
    })
    if (res.data.data) {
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

// 分页参数
const pagination = computed(() => {
  return {
    current: searchParams.current ?? 1,
    pageSize: searchParams.pageSize ?? 10,
    total: total.value,
    showSizeChanger: true,
    showTotal: (total: number) => `共 ${total} 条`,
    pageSizeOptions: ['10', '20', '50', '100'],
  }
})

// 表格变化处理
const doTableChange = (page: any) => {
  searchParams.current = page.current
  searchParams.pageSize = page.pageSize
  fetchData()
}

// 编辑用户
const handleEdit = (record: any) => {
  message.info(`编辑用户: ${record.userName}`)
  // 这里添加编辑逻辑
}

// 删除用户
const handleDelete = async (record: any) => {
  try {
    const res = await userDelete({ id: record.id })
    if (res.data.code === 0) {
      message.success('删除成功')
      // 如果当前页只有一条数据且不是第一页，则跳转到上一页
      if (dataList.value.length === 1 && searchParams.current > 1) {
        searchParams.current--
      }
      await fetchData()
    } else {
      message.error('删除失败：' + res.data.message)
    }
  } catch (error) {
    message.error('删除失败')
  }
}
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

/* 删除确认弹窗样式 */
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
