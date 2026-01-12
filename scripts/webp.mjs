// scripts/webp.mjs - 修复版本
import sharp from 'sharp'
import { readdir, stat, mkdir, access } from 'fs/promises'
import { join, relative, dirname, extname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function generateWebP() {
  console.log('🖼️  开始转换图片为 WebP...\n')
  
  // 从 src/assets 开始，而不是 src/assets/images
  const sourceDir = join(__dirname, '..', 'src', 'assets')
  
  try {
    await access(sourceDir)
    console.log(`📁 扫描目录: ${sourceDir}`)
  } catch {
    console.log(`❌ 目录不存在: ${sourceDir}`)
    console.log('💡 请创建 src/assets 目录并添加图片文件')
    console.log('   运行: mkdir -p src/assets')
    return
  }
  
  let stats = {
    total: 0,
    converted: 0,
    skipped: 0,
    failed: 0
  }
  
  // 递归处理目录
  await processDirectory(sourceDir, stats)
  
  // 输出统计
  console.log('\n📊 转换统计:')
  console.log(`   扫描文件数: ${stats.total}`)
  console.log(`   ✅ 成功转换: ${stats.converted}`)
  console.log(`   ⏭️  跳过: ${stats.skipped}`)
  console.log(`   ❌ 失败: ${stats.failed}`)
  
  if (stats.converted > 0) {
    console.log('\n🎉 WebP 图片生成完成！')
    console.log('💡 现在可以在代码中使用 .webp 文件了')
  } else if (stats.total === 0) {
    console.log('\n📭 没有找到图片文件')
    console.log('💡 请将图片放入 src/assets/ 目录')
  }
}

async function processDirectory(dir, stats) {
  try {
    const items = await readdir(dir, { withFileTypes: true })
    
    for (const item of items) {
      const fullPath = join(dir, item.name)
      
      if (item.isDirectory()) {
        // 递归处理子目录
        await processDirectory(fullPath, stats)
      } else if (isImageFile(item.name)) {
        stats.total++
        await convertToWebP(fullPath, dir, stats)
      }
    }
  } catch (error) {
    console.error(`⚠️  读取目录失败: ${dir}`, error.message)
  }
}

function isImageFile(filename) {
  const ext = extname(filename).toLowerCase()
  return ['.png', '.jpg', '.jpeg', '.jpe', '.bmp', '.gif', '.tiff'].includes(ext)
}

async function convertToWebP(inputPath, baseDir, stats) {
  // 跳过已经是 WebP 的文件
  if (inputPath.toLowerCase().endsWith('.webp')) {
    return
  }
  
  const relativePath = relative(baseDir, inputPath)
  
  // 生成 WebP 路径（同目录）
  const webpPath = inputPath.replace(/\.(png|jpe?g|bmp|gif|tiff)$/i, '.webp')
  
  try {
    // 检查 WebP 文件是否已存在
    try {
      await access(webpPath)
      console.log(`⏭️  跳过: ${relativePath}`)
      stats.skipped++
      return
    } catch {
      // 文件不存在，继续转换
    }
    
    // 确保输出目录存在
    await mkdir(dirname(webpPath), { recursive: true })
    
    // 获取原文件大小
    const inputStat = await stat(inputPath)
    const originalSize = inputStat.size
    
    // 转换图片
    await sharp(inputPath)
      .webp({ 
        quality: 85,
        effort: 6,
        lossless: false,
        alphaQuality: 100
      })
      .toFile(webpPath)
    
    // 获取转换后文件大小
    const outputStat = await stat(webpPath)
    const newSize = outputStat.size
    const reduction = ((1 - newSize / originalSize) * 100).toFixed(1)
    
    console.log(`✅ ${relativePath}`)
    console.log(`   大小: ${formatBytes(originalSize)} → ${formatBytes(newSize)} (减少 ${reduction}%)`)
    
    stats.converted++
    
  } catch (error) {
    console.error(`❌ 失败: ${relativePath}`, error.message)
    stats.failed++
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 执行
generateWebP().catch(console.error)