import express, { Request, Response } from 'express'
import geminiService from '../services/geminiService.js'
import excelService from '../services/excelService.js'

const router = express.Router()

interface GenerateTestCaseRequest {
  documentContent: string
  projectName?: string
  filePath?: string
  isPdf?: boolean
}

// 生成测试用例接口
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { documentContent, projectName = '测试用例', filePath, isPdf }: GenerateTestCaseRequest = req.body

    let testCases
    
    if (isPdf && filePath) {
      // 处理PDF文件
      console.log(`开始处理PDF文件: ${filePath}`)
      testCases = await geminiService.generateTestCasesFromPdf(filePath)
    } else {
      // 处理文本内容
      if (!documentContent || documentContent.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: '文档内容不能为空'
        })
      }
      
      testCases = await geminiService.generateTestCases(documentContent)
    }

    if (!testCases || testCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'AI未能生成有效的测试用例，请检查文档内容'
      })
    }

    res.json({
      success: true,
      data: {
        testCases,
        count: testCases.length,
        projectName
      }
    })
  } catch (error) {
    console.error('测试用例生成错误:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '测试用例生成失败'
    })
  }
})

// 导出Excel文件接口
router.post('/export', async (req: Request, res: Response) => {
  try {
    const { testCases, projectName = '测试用例' } = req.body

    if (!testCases || !Array.isArray(testCases) || testCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: '测试用例数据不能为空'
      })
    }

    // 生成Excel文件
    const excelBuffer = await excelService.generateTestCaseExcel(testCases, projectName)
    const fileName = excelService.generateFileName(projectName)

    // 设置响应头
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`)
    res.setHeader('Content-Length', excelBuffer.length)

    // 发送文件
    res.send(excelBuffer)
  } catch (error) {
    console.error('Excel导出错误:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Excel文件导出失败'
    })
  }
})

// 预览测试用例接口
router.post('/preview', async (req: Request, res: Response) => {
  try {
    const { documentContent, projectName = '测试用例', filePath, isPdf }: GenerateTestCaseRequest = req.body

    let testCases
    
    if (isPdf && filePath) {
      // 处理PDF文件
      console.log(`开始预览PDF文件: ${filePath}`)
      testCases = await geminiService.generateTestCasesFromPdf(filePath)
    } else {
      // 处理文本内容
      if (!documentContent || documentContent.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: '文档内容不能为空'
        })
      }
      
      testCases = await geminiService.generateTestCases(documentContent)
    }

    res.json({
      success: true,
      data: {
        testCases: testCases.slice(0, 5), // 只返回前5个用于预览
        totalCount: testCases.length,
        projectName,
        preview: true
      }
    })
  } catch (error) {
    console.error('测试用例预览错误:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '测试用例预览失败'
    })
  }
})

export default router