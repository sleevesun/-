import ExcelJS from 'exceljs'
import { TestCase } from './geminiService.js'

class ExcelService {
  async generateTestCaseExcel(testCases: TestCase[], projectName: string = '测试用例'): Promise<Buffer> {
    try {
      const workbook = new ExcelJS.Workbook()
      const worksheet = workbook.addWorksheet('测试用例')

      // 设置列定义
      worksheet.columns = [
        { header: '测试用例编号', key: 'id', width: 15 },
        { header: '测试类型', key: 'testType', width: 12 },
        { header: '优先级', key: 'priority', width: 10 },
        { header: '测试用例描述', key: 'description', width: 40 },
        { header: '前提条件', key: 'preconditions', width: 30 },
        { header: '测试步骤', key: 'steps', width: 50 },
        { header: '预期结果', key: 'expectedResult', width: 40 },
        { header: '实际结果', key: 'actualResult', width: 40 },
        { header: '测试状态', key: 'status', width: 12 },
        { header: '测试数据', key: 'testData', width: 25 },
        { header: '环境要求', key: 'environment', width: 20 },
        { header: '复杂度', key: 'complexity', width: 12 },
        { header: '备注', key: 'notes', width: 30 }
      ]

      // 设置表头样式
      const headerRow = worksheet.getRow(1)
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } }
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '4472C4' }
      }
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
      headerRow.height = 25

      // 添加数据行
      testCases.forEach((testCase, index) => {
        const row = worksheet.addRow({
          id: testCase.id,
          testType: testCase.testType || '',
          priority: testCase.priority || '',
          description: testCase.description,
          preconditions: testCase.preconditions,
          steps: testCase.steps,
          expectedResult: testCase.expectedResult,
          actualResult: testCase.actualResult,
          status: testCase.status,
          testData: testCase.testData || '',
          environment: testCase.environment || '',
          complexity: testCase.complexity || '',
          notes: testCase.notes
        })

        // 设置数据行样式
        row.alignment = { vertical: 'top', horizontal: 'left', wrapText: true }
        row.height = 60

        // 交替行颜色
        if (index % 2 === 1) {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'F2F2F2' }
          }
        }

        // 设置边框
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        })
      })

      // 设置表头边框
      headerRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      })

      // 添加项目信息
      worksheet.insertRow(1, [])
      const titleRow = worksheet.getRow(1)
      titleRow.getCell(1).value = `项目名称: ${projectName}`
      titleRow.getCell(1).font = { bold: true, size: 14 }
      titleRow.height = 20

      worksheet.insertRow(2, [])
      const dateRow = worksheet.getRow(2)
      dateRow.getCell(1).value = `生成时间: ${new Date().toLocaleString('zh-CN')}`
      dateRow.getCell(1).font = { size: 12 }
      dateRow.height = 20

      worksheet.insertRow(3, [])
      const countRow = worksheet.getRow(3)
      countRow.getCell(1).value = `测试用例总数: ${testCases.length}`
      countRow.getCell(1).font = { size: 12 }
      countRow.height = 20

      worksheet.insertRow(4, [])

      // 生成Excel文件缓冲区
      const buffer = await workbook.xlsx.writeBuffer()
      return Buffer.from(buffer)
    } catch (error) {
      console.error('Excel生成错误:', error)
      throw new Error('Excel文件生成失败')
    }
  }

  generateFileName(projectName: string = '测试用例'): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')
    return `${projectName}_测试用例_${timestamp}.xlsx`
  }
}

export default new ExcelService()