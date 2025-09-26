const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export interface TestCase {
  id: string
  description: string
  preconditions: string
  steps: string
  expectedResult: string
  actualResult: string
  status: string
  notes: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}

export interface UploadResponse {
  filename: string
  size: number
  content: string
  wordCount: number
  filePath?: string
}

export interface GenerateResponse {
  testCases: TestCase[]
  count: number
  projectName: string
  preview?: TestCase[]
}

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: '网络请求失败' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('API请求错误:', error)
      throw error instanceof Error ? error : new Error('未知错误')
    }
  }

  // 上传文档
  async uploadDocument(file: File): Promise<ApiResponse<UploadResponse>> {
    const formData = new FormData()
    formData.append('document', file)

    try {
      const response = await fetch(`${API_BASE_URL}/upload/document`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: '文件上传失败' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('文件上传错误:', error)
      throw error instanceof Error ? error : new Error('文件上传失败')
    }
  }

  // 生成测试用例
  async generateTestCases(params: {
    content: string
    projectName?: string
    filePath?: string
    isPdf?: boolean
  }): Promise<ApiResponse<GenerateResponse>> {
    return this.request<GenerateResponse>('/testcase/generate', {
      method: 'POST',
      body: JSON.stringify({
        documentContent: params.content,
        projectName: params.projectName,
        filePath: params.filePath,
        isPdf: params.isPdf,
      }),
    })
  }

  // 预览测试用例
  async previewTestCases(documentContent: string, projectName?: string): Promise<ApiResponse<GenerateResponse>> {
    return this.request<GenerateResponse>('/testcase/preview', {
      method: 'POST',
      body: JSON.stringify({
        documentContent,
        projectName,
      }),
    })
  }

  // 导出Excel
  async exportExcel(testCases: TestCase[], projectName?: string): Promise<Blob> {
    try {
      const response = await fetch(`${API_BASE_URL}/testcase/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          testCases,
          projectName,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Excel导出失败' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      return await response.blob()
    } catch (error) {
      console.error('Excel导出错误:', error)
      throw error instanceof Error ? error : new Error('Excel导出失败')
    }
  }

  // 健康检查
  async healthCheck(): Promise<ApiResponse> {
    return this.request('/health')
  }
}

export const apiService = new ApiService()
export default apiService