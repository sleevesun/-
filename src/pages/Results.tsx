import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  FileText, 
  Download, 
  Eye, 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle,
  RefreshCw,
  Home
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { apiService } from '@/lib/api'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function ResultsPage() {
  const navigate = useNavigate()
  const [previewTestCases, setPreviewTestCases] = useState<any[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportSuccess, setExportSuccess] = useState(false)
  
  const {
    testCases,
    projectName,
    documentContent,
    setCurrentStep,
    setTestCases: setStoreTestCases,
    setGenerationProgress
  } = useAppStore()

  // 如果没有测试用例，重定向到上传页面
  useEffect(() => {
    if (!testCases || testCases.length === 0) {
      navigate('/upload')
      return
    }
    
    // 加载预览数据
    loadPreview()
  }, [testCases, navigate])

  const loadPreview = async () => {
    try {
      const response = await apiService.previewTestCases(documentContent || '', projectName)
      if (response.success && response.data) {
        setPreviewTestCases(response.data.preview || response.data.testCases)
      }
    } catch (error) {
      console.error('加载预览失败:', error)
      // 如果API失败，使用前5个测试用例作为预览
      setPreviewTestCases(testCases.slice(0, 5))
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    setExportError(null)
    setExportSuccess(false)
    
    try {
      // 调用正确的方法名，返回Blob对象
      const blob = await apiService.exportExcel(testCases, projectName || '测试用例')
      
      // 生成文件名
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')
      const fileName = `${projectName || '测试用例'}_${timestamp}.xlsx`
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      setExportSuccess(true)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '导出失败'
      setExportError(errorMessage)
    } finally {
      setIsExporting(false)
    }
  }

  const handleRegenerate = () => {
    setStoreTestCases([])
    setGenerationProgress(0)
    setCurrentStep(1)
    navigate('/generate')
  }

  const handleNewProject = () => {
    // 清空所有状态
    setStoreTestCases([])
    setGenerationProgress(0)
    setCurrentStep(0)
    navigate('/upload')
  }

  const getTestCaseTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      '功能测试': 'bg-blue-100 text-blue-800',
      '性能测试': 'bg-green-100 text-green-800',
      '安全测试': 'bg-red-100 text-red-800',
      '兼容性测试': 'bg-purple-100 text-purple-800',
      '易用性测试': 'bg-yellow-100 text-yellow-800',
      '接口测试': 'bg-indigo-100 text-indigo-800',
      '边界测试': 'bg-pink-100 text-pink-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityColor = (priority: string) => {
    const colors: { [key: string]: string } = {
      '高': 'bg-red-100 text-red-800',
      '中': 'bg-yellow-100 text-yellow-800',
      '低': 'bg-green-100 text-green-800'
    }
    return colors[priority] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/generate')}
                className="mr-4 p-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center">
                <FileText className="w-6 h-6 text-blue-600 mr-3" />
                <h1 className="text-xl font-semibold text-gray-900">测试用例结果</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRegenerate}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                重新生成
              </button>
              
              <button
                onClick={handleNewProject}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors flex items-center"
              >
                <Home className="w-4 h-4 mr-2" />
                新建项目
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                <CheckCircle className="w-4 h-4" />
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">上传文档</span>
            </div>
            <div className="w-16 h-0.5 bg-green-600"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                <CheckCircle className="w-4 h-4" />
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">生成测试用例</span>
            </div>
            <div className="w-16 h-0.5 bg-blue-600"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">预览导出</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                生成完成
              </h2>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{testCases.length}</p>
                  <p className="text-sm text-gray-500">个测试用例</p>
                </div>
              </div>
            </div>
            
            {projectName && (
              <div className="mb-4">
                <span className="text-sm font-medium text-gray-700">项目名称：</span>
                <span className="text-sm text-gray-900">{projectName}</span>
              </div>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                功能测试用例
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                性能测试用例
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                安全测试用例
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                其他测试用例
              </div>
            </div>
          </div>

          {/* Export Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Download className="w-5 h-5 text-blue-600 mr-2" />
              导出测试用例
            </h2>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-2">
                  将测试用例导出为 Excel 文件，包含完整的测试步骤、预期结果等信息
                </p>
                <p className="text-sm text-gray-500">
                  文件格式：.xlsx | 包含 {testCases.length} 个测试用例
                </p>
              </div>
              
              <button
                onClick={handleExport}
                disabled={isExporting}
                className={`px-6 py-3 rounded-md font-medium transition-colors flex items-center ${
                  isExporting
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isExporting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    导出中...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    导出 Excel
                  </>
                )}
              </button>
            </div>
            
            {exportSuccess && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-sm text-green-700">Excel 文件导出成功！</span>
              </div>
            )}
            
            {exportError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <p className="text-sm text-red-700">{exportError}</p>
                  <button
                    onClick={handleExport}
                    className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    重试导出
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Preview Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Eye className="w-5 h-5 text-blue-600 mr-2" />
              测试用例预览
              <span className="ml-2 text-sm font-normal text-gray-500">
                (显示前 {Math.min(5, testCases.length)} 个)
              </span>
            </h2>
            
            <div className="space-y-4">
              {previewTestCases.map((testCase, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-2">
                        {testCase.title || `测试用例 ${index + 1}`}
                      </h3>
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getTestCaseTypeColor(testCase.type || '功能测试')
                        }`}>
                          {testCase.type || '功能测试'}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getPriorityColor(testCase.priority || '中')
                        }`}>
                          优先级: {testCase.priority || '中'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="font-medium text-gray-700 mb-1">测试步骤：</h4>
                      <p className="text-gray-600">
                        {testCase.steps || '详细的测试步骤...'}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700 mb-1">预期结果：</h4>
                      <p className="text-gray-600">
                        {testCase.expectedResult || '预期的测试结果...'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {testCases.length > 5 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  还有 {testCases.length - 5} 个测试用例，请导出 Excel 查看完整内容
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}