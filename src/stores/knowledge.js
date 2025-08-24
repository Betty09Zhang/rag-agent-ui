import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useKnowledgeStore = defineStore('knowledge', () => {
  // 状态
  const documents = ref([])
  const currentChat = ref([])
  const isLoading = ref(false)
  const uploadProgress = ref({})
  const processingQueue = ref([])
  const systemSettings = ref({
    autoProcess: true,
    chunkSize: 500,
    overlapSize: 50,
    maxTokens: 2000,
    temperature: 0.7
  })

  // 计算属性
  const totalDocuments = computed(() => documents.value.length)
  
  const processedDocuments = computed(() => 
    documents.value.filter(doc => doc.status === 'processed').length
  )
  
  const totalChunks = computed(() => 
    documents.value.reduce((sum, doc) => sum + doc.chunks, 0)
  )
  
  const totalStorageUsed = computed(() => 
    documents.value.reduce((sum, doc) => sum + doc.size, 0)
  )

  const processingDocuments = computed(() =>
    documents.value.filter(doc => doc.status === 'processing')
  )

  // Actions - 文档管理
  const fetchDocuments = async () => {
    try {
      isLoading.value = true
      const response = await api.documents.list()
      documents.value = response.data
      return response
    } catch (error) {
      console.error('获取文档列表失败:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const uploadDocument = async (file, onProgress) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('settings', JSON.stringify({
        chunkSize: systemSettings.value.chunkSize,
        overlapSize: systemSettings.value.overlapSize,
        autoProcess: systemSettings.value.autoProcess
      }))

      const response = await api.documents.upload(formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          uploadProgress.value[file.name] = progress
          onProgress && onProgress(progress)
        }
      })

      // 添加到文档列表
      documents.value.unshift(response.data)
      
      // 清理上传进度
      delete uploadProgress.value[file.name]
      
      return response
    } catch (error) {
      console.error('文档上传失败:', error)
      delete uploadProgress.value[file.name]
      throw error
    }
  }

  const deleteDocument = async (documentId) => {
    try {
      await api.documents.delete(documentId)
      const index = documents.value.findIndex(doc => doc.id === documentId)
      if (index !== -1) {
        documents.value.splice(index, 1)
      }
    } catch (error) {
      console.error('删除文档失败:', error)
      throw error
    }
  }

  const batchDeleteDocuments = async (documentIds) => {
    try {
      await api.documents.batchDelete(documentIds)
      documents.value = documents.value.filter(
        doc => !documentIds.includes(doc.id)
      )
    } catch (error) {
      console.error('批量删除文档失败:', error)
      throw error
    }
  }

  const reprocessDocument = async (documentId) => {
    try {
      const response = await api.documents.reprocess(documentId, {
        chunkSize: systemSettings.value.chunkSize,
        overlapSize: systemSettings.value.overlapSize
      })
      
      // 更新文档状态
      const doc = documents.value.find(d => d.id === documentId)
      if (doc) {
        doc.status = 'processing'
        doc.processedAt = null
      }
      
      return response
    } catch (error) {
      console.error('重新处理文档失败:', error)
      throw error
    }
  }

  const getDocumentDetail = async (documentId) => {
    try {
      const response = await api.documents.detail(documentId)
      return response.data
    } catch (error) {
      console.error('获取文档详情失败:', error)
      throw error
    }
  }

  // Actions - 问答对话
  const sendQuestion = async (question, conversationId = null) => {
    try {
      isLoading.value = true
      
      // 添加用户消息到聊天记录
      const userMessage = {
        id: Date.now(),
        type: 'user',
        content: question,
        timestamp: new Date()
      }
      currentChat.value.push(userMessage)

      const response = await api.chat.ask({
        question,
        conversationId,
        settings: {
          maxTokens: systemSettings.value.maxTokens,
          temperature: systemSettings.value.temperature
        }
      })

      // 添加AI回复到聊天记录
      const assistantMessage = {
        id: response.data.messageId,
        type: 'assistant',
        content: response.data.answer,
        sources: response.data.sources || [],
        timestamp: new Date(),
        conversationId: response.data.conversationId
      }
      currentChat.value.push(assistantMessage)

      return response
    } catch (error) {
      console.error('发送问题失败:', error)
      
      // 添加错误消息
      const errorMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: '抱歉，处理您的问题时出现了错误，请稍后重试。',
        timestamp: new Date(),
        isError: true
      }
      currentChat.value.push(errorMessage)
      
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const clearChat = () => {
    currentChat.value = []
  }

  const getChatHistory = async (conversationId) => {
    try {
      const response = await api.chat.history(conversationId)
      currentChat.value = response.data.messages
      return response
    } catch (error) {
      console.error('获取聊天历史失败:', error)
      throw error
    }
  }

  // Actions - 处理队列
  const fetchProcessingQueue = async () => {
    try {
      const response = await api.processing.queue()
      processingQueue.value = response.data
      return response
    } catch (error) {
      console.error('获取处理队列失败:', error)
      throw error
    }
  }

  const cancelProcessing = async (taskId) => {
    try {
      await api.processing.cancel(taskId)
      processingQueue.value = processingQueue.value.filter(
        task => task.id !== taskId
      )
    } catch (error) {
      console.error('取消处理任务失败:', error)
      throw error
    }
  }

  // Actions - 系统设置
  const updateSettings = async (newSettings) => {
    try {
      const response = await api.settings.update(newSettings)
      systemSettings.value = { ...systemSettings.value, ...newSettings }
      return response
    } catch (error) {
      console.error('更新设置失败:', error)
      throw error
    }
  }

  const getSettings = async () => {
    try {
      const response = await api.settings.get()
      systemSettings.value = response.data
      return response
    } catch (error) {
      console.error('获取设置失败:', error)
      throw error
    }
  }

  // Actions - 搜索
  const searchDocuments = async (keyword, filters = {}) => {
    try {
      const response = await api.documents.search({
        keyword,
        ...filters
      })
      return response.data
    } catch (error) {
      console.error('搜索文档失败:', error)
      throw error
    }
  }

  const searchKnowledge = async (query, options = {}) => {
    try {
      const response = await api.knowledge.search({
        query,
        ...options
      })
      return response.data
    } catch (error) {
      console.error('知识检索失败:', error)
      throw error
    }
  }

  // 实时更新处理状态
  const startPollingUpdates = () => {
    const interval = setInterval(async () => {
      if (processingDocuments.value.length > 0) {
        try {
          await fetchDocuments()
          await fetchProcessingQueue()
        } catch (error) {
          console.warn('轮询更新失败:', error)
        }
      }
    }, 5000)

    return () => clearInterval(interval)
  }

  return {
    // 状态
    documents,
    currentChat,
    isLoading,
    uploadProgress,
    processingQueue,
    systemSettings,

    // 计算属性
    totalDocuments,
    processedDocuments,
    totalChunks,
    totalStorageUsed,
    processingDocuments,

    // 文档管理
    fetchDocuments,
    uploadDocument,
    deleteDocument,
    batchDeleteDocuments,
    reprocessDocument,
    getDocumentDetail,
    searchDocuments,

    // 问答对话
    sendQuestion,
    clearChat,
    getChatHistory,

    // 处理队列
    fetchProcessingQueue,
    cancelProcessing,

    // 系统设置
    updateSettings,
    getSettings,

    // 知识检索
    searchKnowledge,

    // 实用方法
    startPollingUpdates
  }
})