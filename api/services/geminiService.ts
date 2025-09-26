import { GoogleGenerativeAI } from '@google/generative-ai'
import fs from 'fs/promises'

interface TestCase {
  id: string
  description: string
  preconditions: string
  steps: string
  expectedResult: string
  actualResult: string
  status: string
  notes: string
  testType?: string // 测试类型：功能/界面/性能/安全/兼容性/边界/异常
  priority?: string // 优先级：高/中/低
  testData?: string // 测试数据
  environment?: string // 环境要求
  complexity?: string // 复杂度等级
}

class GeminiService {
  private genAI: GoogleGenerativeAI | null = null
  private model: any = null

  private initialize() {
    if (this.genAI) return
    
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY 环境变量未设置')
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey)
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })
  }

  async generateTestCases(documentContent: string): Promise<TestCase[]> {
    try {
      this.initialize()
      
      const prompt = this.buildPrompt(documentContent)
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      // 解析AI返回的JSON格式测试用例
      return this.parseTestCases(text)
    } catch (error) {
      console.error('Gemini API调用错误:', error)
      throw new Error('AI生成测试用例失败，请稍后重试')
    }
  }

  async generateTestCasesFromPdf(pdfFilePath: string): Promise<TestCase[]> {
    try {
      this.initialize()
      
      // 读取PDF文件
      const pdfBuffer = await fs.readFile(pdfFilePath)
      
      const prompt = this.buildPdfPrompt()
      
      // 使用Gemini的文件处理能力
      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: pdfBuffer.toString('base64'),
            mimeType: 'application/pdf'
          }
        }
      ])
      
      const response = await result.response
      const text = response.text()
      
      // 清理临时文件
      try {
        await fs.unlink(pdfFilePath)
        console.log(`临时PDF文件已删除: ${pdfFilePath}`)
      } catch (cleanupError) {
        console.warn('清理临时文件失败:', cleanupError)
      }
      
      // 解析AI返回的JSON格式测试用例
      return this.parseTestCases(text)
    } catch (error) {
      console.error('Gemini PDF处理错误:', error)
      
      // 清理临时文件（即使出错也要清理）
      try {
        await fs.unlink(pdfFilePath)
      } catch (cleanupError) {
        console.warn('清理临时文件失败:', cleanupError)
      }
      
      throw new Error('AI处理PDF文件失败，请稍后重试')
    }
  }

  /**
   * 分析文档复杂度
   * @param documentContent 文档内容
   * @returns 复杂度等级和建议测试用例数量
   */
  private analyzeComplexity(documentContent: string): { level: string; testCaseCount: string; description: string } {
    const content = documentContent.toLowerCase()
    const wordCount = documentContent.length
    
    // 复杂度指标
    const functionalKeywords = ['功能', '模块', '接口', 'api', '业务流程', '用户场景', '操作', '处理']
    const technicalKeywords = ['数据库', '缓存', '队列', '微服务', '分布式', '集群', '负载均衡', '安全', '权限', '认证']
    const uiKeywords = ['界面', '页面', '表单', '按钮', '菜单', '弹窗', '交互', '响应式', '兼容性']
    const performanceKeywords = ['性能', '并发', '吞吐量', '响应时间', '压力测试', '负载测试']
    
    let complexityScore = 0
    
    // 基于文档长度评分
    if (wordCount > 5000) complexityScore += 3
    else if (wordCount > 2000) complexityScore += 2
    else if (wordCount > 500) complexityScore += 1
    
    // 基于关键词密度评分
    const functionalCount = functionalKeywords.filter(keyword => content.includes(keyword)).length
    const technicalCount = technicalKeywords.filter(keyword => content.includes(keyword)).length
    const uiCount = uiKeywords.filter(keyword => content.includes(keyword)).length
    const performanceCount = performanceKeywords.filter(keyword => content.includes(keyword)).length
    
    complexityScore += Math.min(functionalCount, 4)
    complexityScore += Math.min(technicalCount, 3)
    complexityScore += Math.min(uiCount, 2)
    complexityScore += Math.min(performanceCount, 2)
    
    // 基于结构复杂度评分
    const sectionCount = (content.match(/第[一二三四五六七八九十\d]+章|\d+\.|##|###/g) || []).length
    if (sectionCount > 10) complexityScore += 2
    else if (sectionCount > 5) complexityScore += 1
    
    // 确定复杂度等级
    if (complexityScore >= 8) {
      return {
        level: '复杂',
        testCaseCount: '35-50',
        description: '文档内容复杂，涉及多个功能模块、技术组件和业务流程，需要全面深入的测试覆盖'
      }
    } else if (complexityScore >= 4) {
      return {
        level: '中等',
        testCaseCount: '20-30',
        description: '文档内容中等复杂，包含多个功能点和业务场景，需要较为全面的测试覆盖'
      }
    } else {
      return {
        level: '简单',
        testCaseCount: '10-15',
        description: '文档内容相对简单，功能点较少，需要基础的测试覆盖'
      }
    }
  }

  private buildPrompt(documentContent: string): string {
    const complexity = this.analyzeComplexity(documentContent)
    
    return `
你是一位资深的软件测试专家，专门负责根据需求文档或产品文档生成全面、专业的测试用例。

## 文档复杂度分析
- **复杂度等级**: ${complexity.level}
- **建议测试用例数量**: ${complexity.testCaseCount}个
- **分析说明**: ${complexity.description}

## 测试用例生成策略
根据文档复杂度，请按以下策略生成测试用例：

### 测试类型分布要求
- **功能测试**（40-50%）：核心业务功能、用户操作流程、数据处理逻辑
- **界面测试**（15-20%）：UI交互、页面布局、用户体验、响应式设计
- **性能测试**（10-15%）：响应时间、并发处理、负载能力、资源占用
- **安全测试**（10-15%）：权限验证、数据安全、输入验证、防护机制
- **兼容性测试**（5-10%）：浏览器兼容、设备适配、操作系统支持
- **边界测试**（5-10%）：极限值处理、临界条件、数据边界
- **异常测试**（10-15%）：错误处理、异常恢复、容错机制

### 优先级分配原则
- **高优先级**（30%）：核心功能、关键业务流程、安全相关
- **中优先级**（50%）：常用功能、界面交互、性能要求
- **低优先级**（20%）：边界条件、兼容性、非核心功能

### 测试用例结构要求
每个测试用例必须包含：
- **描述格式**："[测试类型][优先级] 具体测试场景描述"
- **前提条件**：明确的环境准备和数据准备要求
- **测试步骤**：详细可执行的操作步骤（每步一行，编号清晰）
- **预期结果**：具体、可验证的期望结果
- **备注信息**："测试数据：具体数据要求；环境要求：运行环境；复杂度：${complexity.level}"

### 质量标准
- 每个测试用例独立完整，可单独执行
- 步骤描述清晰，无歧义
- 覆盖正常流程、异常场景和边界条件
- 包含充分的验证点
- 测试数据具体明确
- **数据边界测试**：最大值、最小值、空值、null值、超长字符串
- **输入验证测试**：非法字符、特殊符号、SQL注入、XSS攻击
- **权限边界测试**：未授权访问、权限提升、跨用户操作
- **业务边界测试**：业务规则边界、状态转换边界、时间边界
- **系统边界测试**：并发极限、内存限制、网络异常、服务不可用
- **用户行为边界**：快速点击、重复提交、异常操作序列
- **错误输入测试**：格式错误、类型错误、范围错误
- **异常流程测试**：中断操作、网络断开、服务异常
- **恶意行为测试**：恶意输入、绕过验证、暴力破解
- **资源耗尽测试**：内存泄漏、连接池耗尽、磁盘空间不足
- 关注用户体验和易用性测试
- 考虑数据完整性和一致性验证
- 确保测试用例可追溯到具体需求

## 输出格式标准
请严格按照以下JSON格式返回测试用例数组，确保格式规范、字段完整：

\`\`\`json
[
  {
    "id": "TC001",
    "description": "[功能][高] 用户登录功能验证",
    "preconditions": "1. 系统正常运行\n2. 测试环境已部署\n3. 用户账号已注册并激活",
    "steps": "1. 打开登录页面，验证页面元素完整性\n2. 输入有效用户名：test@example.com\n3. 输入正确密码：Test123456\n4. 点击【登录】按钮\n5. 观察页面跳转和响应时间",
    "expectedResult": "1. 登录成功，显示成功提示信息\n2. 页面跳转到用户主页\n3. 响应时间小于2秒\n4. 用户信息正确显示",
    "actualResult": "",
    "status": "未执行",
    "testType": "功能",
    "priority": "高",
    "testData": "用户名：test@example.com，密码：Test123456",
    "environment": "Chrome浏览器，Windows 10系统",
    "complexity": "${complexity.level}",
    "notes": "核心登录功能，必须通过测试"
  }
]
\`\`\`

**格式要求**：
- 每个字段都必须填写，不能为空
- steps和expectedResult使用\n分隔多个步骤
- testType必须是：功能/界面/性能/安全/兼容性/边界/异常之一
- priority必须是：高/中/低之一
- testData要具体明确，包含实际测试数据
- environment要说明具体的测试环境要求
- 确保JSON格式正确，可以被正常解析

## 要分析的文档内容：
${documentContent}

请基于以上文档内容和复杂度分析，生成${complexity.testCaseCount}个高质量测试用例。确保测试用例分布合理、覆盖全面、质量优秀。
`
  }

  /**
   * 基于PDF内容分析复杂度（由于无法预先分析PDF内容，使用智能提示让AI自行判断）
   */
  private buildPdfPrompt(): string {
    return `
你是一位资深的软件测试专家，专门负责根据需求文档或产品文档生成全面、专业的测试用例。

## 任务说明
请首先分析提供的PDF文档内容的复杂度，然后根据复杂度生成相应数量的高质量测试用例。

## 复杂度分析指导
请根据以下标准自行判断文档复杂度：

### 简单文档（生成10-15个测试用例）
- 文档内容较少，功能点单一
- 业务流程简单，用户场景有限
- 技术实现相对简单

### 中等复杂文档（生成20-30个测试用例）
- 包含多个功能模块和业务场景
- 涉及用户交互和数据处理
- 有一定的技术复杂度

### 复杂文档（生成35-50个测试用例）
- 功能模块众多，业务流程复杂
- 涉及多个系统集成和技术组件
- 包含性能、安全等高级需求

## 测试用例生成策略
根据文档复杂度，请按以下策略生成测试用例：

### 测试覆盖要求
1. **功能测试**：覆盖所有核心功能模块和业务流程
2. **界面测试**：验证用户界面的可用性和交互体验
3. **性能测试**：检验系统在不同负载下的表现
4. **安全测试**：验证数据安全、权限控制和输入验证
5. **兼容性测试**：确保在不同环境下的正常运行
6. **边界条件测试**：测试极限值和边界情况
7. **异常场景测试**：验证错误处理和异常恢复能力

### 测试用例结构要求
每个测试用例必须包含：
- **测试类型标识**：[功能/界面/性能/安全/兼容性/边界/异常]
- **优先级**：[高/中/低]
- **详细测试步骤**：具体的操作步骤，用数字编号
- **预期结果**：明确的验证标准
- **测试数据**：具体的输入数据和参数
- **环境要求**：测试执行的前提条件

## 分析和生成流程
1. **第一步**：仔细阅读PDF文档的所有内容
2. **第二步**：分析文档复杂度（简单/中等/复杂）
3. **第三步**：确定测试用例数量范围
4. **第四步**：识别关键功能点和测试场景
5. **第五步**：生成结构化的测试用例

## 输出格式
请严格按照以下JSON格式返回测试用例数组，不要包含任何其他文本或说明：

\`\`\`json
[
  {
    "id": "TC001",
    "description": "[功能][高] 具体测试用例描述",
    "preconditions": "前提条件和环境要求",
    "steps": "1. 第一步操作\n2. 第二步操作\n3. 第三步操作",
    "expectedResult": "预期结果和验证标准",
    "actualResult": "",
    "status": "未执行",
    "notes": "测试数据：具体数据；测试类型：功能测试；优先级：高；复杂度：[判断的复杂度等级]"
  }
]
\`\`\`

## 质量要求
- 确保测试用例覆盖所有重要功能点、边界条件和异常场景
- 每个测试用例都要具体、可执行，并包含明确的验证标准
- 根据文档实际复杂度智能调整测试用例数量
- 测试用例应具有良好的可读性和可执行性
`
  }

  private parseTestCases(aiResponse: string): TestCase[] {
    try {
      // 清理响应文本，移除可能的markdown标记
      let cleanResponse = aiResponse.trim();
      
      // 移除可能的代码块标记
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/^```json\s*/, '');
      }
      if (cleanResponse.endsWith('```')) {
        cleanResponse = cleanResponse.replace(/\s*```$/, '');
      }
      
      // 解析JSON
      const testCases = JSON.parse(cleanResponse);
      
      // 验证数据格式
      if (!Array.isArray(testCases)) {
        throw new Error('AI返回的数据格式不正确');
      }
      
      // 验证每个测试用例的必要字段，并解析扩展信息
      return testCases.map((tc, index) => {
        // 从description中提取测试类型和优先级
        const descMatch = tc.description?.match(/\[(功能|界面|性能|安全|兼容性|边界|异常)\]\[(高|中|低)\]/);
        const testType = descMatch ? descMatch[1] : '';
        const priority = descMatch ? descMatch[2] : '';
        
        // 从notes中提取额外信息
        const notes = tc.notes || '';
        const testDataMatch = notes.match(/测试数据：([^；;]+)/);
        const environmentMatch = notes.match(/环境要求：([^；;]+)/);
        const complexityMatch = notes.match(/复杂度：([^；;]+)/);
        
        return {
          id: tc.id || `TC${String(index + 1).padStart(3, '0')}`,
          description: tc.description || '',
          preconditions: tc.preconditions || '',
          steps: tc.steps || '',
          expectedResult: tc.expectedResult || '',
          actualResult: tc.actualResult || '',
          status: tc.status || '未执行',
          notes: notes,
          testType: tc.testType || testType,
          priority: tc.priority || priority,
          testData: tc.testData || (testDataMatch ? testDataMatch[1].trim() : ''),
          environment: tc.environment || (environmentMatch ? environmentMatch[1].trim() : ''),
          complexity: tc.complexity || (complexityMatch ? complexityMatch[1].trim() : '')
        };
      });
    } catch (error) {
      console.error('解析AI响应错误:', error);
      console.error('原始响应:', aiResponse);
      throw new Error('AI响应解析失败，请重试');
    }
  }
}

export default new GeminiService()
export type { TestCase }