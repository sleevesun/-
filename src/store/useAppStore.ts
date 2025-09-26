import { create } from 'zustand'
import { TestCase } from '@/lib/api'

export interface AppState {
  // 文档相关状态
  uploadedFile: File | null
  documentContent: string
  projectName: string
  filePath: string | null
  isPdf: boolean
  
  // 测试用例相关状态
  testCases: TestCase[]
  isGenerating: boolean
  generationProgress: number
  
  // UI状态
  currentStep: number
  isLoading: boolean
  error: string | null
  
  // Actions
  setUploadedFile: (file: File | null) => void
  setDocumentContent: (content: string) => void
  setProjectName: (name: string) => void
  setFilePath: (path: string | null) => void
  setIsPdf: (isPdf: boolean) => void
  setTestCases: (testCases: TestCase[]) => void
  setIsGenerating: (isGenerating: boolean) => void
  setGenerationProgress: (progress: number | ((prev: number) => number)) => void
  setCurrentStep: (step: number) => void
  setIsLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  resetState: () => void
}

const initialState = {
  uploadedFile: null,
  documentContent: '',
  projectName: '测试用例',
  filePath: null,
  isPdf: false,
  testCases: [],
  isGenerating: false,
  generationProgress: 0,
  currentStep: 0,
  isLoading: false,
  error: null,
}

export const useAppStore = create<AppState>((set) => ({
  ...initialState,
  
  setUploadedFile: (file) => set({ uploadedFile: file }),
  
  setDocumentContent: (content) => set({ documentContent: content }),
  
  setProjectName: (name) => set({ projectName: name }),
  
  setFilePath: (path) => set({ filePath: path }),
  
  setIsPdf: (isPdf) => set({ isPdf }),
  
  setTestCases: (testCases) => set({ testCases }),
  
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  
  setGenerationProgress: (progress) => set((state) => ({ 
    generationProgress: typeof progress === 'function' ? progress(state.generationProgress) : progress 
  })),
  
  setCurrentStep: (step) => set({ currentStep: step }),
  
  setIsLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),
  
  resetState: () => set(initialState),
}))