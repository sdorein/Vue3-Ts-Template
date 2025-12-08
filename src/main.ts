import { createApp } from 'vue';
import { createPinia } from 'pinia';
import './style.css';
import 'virtual:uno.css';
import App from './App.vue';
import router from './router';

const app = createApp(App);
app.use(router);

const pinia = createPinia(); // 创建Pinia实例

app.use(pinia); // 注册Pinia
app.mount('#app');
