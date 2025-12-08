// -- vite.config.ts --
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import UnoCSS from 'unocss/vite';
import path from 'path'; // 需安装 @types/node（若未安装）
import Inspect from 'vite-plugin-inspect';
import Pages from 'vite-plugin-pages';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import { visualizer } from 'rollup-plugin-visualizer'; // 可视化分析打包体积
import viteCompression from 'vite-plugin-compression';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    Pages({
      dirs: 'src/views', // 指定 views 目录
      extensions: ['vue'], // 只处理 .vue 文件
    }),
    Inspect(), // 自动导入 API
    AutoImport({
      resolvers: [ElementPlusResolver()],
      // 自动导入 Vue 相关函数，如：ref, reactive, toRef 等
      imports: ['vue'],
    }),
    // 自动导入组件
    Components({
      resolvers: [
        // 自动导入 Element Plus 组件
        ElementPlusResolver(),
      ],
      // 组件名称转换方式：保持原样
      directoryAsNamespace: false,
    }),
    viteCompression({
      verbose: true, // 是否在控制台输出压缩结果
      disable: false, // 是否禁用
      threshold: 10240, // 体积大于 threshold 才会被压缩，单位是 b，默认是 0
      algorithm: 'gzip', // 压缩算法，可选 ['gzip', 'brotliCompress', 'deflate']
      ext: '.gz', // 生成的压缩包后缀名
    }),
    // 将 visualizer 插件添加到 plugins 数组中
    visualizer({
      // 打包完成后自动在浏览器打开分析报告
      open: true,
      // 分析报告的文件名
      filename: 'dist/stats.html',
      // 需要分析的 gzip 大小，有助于了解压缩后的实际体积
      gzipSize: true,
      // 需要分析的 brotli 大小
      brotliSize: true,
    }),
  ],
  optimizeDeps: {
    // 👇 关键配置：告诉 Vite 不要预构建这些包
    // Vite 会直接使用它们在 node_modules 中的入口文件
    exclude: ['@monorepo/utils','@monorepo/fycloud-ui'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    },
  },
  build: {
    sourcemap: false, // 生成独立Source Map文件
    minify: 'terser', // 确保使用 terser 进行压缩
    terserOptions: {
      compress: {
        drop_console: true, // 移除所有 console
        drop_debugger: true, // 移除 debugger
      },
    } as any,
  },
});
