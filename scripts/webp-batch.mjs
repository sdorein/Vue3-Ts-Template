// scripts/webp-batch.mjs
import WebPGenerator from './generate-webp.mjs'
import { existsSync } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function batchGenerate() {
  console.log('🎨 批量生成 WebP 图片\n')
  
  // 1. 处理所有 assets 目录下的图片
  const assetsDir = path.resolve(__dirname, '../src/assets')
  
  if (!existsSync(assetsDir)) {
    console.log(`❌ 目录不存在: ${assetsDir}`)
    console.log('💡 请创建 src/assets 目录并添加图片文件')
    return
  }
  
  console.log('1. 处理所有 assets 目录下的图片...')
  const allGenerator = new WebPGenerator({
    sourceDir: assetsDir,
    quality: 85,
    effort: 5,
    exclude: /node_modules|\.(svg|webp)$/i
  })
  await allGenerator.generate()
  
  // 2. 检查子目录
  const subdirs = [
    { name: 'images', quality: 80, effort: 4 },
    { name: 'large', quality: 90, effort: 6, resize: { width: 1920 } },
    { name: 'avatars', quality: 95, effort: 6, resize: { width: 200, height: 200 } },
    { name: 'banners', quality: 90, effort: 5 },
    { name: 'icons', quality: 100, effort: 6, resize: { width: 128, height: 128 } }
  ]
  
  for (const dir of subdirs) {
    const dirPath = path.join(assetsDir, dir.name)
    if (existsSync(dirPath)) {
      console.log(`\n${subdirs.indexOf(dir) + 2}. 处理 ${dir.name} 目录...`)
      const generator = new WebPGenerator({
        sourceDir: dirPath,
        quality: dir.quality,
        effort: dir.effort,
        resize: dir.resize,
        exclude: /node_modules|\.(svg|webp)$/i
      })
      await generator.generate()
    }
  }
  
  console.log('\n✨ 批量转换完成！')
}

batchGenerate().catch(console.error)