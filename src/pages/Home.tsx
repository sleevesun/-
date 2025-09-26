import { useNavigate } from 'react-router-dom'
import { FileText, Zap, Download, CheckCircle } from 'lucide-react'

export default function Home() {
  const navigate = useNavigate()

  const features = [
    {
      icon: <FileText className="w-8 h-8 text-blue-600" />,
      title: '智能文档解析',
      description: '支持PDF、Word、文本等多种格式，自动提取文档内容'
    },
    {
      icon: <Zap className="w-8 h-8 text-green-600" />,
      title: 'AI智能生成',
      description: '基于Gemini 2.5 Pro，生成全面专业的测试用例'
    },
    {
      icon: <Download className="w-8 h-8 text-purple-600" />,
      title: 'Excel导出',
      description: '一键导出标准格式的Excel测试用例文档'
    },
    {
      icon: <CheckCircle className="w-8 h-8 text-orange-600" />,
      title: '多维度覆盖',
      description: '涵盖功能、性能、安全、兼容性等多个测试维度'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <FileText className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">测试用例生成器</h1>
            </div>
            <button
              onClick={() => navigate('/upload')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              开始使用
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            AI驱动的
            <span className="text-blue-600">测试用例生成</span>
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            上传您的需求文档或产品文档，我们的AI将自动分析并生成全面、专业的测试用例，
            帮助您提高测试效率和质量保障。
          </p>
          <div className="space-x-4">
            <button
              onClick={() => navigate('/upload')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors"
            >
              立即开始
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-white hover:bg-gray-50 text-gray-800 font-bold py-4 px-8 rounded-lg text-lg border border-gray-300 transition-colors"
            >
              了解更多
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">核心功能</h3>
            <p className="text-lg text-gray-600">强大的AI技术，简化测试用例生成流程</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h4>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">使用流程</h3>
            <p className="text-lg text-gray-600">三步即可完成测试用例生成</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">上传文档</h4>
              <p className="text-gray-600">上传您的需求文档、产品文档或技术规范</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">AI分析生成</h4>
              <p className="text-gray-600">AI自动分析文档内容，生成专业测试用例</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">导出使用</h4>
              <p className="text-gray-600">预览并导出Excel格式的测试用例文档</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">准备好开始了吗？</h3>
          <p className="text-xl text-blue-100 mb-8">立即体验AI驱动的测试用例生成</p>
          <button
            onClick={() => navigate('/upload')}
            className="bg-white hover:bg-gray-100 text-blue-600 font-bold py-4 px-8 rounded-lg text-lg transition-colors"
          >
            开始生成测试用例
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 测试用例生成器. 基于AI技术驱动.</p>
        </div>
      </footer>
    </div>
  )
}