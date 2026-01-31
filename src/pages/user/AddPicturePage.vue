<script setup lang="ts">
import PictureUpload from '@/components/PictureUpload.vue'
import UrlPictureUpload from '@/components/UrlPictureUpload.vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { editPicture, getPictureVoById, listPictureTagCategory } from '@/api/PictureController.ts'

const picture = ref<API.PictureVO>()
const showForm = ref(false)
const pictureForm = reactive<API.PictureEditDTO>({})
const router = useRouter()
const route = useRoute()

const onSuccess = (newPicture: API.PictureVO) => {
  picture.value = newPicture
  pictureForm.name = newPicture.name
  showForm.value = true
}

const handleSubmit = async (values: any) => {
  const pictureId = picture.value?.id
  if (!pictureId) {
    message.error('请先上传图片')
    return
  }
  const res = await editPicture({
    id: pictureId,
    spaceId: spaceId.value,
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

const getOldPicture = async () => {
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
      showForm.value = true
    }
  }
}

onMounted(() => {
  getTagCategoryOptions()
  getOldPicture()
})

// 空间 id
// ✅ 修复：直接返回字符串，不要转换
const spaceId = computed(() => {
  return (route.query?.spaceId as string) ?? undefined
})
</script>

<template>
  <div id="addPicturePage">
    <h2 style="margin-bottom: 16px">
      {{ route.query?.id ? '修改图片' : '创建图片' }}
    </h2>
    <a-typography-paragraph v-if="spaceId" type="secondary">
      保存至空间：<a :href="`/user/space/${spaceId}`" target="_blank">{{ spaceId }}</a>
    </a-typography-paragraph>

    <a-card :bordered="false">
      <a-row :gutter="[24, 24]">
        <a-col
          :md="showForm ? 12 : 24"
          :xs="24"
          :style="!showForm ? 'display: flex; justify-content: center;' : ''"
        >
          <div class="upload-wrapper" :class="{ 'upload-active': picture?.url }">
            <!-- 文件上传组件 -->
            <PictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />

            <div class="upload-tip" v-if="!picture?.url">
              支持 JPG、PNG、Webp 格式，单张图片不超过 2MB
            </div>

            <!-- 上传成功提示 -->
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
      <UrlPictureUpload
        v-if="!picture?.url"
        :picture="picture"
        :spaceId="spaceId"
        @success="onSuccess"
        class="url-upload-component"
      />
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
  align-items: center; /* 确保内部元素水平居中 */
  overflow: hidden;
  transition: all 0.3s;
}

/* URL上传组件样式 - 宽度合适，水平居中 */
.url-upload-component {
  width: 100%;
  max-width: 500px; /* 增加最大宽度，例如 500px，以展示自适应效果 */
  margin: 24px auto 0;
}

/* 添加到 UrlPictureUpload.vue 的 <style scoped> 中 */
.ant-input-group-compact .ant-input {
  /* 强制让输入框占据所有可用弹性空间 */
  flex-grow: 1;
  /* 确保其最小宽度为0，允许它收缩 */
  min-width: 0;
  /* 确保宽度由 flex 决定 */
  width: auto;
}

/* 上传成功后，边框可以更明显一点 */
.upload-active {
  border-color: rgba(24, 144, 255, 0.5);
  border-style: solid;
  padding: 8px;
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
  color: #52c41a;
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
  background: transparent;
}

.intro-textarea :deep(textarea::-webkit-scrollbar-thumb) {
  background-color: #e5e5e5;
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
.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(50px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(50px);
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
</style>
