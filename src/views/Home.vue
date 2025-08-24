<template>
  <div class="home-container">
    <div class="chat-container">
      <div class="welcome-section" v-if="messages.length === 0">
        <div class="welcome-card">
          <el-icon class="welcome-icon"><ChatLineRound /></el-icon>
          <h2>欢迎使用RAG知识库系统</h2>
          <p>基于您上传的文档，我可以为您提供精准的问答服务</p>
          <div class="quick-actions">
            <el-button type="primary" @click="showExamples = !showExamples">
              <el-icon><QuestionFilled /></el-icon>
              示例问题
            </el-button>
            <router-link to="/upload">
              <el-button type="success">
                <el-icon><Upload /></el-icon>
                上传文档
              </el-button>
            </router-link>
          </div>
          <div v-if="showExamples" class="example-questions">
            <h3>试试这些问题：</h3>
            <div class="example-item" v-for="example in examples" :key="example" @click="askExample(example)">
              {{ example }}
            </div>
          </div>
        </div>
      </div>

      <div class="messages-container" v-if="messages.length > 0">
        <div 
          v-for="message in messages" 
          :key="message.id"
          :class="['message', message.type]"
        >
          <div class="message-avatar">
            <el-avatar v-if="message.type === 'user'" :icon="UserFilled" />
            <el-avatar v-else background-color="#667eea" :icon="Stamp" />
          </div>
          <div class="message-content">
            <div class="message-text" v-html="message.content"></div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            <div v-if="message.sources && message.sources.length > 0" class="message-sources">
              <h4>相关文档：</h4>
              <div class="source-item" v-for="source in message.sources" :key="source.id">
                <el-icon><Document /></el-icon>
                <span>{{ source.title }}</span>
                <el-tag size="small">相关度: {{ source.score }}%</el-tag>
              </div>
            </div>
          </div>
        </div>
        <div v-if="isLoading" class="message assistant loading">
          <div class="message-avatar">
            <el-avatar background-color="#667eea" :icon="Stamp" />
          </div>
          <div class="message-content">
            <el-icon class="loading-icon"><Loading /></el-icon>
            <span>正在思考中...</span>
          </div>
        </div>
      </div>
    </div>

    <div class="input-container">
      <div class="input-wrapper">
        <el-input
          v-model="currentQuestion"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 4 }"
          placeholder="请输入您的问题..."
          @keydown.enter.exact.prevent="sendMessage"
          @keydown.ctrl.enter="currentQuestion += '\n'"
          :disabled="isLoading"
        />
        <div class="input-actions">
          <el-button 
            type="primary" 
            @click="sendMessage"
            :disabled="!currentQuestion.trim() || isLoading"
            :loading="isLoading"
          >
            <el-icon><Position /></el-icon>
            发送
          </el-button>
          <el-button @click="clearChat" :disabled="messages.length === 0">
            <el-icon><Delete /></el-icon>
            清空
          </el-button>
        </div>
      </div>
      <div class="input-tip">
        按 Enter 发送，Ctrl + Enter 换行
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { 
  ChatLineRound, 
  QuestionFilled, 
  Upload, 
  UserFilled, 
  Stamp, 
  Document, 
  Loading, 
  Position, 
  Delete 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const messages = ref([])
const currentQuestion = ref('')
const isLoading = ref(false)
const showExamples = ref(false)

const examples = [
  '什么是机器学习？',
  '如何提高代码质量？',
  'Vue3的新特性有哪些？',
  '如何设计数据库架构？'
]

const sendMessage = async () => {
  if (!currentQuestion.value.trim() || isLoading.value) return

  const userMessage = {
    id: Date.now(),
    type: 'user',
    content: currentQuestion.value,
    timestamp: new Date()
  }

  messages.value.push(userMessage)
  const question = currentQuestion.value
  currentQuestion.value = ''
  isLoading.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const assistantMessage = {
      id: Date.now() + 1,
      type: 'assistant',
      content: generateMockResponse(question),
      timestamp: new Date(),
      sources: [
        { id: 1, title: '技术文档.pdf', score: 95 },
        { id: 2, title: '用户手册.docx', score: 87 }
      ]
    }

    messages.value.push(assistantMessage)
  } catch (error) {
    ElMessage.error('发送消息失败，请稍后重试')
  } finally {
    isLoading.value = false
  }
}

