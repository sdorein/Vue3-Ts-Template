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
import viteImagemin from 'vite-plugin-imagemin';


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
     viteImagemin({
       disable: process.env.NODE_ENV !== 'production',
      // 启用详细日志
      verbose: true,
      
      // 配置不同的图片格式优化器
      gifsicle: {
        optimizationLevel: 7,  // 优化级别 1-7
        interlaced: false,     // 交错 GIF
      },
      optipng: {
        optimizationLevel: 7,  // 优化级别 0-7
      },
      mozjpeg: {
        quality: 80,           // JPEG 质量 0-100
        progressive: true,     // 渐进式 JPEG
      },
      pngquant: {
        quality: [0.8, 0.9],   // 质量范围
        speed: 4,              // 速度 1-11，速度越快质量越低
      },
      svgo: {
        plugins: [
          {
            name: 'removeViewBox',
          },
          {
            name: 'removeEmptyAttrs',
            active: false,     // 不禁用空属性移除
          },
          {
            name: 'removeUselessStrokeAndFill',
            active: false,     // 不禁用无用描边和填充
          },
        ],
      },
      // WebP 配置 - 自动转换 JPG/PNG 为 WebP
      webp: {
        quality: 80,           // 质量 0-100
        lossless: false,       // 无损压缩
        // effort: 6,             // 压缩努力程度 0-6
        alphaQuality: 100,     // 透明度质量
        method: 6,             // 压缩方法 0-6
        autoFilter: true,      // 自动过滤
        sharpness: 0,          // 锐度
      },
    }),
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
