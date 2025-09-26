import express, { Request, Response } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import mammoth from 'mammoth'
import crypto from 'crypto'

const router = express.Router()

// 配置multer用于文件上传
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ]
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('不支持的文件类型。请上传PDF、Word文档或文本文件。'))
    }
  }
})

// PDF解析函数
async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    // 使用pdfjs-dist 5.x版本的正确导入方式
    const pdfjsLib = await import('pdfjs-dist')
    
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      verbosity: 0 // 减少日志输出
    })
    
    const pdf = await loadingTask.promise
    let fullText = ''
    
    // 逐页提取文本
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
      fullText += pageText + '\n'
    }
    
    return fullText.trim()
  } catch (error) {
    console.error('PDF解析错误:', error)
    console.error('错误详情:', error instanceof Error ? error.message : String(error))
    
    // 如果PDF解析失败，提供更详细的错误信息
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    throw new Error(`PDF文本提取失败: ${errorMessage}`)
  }
}

// 保存PDF文件到临时目录
async function savePdfFile(file: Express.Multer.File): Promise<string> {
  try {
    // 创建临时文件名
    const fileId = crypto.randomUUID()
    const tempDir = path.join(process.cwd(), 'temp')
    
    // 确保临时目录存在
    await fs.mkdir(tempDir, { recursive: true })
    
    const filePath = path.join(tempDir, `${fileId}.pdf`)
    
    // 保存文件
    await fs.writeFile(filePath, file.buffer)
    
    console.log(`PDF文件已保存到: ${filePath}`)
    return filePath
  } catch (error) {
    console.error('保存PDF文件错误:', error)
    throw new Error('PDF文件保存失败')
  }
}

// 文档内容提取函数（不处理PDF）
async function extractTextFromFile(file: Express.Multer.File): Promise<string> {
  try {
    console.log(`开始解析文件: ${file.originalname}, 类型: ${file.mimetype}, 大小: ${file.size}字节`)
    
    switch (file.mimetype) {
      case 'application/pdf':
        // PDF文件不在此处理，直接返回提示信息
        return `PDF文档已上传，将由AI直接处理。\n文件名: ${file.originalname}\n文件大小: ${(file.size / 1024).toFixed(2)}KB`
      
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        const docxResult = await mammoth.extractRawText({ buffer: file.buffer })
        return docxResult.value
      
      case 'text/plain':
        return file.buffer.toString('utf-8')
      
      default:
        throw new Error('不支持的文件类型')
    }
  } catch (error) {
    console.error('文档解析错误:', error)
    throw new Error('文档解析失败，请检查文件格式是否正确')
  }
}

// 文件上传和解析接口
router.post('/document', upload.single('document'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择要上传的文件'
      })
    }

    let documentText: string
    let filePath: string | undefined
    
    // 根据文件类型处理
    if (req.file.mimetype === 'application/pdf') {
      // PDF文件保存到临时目录，不进行本地解析
      filePath = await savePdfFile(req.file)
      documentText = `PDF文档已上传，将由AI直接处理。\n文件名: ${req.file.originalname}\n文件大小: ${(req.file.size / 1024).toFixed(2)}KB`
    } else {
      // 其他文件类型进行本地解析
      documentText = await extractTextFromFile(req.file)
      
      if (!documentText || documentText.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: '文档内容为空或无法解析'
        })
      }
    }

    // 返回解析结果
    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        size: req.file.size,
        content: documentText,
        wordCount: documentText.length,
        filePath: filePath, // PDF文件的临时路径
        isPdf: req.file.mimetype === 'application/pdf'
      }
    })
  } catch (error) {
    console.error('文件上传处理错误:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '文件处理失败'
    })
  }
})

export default router