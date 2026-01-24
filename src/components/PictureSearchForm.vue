<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import { listPictureTagCategory } from '@/api/PictureController.ts'
import { SearchOutlined } from '@ant-design/icons-vue'

interface Props {
  onSearch?: (searchParams: API.PictureQueryDTO) => void
}

const props = defineProps<Props>()
// 搜索条件
const searchParams = reactive<API.PictureQueryDTO>({})

// 获取数据
const doSearch = () => {
  props.onSearch?.(searchParams)
}
const dateRange = ref<[]>([])

/**
 * 日期范围更改时触发
 * @param dates
 * @param dateStrings
 */
const onRangeChange = (dates: any[], dateStrings: string[]) => {
  if (dates.length < 2) {
    searchParams.startEditTime = undefined
    searchParams.endEditTime = undefined
  } else {
    searchParams.startEditTime = dates[0].toDate()
    searchParams.endEditTime = dates[1].toDate()
  }
}

const rangePresets = ref([
  { label: '过去 7 天', value: [dayjs().add(-7, 'd'), dayjs()] },
  { label: '过去 14 天', value: [dayjs().add(-14, 'd'), dayjs()] },
  { label: '过去 30 天', value: [dayjs().add(-30, 'd'), dayjs()] },
  { label: '过去 90 天', value: [dayjs().add(-90, 'd'), dayjs()] },
])
const categoryOptions = ref<string[]>([])
const tagOptions = ref<string[]>([])

// 获取标签和分类选项
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    // 转换成下拉选项组件接受的格式
    tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
  } else {
    message.error('加载选项失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})
// 清理
const doClear = () => {
  // 取消所有对象的值
  Object.keys(searchParams).forEach((key) => {
    searchParams[key] = undefined
  })
  dateRange.value = []
  props.onSearch?.(searchParams)
}

const picFormatOptions = [
  { label: 'JPG', value: 'jpg' },
  { label: 'JPEG', value: 'jpeg' },
  { label: 'PNG', value: 'png' },
  { label: 'WEBP', value: 'webp' },
]
</script>

<template>
  <div class="picture-search-form">
    <a-form :model="searchParams" @finish="doSearch">
      <a-row :gutter="[16, 16]">
        <a-col :xs="24" :sm="12" :md="8" :lg="6">
          <a-form-item label="关键词" name="searchText">
            <a-input v-model:value="searchParams.searchText" placeholder="名称、简介" allow-clear />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8" :lg="6">
          <a-form-item label="分类" name="category">
            <a-auto-complete
              v-model:value="searchParams.category"
              :options="categoryOptions"
              placeholder="请输入分类"
              allowClear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8" :lg="6">
          <a-form-item label="标签" name="tags">
            <a-select
              v-model:value="searchParams.tags"
              mode="tags"
              placeholder="请输入标签"
              :options="tagOptions"
              allowClear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="24" :md="12" :lg="6">
          <a-form-item label="日期范围">
            <a-range-picker
              style="width: 100%"
              v-model:value="dateRange"
              format="YYYY/MM/DD"
              :presets="rangePresets"
              @change="onRangeChange"
            />
          </a-form-item>
        </a-col>

        <a-col :xs="12" :sm="8" :md="6" :lg="4">
          <a-form-item label="名称" name="name">
            <a-input v-model:value="searchParams.name" placeholder="图片名" allow-clear />
          </a-form-item>
        </a-col>

        <a-col :xs="12" :sm="8" :md="6" :lg="4">
          <a-form-item label="格式" name="picFormat">
            <a-select
              v-model:value="searchParams.picFormat"
              style="width: 100%"
              placeholder="选择格式"
              :options="picFormatOptions"
              allow-clear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="12" :sm="8" :md="4" :lg="4">
          <a-form-item label="最小宽度">
            <a-input-number v-model:value="searchParams.picWidth" style="width: 100%" placeholder="输入最小宽度" />
          </a-form-item>
        </a-col>

        <a-col :xs="12" :sm="8" :md="4" :lg="4">
          <a-form-item label="最小高度">
            <a-input-number v-model:value="searchParams.picHeight" style="width: 100%" placeholder="输入最小高度" />
          </a-form-item>
        </a-col>

        <a-col
          :xs="24"
          :sm="24"
          :md="12"
          :lg="8"
          style="
            display: flex;
            align-items: flex-end;
            justify-content: flex-end;
            padding-bottom: 24px;
          "
        >
          <a-space style="padding-bottom: 0">
            <a-button type="primary" html-type="submit" style="width: 80px"
              ><SearchOutlined /> 搜索</a-button
            >
            <a-button html-type="reset" @click="doClear" style="width: 80px">重置</a-button>
          </a-space>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<style scoped>
.picture-search-form {
  border-radius: 8px;
  border: 1px dashed gray;
  margin-bottom: 24px;
  padding: 20px 20px 0;
}

/* 调整表单项底部的间距 */
:deep(.ant-form-item) {
  margin-bottom: 0;
}
</style>
