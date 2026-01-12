// scripts/generate-webp.mjs
import sharp from 'sharp'
import { promises as fs } from 'fs'
import path from 'path'
import { glob } from 'glob'

class WebPGenerator {
  constructor(options = {}) {
    this.options = {
      quality: 80,
      effort: 6,
      lossless: false,
      alphaQuality: 100,
      resize: null,
      include: /\.(png|jpe?g|bmp|gif|tiff)$/i,
      exclude: /node_modules|\.(svg|webp)$/i,
      sourceDir: 'src/assets',
      outputDir: 'src/assets',
      verbose: true,
      overwrite: false,
      ...options
    }
    
    this.stats = {
      total: 0,
      converted: 0,
      skipped: 0,
      failed: 0
    }
  }
  
  async generate() {
    console.log('🚀 开始生成 WebP 图片...\n')
    
    // 检查源目录是否存在
    try {
      await fs.access(this.options.sourceDir)
    } catch {
      console.log(`❌ 目录不存在: ${this.options.sourceDir}`)
      return
    }
    
    // 查找所有图片文件
    const pattern = path.join(this.options.sourceDir, '**/*')
    const files = await glob(pattern, { nodir: true })
    
    this.stats.total = files.length
    
    if (this.stats.total === 0) {
      console.log(`📭 目录为空: ${this.options.sourceDir}`)
      return
    }
    
    console.log(`📁 找到 ${this.stats.total} 个文件`)
    
    for (const file of files) {
      if (this.shouldProcess(file)) {
        await this.convertToWebp(file)
      }
    }
    
    this.printStats()
  }
  
  shouldProcess(filePath) {
    const { include, exclude } = this.options
    
    // 检查是否匹配包含模式
    if (!include.test(filePath)) {
      return false
    }
    
    // 检查是否匹配排除模式
    if (exclude.test(filePath)) {
      return false
    }
    
    return true
  }
  
  async convertToWebp(inputPath) {
    const relativePath = path.relative(this.options.sourceDir, inputPath)
    const webpPath = this.getWebpPath(inputPath)
    
    try {
      // 检查目标文件是否存在且是否覆盖
      if (!this.options.overwrite) {
        try {
          await fs.access(webpPath)
          this.stats.skipped++
          if (this.options.verbose) {
            console.log(`⏭️  跳过: ${relativePath} (WebP 已存在)`)
          }
          return
        } catch {}
      }
      
      // 创建输出目录
      await fs.mkdir(path.dirname(webpPath), { recursive: true })
      
      // 开始转换
      let processor = sharp(inputPath)
      
      // 调整尺寸（如果需要）
      if (this.options.resize) {
        const { width, height } = this.options.resize
        processor = processor.resize(width, height, {
          fit: 'inside',
          withoutEnlargement: true
        })
      }
      
      // 转换为 WebP
      await processor
        .webp({
          quality: this.options.quality,
          effort: this.options.effort,
          lossless: this.options.lossless,
          alphaQuality: this.options.alphaQuality
        })
        .toFile(webpPath)
      
      this.stats.converted++
      
      if (this.options.verbose) {
        const inputSize = (await fs.stat(inputPath)).size
        const outputSize = (await fs.stat(webpPath)).size
        const reduction = ((1 - outputSize / inputSize) * 100).toFixed(1)
        
        console.log(`✅ ${relativePath}`)
        console.log(`   📊 大小: ${this.formatBytes(inputSize)} → ${this.formatBytes(outputSize)} (减少 ${reduction}%)`)
      }
      
    } catch (error) {
      this.stats.failed++
      console.error(`❌ 失败: ${relativePath}`, error.message)
    }
  }
  
  getWebpPath(inputPath) {
    const relativePath = path.relative(this.options.sourceDir, inputPath)
    const webpRelativePath = relativePath.replace(/\.(png|jpe?g|bmp|gif|tiff)$/i, '.webp')
    return path.join(this.options.outputDir, webpRelativePath)
  }
  
  formatBytes(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
  
  printStats() {
    console.log('\n📊 转换统计:')
    console.log(`   📁 总文件数: ${this.stats.total}`)
    console.log(`   ✅ 成功转换: ${this.stats.converted}`)
    console.log(`   ⏭️  跳过: ${this.stats.skipped}`)
    console.log(`   ❌ 失败: ${this.stats.failed}`)
    
    if (this.stats.failed === 0) {
      console.log('\n🎉 转换完成！')
    } else {
      console.log('\n⚠️  部分图片转换失败，请检查日志')
    }
  }
}

export default WebPGenerator

// 命令行支持
if (process.argv[1] === import.meta.url.replace('file://', '')) {
  const args = process.argv.slice(2)
  
  const options = {
    verbose: !args.includes('--quiet'),
    overwrite: args.includes('--overwrite'),
    quality: getArgValue('--quality', 80),
    effort: getArgValue('--effort', 6)
  }
  
  // 从参数获取尺寸
  const resizeArg = args.find(arg => arg.startsWith('--resize='))
  if (resizeArg) {
    const [width, height] = resizeArg.split('=')[1].split('x').map(Number)
    options.resize = { width, height }
  }
  
  const generator = new WebPGenerator(options)
  generator.generate().catch(console.error)
}

function getArgValue(argName, defaultValue) {
  const arg = process.argv.find(arg => arg.startsWith(`${argName}=`))
  if (arg) {
    return parseInt(arg.split('=')[1])
  }
  return defaultValue
}