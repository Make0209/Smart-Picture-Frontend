<script setup lang="ts">
import PictureUpload from '@/components/PictureUpload.vue'
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { editPicture, getPictureVoById, listPictureTagCategory } from '@/api/PictureController.ts'

const picture = ref<API.PictureVO>()
// 状态控制：是否显示右侧表单，初始为 false
const showForm = ref(false)
const pictureForm = reactive<API.PictureEditDTO>({})
const router = useRouter()
const route = useRoute()

/**
 * 图片上传成功回调
 */
const onSuccess = (newPicture: API.PictureVO) => {
  picture.value = newPicture
  pictureForm.name = newPicture.name
  // 关键：上传成功后显示表单
  showForm.value = true
}

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: any) => {
  const pictureId = picture.value?.id
  if (!pictureId) {
    message.error('请先上传图片')
    return
  }
  const res = await editPicture({
    id: pictureId,
    ...values,
  })
  if (res.data.code === 0 && res.data.data) {
    message.success(route.query?.id ? '修改成功' : '创建成功')
    await router.push({
      path: `/picture/${pictureId}`,
    })
  } else {
    message.error((route.query?.id ? '修改失败，' : '创建失败，') + res.data.message)
  }
}

const categoryOptions = ref<string[]>([])
const tagOptions = ref<string[]>([])

/**
 * 获取标签和分类选项
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => ({
      value: data,
      label: data,
    }))
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: string) => ({
      value: data,
      label: data,
    }))
  } else {
    message.error('加载选项失败，' + res.data.message)
  }
}

// 获取老数据
const getOldPicture = async () => {
  // 获取数据
  const id = route.query?.id
  if (id) {
    const res = await getPictureVoById({
      id: id,
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      picture.value = data
      pictureForm.name = data.name
      pictureForm.introduction = data.introduction
      pictureForm.category = data.category
      pictureForm.tags = data.tags
      // 关键：获取老数据成功后显示表单
      showForm.value = true
    }
  }
}

onMounted(() => {
  getTagCategoryOptions()
  getOldPicture()
})
</script>

<template>
  <div id="addPicturePage">
    <h2 style="margin-bottom: 16px">
      {{ route.query?.id ? '修改图片' : '创建图片' }}
    </h2>
    <a-card :bordered="false">
      <a-row :gutter="[24, 24]">
        <a-col
          :md="showForm ? 12 : 24"
          :xs="24"
          :style="!showForm ? 'display: flex; justify-content: center;' : ''"
        >
          <div class="upload-wrapper" :class="{ 'upload-active': picture?.url }">
            <PictureUpload :picture="picture" :onSuccess="onSuccess" />
            <div class="upload-tip" v-if="!picture?.url">
              支持 JPG、PNG 格式，单张图片不超过 2MB
            </div>
            <div class="upload-success-tip" v-else>图片已就绪，请填写右侧信息。</div>
          </div>
        </a-col>

        <transition name="slide-fade">
          <a-col :md="12" :xs="24" v-if="showForm">
            <a-form layout="vertical" :model="pictureForm" @finish="handleSubmit">
              <a-form-item
                label="名称"
                name="name"
                :rules="[{ required: true, message: '请输入名称' }]"
              >
                <a-input v-model:value="pictureForm.name" placeholder="请输入图片名称" />
              </a-form-item>

              <a-form-item label="简介" name="introduction">
                <a-textarea
                  v-model:value="pictureForm.introduction"
                  placeholder="请输入图片简介"
                  :maxlength="500"
                  showCount
                  allowClear
                  class="intro-textarea"
                />
              </a-form-item>

              <a-form-item label="分类" name="category">
                <a-auto-complete
                  v-model:value="pictureForm.category"
                  :options="categoryOptions"
                  placeholder="请输入或选择分类"
                  allowClear
                />
              </a-form-item>

              <a-form-item label="标签" name="tags">
                <a-select
                  v-model:value="pictureForm.tags"
                  :options="tagOptions"
                  mode="tags"
                  placeholder="请输入或选择标签"
                  allowClear
                />
              </a-form-item>

              <a-form-item>
                <a-button type="primary" html-type="submit" style="width: 100%; margin-top: 16px">
                  {{ route.query?.id ? '修改' : '创建' }}
                </a-button>
              </a-form-item>
            </a-form>
          </a-col>
        </transition>
      </a-row>
    </a-card>
  </div>
</template>

<style scoped>
#addPicturePage {
  max-width: 1080px;
  margin: 0 auto;
}

/* 上传区域包装器 */
.upload-wrapper {
  width: 100%;
  height: 500px;
  background-color: rgba(128, 128, 128, 0.05);
  border: 1px dashed rgba(128, 128, 128, 0.2);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  transition: all 0.3s;
}

/* 上传成功后，边框可以更明显一点 */
.upload-active {
  border-color: rgba(24, 144, 255, 0.5); /* 使用 Ant Design Primary Color */
  border-style: solid; /* 变为实线 */
  padding: 8px; /* 减小一点内边距，让图片有更多空间 */
}

.upload-wrapper:hover {
  border-color: rgba(128, 128, 128, 0.5);
}

.upload-tip,
.upload-success-tip {
  margin-top: 8px;
  color: #888;
  font-size: 12px;
  text-align: center;
}

.upload-success-tip {
  color: #52c41a; /* 成功绿色 */
  font-weight: bold;
}

/* a-textarea 本体高度直接锁死 */
.intro-textarea {
  height: 110px !important;
  resize: none !important;
}

/* AntD 内部真实 textarea */
.intro-textarea :deep(textarea) {
  height: 110px !important;
  resize: none !important;
  overflow-y: auto;
}

/* ===== Webkit 浏览器（Chrome / Edge / Safari） ===== */
.intro-textarea :deep(textarea::-webkit-scrollbar) {
  width: 6px;
}

.intro-textarea :deep(textarea::-webkit-scrollbar-track) {
  background: transparent; /* 和 textarea 背景融在一起 */
}

.intro-textarea :deep(textarea::-webkit-scrollbar-thumb) {
  background-color: #e5e5e5; /* 浅灰色 */
  border-radius: 4px;
}

.intro-textarea :deep(textarea::-webkit-scrollbar-thumb:hover) {
  background-color: #d0d0d0;
}

/* ===== Firefox ===== */
.intro-textarea :deep(textarea) {
  scrollbar-width: thin;
  scrollbar-color: #e5e5e5 transparent;
}

/* ------------------- 过渡动画 ------------------- */
/* 动画：从右侧滑入 (slide-fade) */
/* 动画开始时的样式：完全透明且向右移动 50px */
.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(50px);
}

/* 动画结束时的样式：完全透明且向右移动 50px (用于离开动画) */
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(50px);
}

/* 过渡效果设置 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); /* 使用弹性过渡曲线 */
}
</style>
