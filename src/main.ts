import { createApp } from 'vue' // 导入 Vue 的 createApp 函数，用于创建 Vue 应用实例
import { createPinia } from 'pinia' // 导入 Pinia 的 createPinia 函数，用于创建状态管理库的实例
import App from './App.vue' // 导入根组件 App.vue
import router from './router' // 导入路由配置
import Antd from 'ant-design-vue' // 导入 Ant Design 组件库
import 'ant-design-vue/dist/reset.css' // 导入 Ant Design 的重置样式
import '@/access' // 导入访问控制相关的内容
import Vue3ColorPicker from 'vue3-colorpicker'
import 'vue3-colorpicker/style.css'
import VueCropper from 'vue-cropper'
import 'vue-cropper/dist/index.css'



// 创建 Vue 应用实例
const app = createApp(App)

// 使用 Pinia 状态管理库
app.use(createPinia())

// 使用 Vue 路由器
app.use(router)

// 使用 Ant Design 组件库
app.use(Antd)

app.use(Vue3ColorPicker)

app.use(VueCropper)

// 将应用挂载到 DOM 元素上，挂载点为 id 为 app 的元素
app.mount('#app')
