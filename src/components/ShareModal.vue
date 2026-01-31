<template>
  <a-modal
    v-model:visible="visible"
    :title="title"
    :footer="false"
    @cancel="closeModal"
    :width="400"
    centered
    class="share-modal"
  >
    <div class="share-content">
      <div class="share-section">
        <div class="section-header">
          <link-outlined class="section-icon" />
          <span class="section-title">复制链接分享</span>
        </div>
        <div class="link-copy-wrapper">
          <a-typography-paragraph :copyable="{ tooltip: '点击复制' }" class="share-link-text">
            {{ link }}
          </a-typography-paragraph>
        </div>
      </div>

      <a-divider style="margin: 20px 0" />

      <div class="share-section qr-section">
        <div class="section-header">
          <qrcode-outlined class="section-icon" />
          <span class="section-title">手机扫码查看</span>
        </div>
        <div class="qr-code-container">
          <a-qrcode :value="link" :size="200" bordered="false" class="custom-qrcode" />
          <p class="qr-tips">使用手机浏览器或微信扫码</p>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, defineExpose, defineProps, withDefaults } from 'vue'
import { LinkOutlined, QrcodeOutlined } from '@ant-design/icons-vue'

interface Props {
  title?: string
  link?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '分享图片',
  link: 'https://example.com/share',
})

const visible = ref(false)

const openModal = () => {
  visible.value = true
}

const closeModal = () => {
  visible.value = false
}

defineExpose({
  openModal,
})
</script>

<style scoped>
.share-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
}

.share-content {
  padding: 8px 4px;
}

.share-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.section-icon {
  font-size: 18px;
  color: #1890ff;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  /* 自动跟随主题文字颜色 */
}

/* 链接显示区域样式 */
.link-copy-wrapper {
  background: rgba(0, 0, 0, 0.03); /* 适配浅色 */
  padding: 12px;
  border-radius: 8px;
  border: 1px dashed rgba(0, 0, 0, 0.1);
}

/* 深色模式下的背景微调 */
:deep(.ant-modal-root) .dark .link-copy-wrapper {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.share-link-text {
  margin-bottom: 0 !important;
  word-break: break-all;
  color: #1890ff;
}

/* 二维码区域样式 */
.qr-section {
  align-items: center;
}

.qr-code-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.custom-qrcode {
  padding: 0 !important;
}

.qr-tips {
  margin-top: 12px;
  font-size: 12px;
  color: #999;
  margin-bottom: 0;
}
</style>