const askExample = (example) => {
  currentQuestion.value = example
  showExamples.value = false
  sendMessage()
}

const clearChat = () => {
  messages.value = []
  showExamples.value = false
}

const formatTime = (timestamp) => {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(timestamp)
}

const generateMockResponse = (question) => {
  const responses = {
    '什么是机器学习': '机器学习是人工智能的一个重要分支，它使计算机系统能够通过经验自动改进，而无需明确编程。主要包括监督学习、无监督学习和强化学习三大类型。',
    '如何提高代码质量': '提高代码质量的方法包括：1) 遵循编码规范 2) 编写单元测试 3) 进行代码审查 4) 使用静态分析工具 5) 持续重构优化。',
    'Vue3的新特性': 'Vue3的主要新特性包括：Composition API、更好的TypeScript支持、Teleport、多根节点组件、更快的渲染性能等。',
    '如何设计数据库架构': '数据库架构设计应遵循：1) 需求分析 2) 概念设计 3) 逻辑设计 4) 物理设计的步骤，同时要考虑数据规范化、索引优化、安全性等因素。'
  }
  
  for (const key in responses) {
    if (question.includes(key)) {
      return responses[key]
    }
  }
  
  return `感谢您的提问："${question}"。基于知识库中的相关文档，我正在为您查找最准确的答案。这是一个模拟回复，实际系统将基于您上传的文档内容提供更精准的回答。`
}
</script>

<style scoped lang="scss">
.home-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 80px);
  max-width: 1000px;
  margin: 0 auto;
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
  margin-bottom: 20px;
}

.welcome-section {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.welcome-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  max-width: 600px;

  .welcome-icon {
    font-size: 64px;
    color: #667eea;
    margin-bottom: 20px;
  }

  h2 {
    color: #2c3e50;
    margin-bottom: 10px;
    font-size: 28px;
  }

  p {
    color: #7f8c8d;
    margin-bottom: 30px;
    font-size: 16px;
    line-height: 1.6;
  }
}

.quick-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-bottom: 20px;
}

.example-questions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  text-align: left;

  h3 {
    color: #2c3e50;
    margin-bottom: 15px;
  }
}

.example-item {
  padding: 10px 15px;
  background: #f8f9fa;
  margin: 8px 0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 3px solid #667eea;

  &:hover {
    background: #e3f2fd;
    transform: translateX(5px);
  }
}

.messages-container {
  padding: 0 20px;
}

.message {
  display: flex;
  margin-bottom: 20px;
  align-items: flex-start;
  gap: 12px;

  &.user {
    flex-direction: row-reverse;

    .message-content {
      background: #667eea;
      color: white;
      border-radius: 18px 18px 6px 18px;
    }
  }

  &.assistant {
    .message-content {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 18px 18px 18px 6px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }
  }

  &.loading {
    .message-content {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 15px 20px;
    }

    .loading-icon {
      animation: rotate 1s linear infinite;
    }
  }
}

.message-content {
  max-width: 70%;
  padding: 15px 20px;
  position: relative;
}

.message-text {
  line-height: 1.6;
  white-space: pre-wrap;
  margin-bottom: 5px;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
  margin-top: 5px;
}

.message-sources {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);

  h4 {
    font-size: 14px;
    margin-bottom: 10px;
    color: #666;
  }
}

.source-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-size: 14px;

  span {
    flex: 1;
  }
}

.input-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 -5px 20px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.input-wrapper {
  display: flex;
  gap: 15px;
  align-items: flex-end;
}

.input-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

.input-tip {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin-top: 10px;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>