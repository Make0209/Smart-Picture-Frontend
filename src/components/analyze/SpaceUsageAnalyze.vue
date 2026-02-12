<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import { getSpaceUsageAnalyze } from '@/api/spaceAnalyzeController.ts'
import { formatSize } from '@/utils'

/**
 * 根据使用率获取进度条颜色
 */
const getProgressColor = (ratio?: number) => {
  const percent = ratio ?? 0
  if (percent < 60) return '#52c41a'
  if (percent < 80) return '#faad14'
  return '#f5222d'
}

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: number
}

const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

// 图表数据
const data = ref<API.SpaceUsageAnalyzeVO>({})
const loading = ref(true)

/**
 * 加载数据
 */
const fetchData = async () => {
  loading.value = true
  const res = await getSpaceUsageAnalyze({
    queryAll: props.queryAll,
    queryPublic: props.queryPublic,
    spaceId: props.spaceId,
  })
  if (res.data.code === 0 && res.data.data) {
    data.value = res.data.data
  } else {
    message.error('获取数据失败，' + res.data.message)
  }
  loading.value = false
}

/**
 * 监听变量，改变时触发数据的重新加载
 */
watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-usage-analyze">
    <a-row :gutter="16">
      <a-col :span="12">
        <a-card title="存储空间" :loading="loading">
          <div class="chart-container">
            <div class="usage-info">
              <span class="used">{{ formatSize(data.usedSize) }}</span>
              <span class="divider">/</span>
              <span class="max">{{ data.maxSize ? formatSize(data.maxSize) : '无限制' }}</span>
            </div>
            <a-progress type="dashboard" :percent="data.sizeUsageRatio ?? 0" :stroke-color="getProgressColor(data.sizeUsageRatio)" />
            <div class="usage-label">已使用 {{ (data.sizeUsageRatio ?? 0).toFixed(1) }}%</div>
          </div>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card title="图片数量" :loading="loading">
          <div class="chart-container">
            <div class="usage-info">
              <span class="used">{{ data.usedCount ?? 0 }}</span>
              <span class="divider">/</span>
              <span class="max">{{ data.maxCount ?? '无限制' }}</span>
            </div>
            <a-progress type="dashboard" :percent="data.countUsageRatio ?? 0" :stroke-color="getProgressColor(data.countUsageRatio)" />
            <div class="usage-label">已使用 {{ (data.countUsageRatio ?? 0).toFixed(1) }}%</div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<style scoped>
.space-usage-analyze {
  margin-bottom: 16px;
}

.chart-container {
  height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.usage-info {
  font-size: 20px;
  font-weight: 500;
}

.usage-info .used {
  color: #1890ff;
  font-weight: 600;
}

.usage-info .divider {
  margin: 0 8px;
}

.usage-label {
  font-size: 14px;
}
</style>
