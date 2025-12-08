// stores/user.js
import { defineStore } from 'pinia';
console.log('useAppStore');

export const useAppStore = defineStore('app', {
  // State：返回初始状态的对象
  state: () => ({
    name: '火云山系统',
  }),

  // Getters：定义计算属性
  getters: {
    greeting(state:any) {
      return `你好，${state.name}！`;
    },
  },

  // Actions：定义业务方法
  actions: {
    setName(name: string) {
      console.log('setName', name);
      this.name = name; // 直接修改state（无需mutations）
    },
  },
});
