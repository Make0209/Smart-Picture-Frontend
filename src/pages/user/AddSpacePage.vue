<template>
  <div id="addSpacePage">
    <a-row justify="center">
      <a-col :xs="24" :sm="20" :md="16" :lg="12">
        <a-card :title="cardTitle" class="main-card">
          <a-form layout="vertical" :model="formData" @finish="handleSubmit">
            <a-form-item
              label="空间名称"
              name="spaceName"
              :rules="[{ required: true, message: '请输入空间名称' }]"
            >
              <a-input
                v-model:value="formData.spaceName"
                placeholder="为你的空间起个名字（如：摄影作品集）"
                size="large"
                allow-clear
              />
            </a-form-item>

            <a-form-item label="空间级别" name="spaceLevel">
              <a-radio-group v-model:value="formData.spaceLevel" class="level-radio-group">
                <a-row :gutter="[16, 16]">
                  <a-col :span="8" v-for="option in SPACE_LEVEL_OPTIONS" :key="option.value">
                    <a-radio-button :value="option.value" class="level-radio-btn">
                      {{ option.label }}
                    </a-radio-button>
                  </a-col>
                </a-row>
              </a-radio-group>
            </a-form-item>

            <div class="level-comparison">
              <div class="comparison-title">当前级别权益详情</div>
              <a-row :gutter="16">
                <a-col :span="12">
                  <div class="benefit-item">
                    <div class="benefit-label">存储容量</div>
                    <div class="benefit-value">
                      {{ currentLevelInfo?.maxSize ? formatSize(currentLevelInfo.maxSize) : '-' }}
                    </div>
                  </div>
                </a-col>
                <a-col :span="12">
                  <div class="benefit-item">
                    <div class="benefit-label">图片额度</div>
                    <div class="benefit-value">{{ currentLevelInfo?.maxCount ?? '-' }} 张</div>
                  </div>
                </a-col>
              </a-row>
            </div>

            <a-form-item style="margin-top: 32px">
              <a-button type="primary" html-type="submit" size="large" block :loading="loading">
                {{ isEdit ? '保存修改' : '立即创建' }}
              </a-button>
            </a-form-item>
          </a-form>

          <a-divider />

          <div class="upgrade-guide">
            <a-alert type="info" show-icon>
              <template #message>
                <span style="font-size: 13px">
                  需要更高配额？请联系管理员
                  <a href="https://gitee.com/kefanM" target="_blank" class="admin-link">@可凡</a>
                  申请升级。
                </span>
              </template>
            </a-alert>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { addSpace, listSpaceLevel, getSpaceVoById, updateSpace } from '@/api/SpaceController'
import { useRoute, useRouter } from 'vue-router'
import {
  SPACE_LEVEL_ENUM,
  SPACE_LEVEL_OPTIONS,
  SPACE_TYPE_ENUM,
  SPACE_TYPE_MAP,
} from '@/constans/space'
import { formatSize } from '@/utils'

const router = useRouter()
const route = useRoute()

const formData = reactive<API.SpaceAddDTO | API.SpaceUpdateDTO>({
  spaceName: '',
  spaceLevel: SPACE_LEVEL_ENUM.COMMON,
})

const loading = ref(false)
const spaceLevelList = ref<API.SpaceLevelVO[]>([])
const isEdit = computed(() => !!route.query.id)

// 计算当前选中级别的权益信息
const currentLevelInfo = computed(() => {
  return spaceLevelList.value.find((item) => item.value === formData.spaceLevel)
})

// 获取老数据（编辑模式）
const getOldSpace = async () => {
  const id = route.query?.id
  if (id) {
    const res = await getSpaceVoById({ id: id as any })
    if (res.data.code === 0 && res.data.data) {
      formData.spaceName = res.data.data.spaceName
      formData.spaceLevel = res.data.data.spaceLevel
    }
  }
}

// 获取空间级别列表
const fetchSpaceLevelList = async () => {
  const res = await listSpaceLevel()
  if (res.data.code === 0) {
    spaceLevelList.value = res.data.data
  }
}

const handleSubmit = async () => {
  loading.value = true
  try {
    let res
    if (isEdit.value) {
      res = await updateSpace({
        id: route.query.id as any,
        ...formData,
      })
    } else {
      res = await addSpace({ ...formData, spaceType: spaceType.value })
    }

    if (res.data.code === 0) {
      message.success('操作成功')
      await router.push(`/space/${res.data.data || route.query.id}`)
    } else {
      message.error('操作失败：' + res.data.message)
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSpaceLevelList()
  getOldSpace()
})

// 空间类别
const spaceType = computed(() => {
  if (route.query?.type) {
    return Number(route.query.type)
  }
  return SPACE_TYPE_ENUM.PRIVATE
})

// 动态标题
const cardTitle = computed(() => {
  if (isEdit.value) {
    return '修改空间信息'
  }
  return `创建${SPACE_TYPE_MAP[spaceType.value]}`
})

</script>

<style scoped>
#addSpacePage {
  padding: 40px 20px;
  min-height: calc(100vh - 64px);
}

.main-card {
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

/* 级别选择按钮样式 */
.level-radio-group {
  width: 100%;
}

.level-radio-btn {
  width: 100%;
  text-align: center;
  height: 40px;
  line-height: 40px;
  border-radius: 6px !important;
}

/* 权益展示区 */
.level-comparison {
  margin-top: 24px;
  padding: 20px;
  border-radius: 8px;
}

.comparison-title {
  font-weight: 600;
  margin-bottom: 16px;
}

.benefit-item {
  text-align: center;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid;
}

.benefit-label {
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}

.benefit-value {
  font-size: 18px;
  font-weight: bold;
  color: #1890ff;
}

.admin-link {
  font-weight: 500;
  margin: 0 4px;
}

.upgrade-guide {
  margin-top: 16px;
}

/* 响应式调整 */
@media (max-width: 576px) {
  #addSpacePage {
    padding: 10px;
  }
}
</style>
