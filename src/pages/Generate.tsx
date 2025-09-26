import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, ArrowLeft, Zap, CheckCircle, AlertCircle } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { apiService } from '@/lib/api'
import LoadingSpinner from '@/components/LoadingSpinner'
import ProgressBar from '@/components/ProgressBar'

export default function GeneratePage() {
  const navigate = useNavigate()
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const {
    documentContent,
    projectName,
    testCases,
    generationProgress,
    isLoading,
    filePath,
    isPdf,
    setTestCases,
    setGenerationProgress,
    setIsLoading,
    setError,
    setCurrentStep
  } = useAppStore()

  // 如果没有文档内容且不是PDF文件，重定向到上传页面
  useEffect(() => {
    if (!documentContent && !isPdf) {
      navigate('/upload')
    }
  }, [documentContent, isPdf, navigate])

  const handleGenerate = async () => {
    if (!documentContent && !isPdf) return
    
    setIsGenerating(true)
    setGenerateError(null)
    setGenerationProgress(0)
    
    try {
      // 模拟进度更新
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + Math.random() * 15
        })
      }, 500)
      
      let response
      if (isPdf && filePath) {
        // PDF文件处理
        response = await apiService.generateTestCases({
          content: '', // PDF不需要内容
          projectName: projectName || '未命名项目',
          filePath,
          isPdf: true
        })
      } else {
        // 普通文本文件处理
        response = await apiService.generateTestCases({
          content: documentContent,
          projectName: projectName || '未命名项目'
        })
      }
      
      clearInterval(progressInterval)
      setGenerationProgress(100)
      
      if (response.success && response.data) {
        setTestCases(response.data.testCases)
        setCurrentStep(2)
        
        // 延迟跳转，让用户看到完成状态
        setTimeout(() => {
          navigate('/results')
        }, 1000)
      } else {
        setGenerateError(response.error || '生成测试用例失败')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '生成测试用例失败'
      setGenerateError(errorMessage)
      setError(errorMessage)
    } finally {
      setIsGenerating(false)
    }
  }

  const getDocumentPreview = () => {
    if (isPdf) {
      return 'PDF文档已上传，将由AI直接处理和分析文档内容。'
    }
    if (!documentContent) return ''
    return documentContent.length > 500 
      ? documentContent.substring(0, 500) + '...'
      : documentContent
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <button
              onClick={() => navigate('/upload')}
              className="mr-4 p-2 text-gray-600 hover:text-gray-900 transition-colors"
              disabled={isGenerating}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center">
              <Zap className="w-6 h-6 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">生成测试用例</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                isGenerating || generationProgress === 100
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 text-gray-500'
              }`}>
                {generationProgress === 100 ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  '2'
                )}
              </div>
              <span className={`ml-2 text-sm font-medium ${
                isGenerating || generationProgress === 100
                  ? 'text-blue-600'
                  : 'text-gray-500'
              }`}>
                生成测试用例
              </span>
            </div>
            <div className={`w-16 h-0.5 ${
              generationProgress === 100 ? 'bg-blue-600' : 'bg-gray-300'
            }`}></div>
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                generationProgress === 100
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 text-gray-500'
              }`}>
                3
              </div>
              <span className={`ml-2 text-sm font-medium ${
                generationProgress === 100 ? 'text-blue-600' : 'text-gray-500'
              }`}>
                预览导出
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Document Preview */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 text-blue-600 mr-2" />
              文档内容预览
            </h2>
            {projectName && (
              <div className="mb-4">
                <span className="text-sm font-medium text-gray-700">项目名称：</span>
                <span className="text-sm text-gray-900">{projectName}</span>
              </div>
            )}
            <div className="bg-gray-50 rounded-md p-4 max-h-64 overflow-y-auto">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
                {getDocumentPreview()}
              </pre>
            </div>
          </div>

          {/* Generation Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Zap className="w-5 h-5 text-blue-600 mr-2" />
              AI 测试用例生成
            </h2>
            
            {!isGenerating && generationProgress === 0 && (
              <div className="text-center py-8">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    准备生成测试用例
                  </h3>
                  <p className="text-gray-600 mb-6">
                    AI 将基于您的文档内容，自动生成全面的测试用例，包括功能测试、性能测试、安全测试等多个维度。
                  </p>
                </div>
                
                <button
                  onClick={handleGenerate}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors flex items-center mx-auto"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  开始生成测试用例
                </button>
              </div>
            )}
            
            {isGenerating && (
              <div className="text-center py-8">
                <div className="mb-6">
                  <LoadingSpinner size="lg" className="mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    正在生成测试用例...
                  </h3>
                  <p className="text-gray-600 mb-6">
                    AI 正在分析您的文档内容，请稍候
                  </p>
                </div>
                
                <div className="max-w-md mx-auto">
                  <ProgressBar 
                    progress={generationProgress} 
                    showPercentage 
                    className="mb-2"
                  />
                  <p className="text-sm text-gray-500">
                    {generationProgress < 30 && '正在分析文档结构...'}
                    {generationProgress >= 30 && generationProgress < 60 && '正在识别测试场景...'}
                    {generationProgress >= 60 && generationProgress < 90 && '正在生成测试用例...'}
                    {generationProgress >= 90 && '正在优化测试用例...'}
                  </p>
                </div>
              </div>
            )}
            
            {generationProgress === 100 && !isGenerating && (
              <div className="text-center py-8">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    测试用例生成完成！
                  </h3>
                  <p className="text-gray-600 mb-6">
                    已成功生成 {testCases.length} 个测试用例，正在跳转到结果页面...
                  </p>
                </div>
                
                <ProgressBar 
                  progress={100} 
                  showPercentage 
                  className="max-w-md mx-auto"
                />
              </div>
            )}
          </div>

          {/* Error Message */}
          {generateError && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-medium text-red-800 mb-1">生成失败</h3>
                  <p className="text-sm text-red-700">{generateError}</p>
                  <button
                    onClick={handleGenerate}
                    className="mt-3 text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    重试生成
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}