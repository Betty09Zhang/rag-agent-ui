import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const instance = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const { response } = error
    
    if (response) {
      switch (response.status) {
        case 400:
          ElMessage.error(response.data?.message || '请求参数错误')
          break
        case 401:
          ElMessage.error('认证失败，请重新登录')
          // 清除token并跳转到登录页
          localStorage.removeItem('access_token')
          // window.location.href = '/login'
          break
        case 403:
          ElMessage.error('权限不足')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 413:
          ElMessage.error('文件过大')
          break
        case 422:
          ElMessage.error(response.data?.message || '数据验证失败')
          break
        case 429:
          ElMessage.error('请求过于频繁，请稍后重试')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        case 502:
        case 503:
        case 504:
          ElMessage.error('服务暂时不可用')
          break
        default:
          ElMessage.error(response.data?.message || '网络错误')
      }
    } else {
      if (error.code === 'ECONNABORTED') {
        ElMessage.error('请求超时')
      } else {
        ElMessage.error('网络连接失败')
      }
    }
    
    return Promise.reject(error)
  }
)

// API模块
const api = {
  // 文档管理
  documents: {
    // 获取文档列表
    list: (params = {}) => {
      return instance.get('/documents', { params })
    },
    
    // 上传文档
    upload: (formData, config = {}) => {
      return instance.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        ...config
      })
    },
    
    // 批量上传文档
    batchUpload: (files, config = {}) => {
      const formData = new FormData()
      files.forEach((file, index) => {
        formData.append(`files[${index}]`, file)
      })
      
      return instance.post('/documents/batch-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        ...config
      })
    },
    
    // 获取文档详情
    detail: (id) => {
      return instance.get(`/documents/${id}`)
    },
    
    // 获取文档内容片段
    chunks: (id, params = {}) => {
      return instance.get(`/documents/${id}/chunks`, { params })
    },
    
    // 删除文档
    delete: (id) => {
      return instance.delete(`/documents/${id}`)
    },
    
    // 批量删除文档
    batchDelete: (ids) => {
      return instance.post('/documents/batch-delete', { ids })
    },
    
    // 重新处理文档
    reprocess: (id, settings = {}) => {
      return instance.post(`/documents/${id}/reprocess`, { settings })
    },
    
    // 搜索文档
    search: (params) => {
      return instance.post('/documents/search', params)
    },
    
    // 下载文档
    download: (id) => {
      return instance.get(`/documents/${id}/download`, {
        responseType: 'blob'
      })
    },
    
    // 预览文档
    preview: (id) => {
      return instance.get(`/documents/${id}/preview`)
    }
  },

  // 问答对话
  chat: {
    // 发送问题
    ask: (data) => {
      return instance.post('/chat/ask', data)
    },
    
    // 流式问答（SSE）
    askStream: (data, onMessage, onError, onComplete) => {
      const eventSource = new EventSource(
        `${instance.defaults.baseURL}/chat/ask-stream?${new URLSearchParams(data)}`
      )
      
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          onMessage(data)
        } catch (error) {
          onError(error)
        }
      }
      
      eventSource.onerror = (error) => {
        eventSource.close()
        onError(error)
      }
      
      eventSource.addEventListener('complete', () => {
        eventSource.close()
        onComplete()
      })
      
      return eventSource
    },
    
    // 获取对话历史
    history: (conversationId, params = {}) => {
      return instance.get(`/chat/conversations/${conversationId}/history`, { params })
    },
    
    // 获取对话列表
    conversations: (params = {}) => {
      return instance.get('/chat/conversations', { params })
    },
    
    // 创建新对话
    createConversation: (data = {}) => {
      return instance.post('/chat/conversations', data)
    },
    
    // 删除对话
    deleteConversation: (conversationId) => {
      return instance.delete(`/chat/conversations/${conversationId}`)
    },
    
    // 清空对话历史
    clearHistory: (conversationId) => {
      return instance.delete(`/chat/conversations/${conversationId}/history`)
    }
  },

  // 知识检索
  knowledge: {
    // 语义搜索
    search: (data) => {
      return instance.post('/knowledge/search', data)
    },
    
    // 相似文档推荐
    similar: (documentId, params = {}) => {
      return instance.get(`/knowledge/documents/${documentId}/similar`, { params })
    },
    
    // 获取向量统计信息
    vectorStats: () => {
      return instance.get('/knowledge/vector-stats')
    },
    
    // 重建向量索引
    rebuildIndex: () => {
      return instance.post('/knowledge/rebuild-index')
    }
  },

  // 处理队列
  processing: {
    // 获取处理队列
    queue: () => {
      return instance.get('/processing/queue')
    },
    
    // 取消处理任务
    cancel: (taskId) => {
      return instance.post(`/processing/tasks/${taskId}/cancel`)
    },
    
    // 获取任务详情
    taskDetail: (taskId) => {
      return instance.get(`/processing/tasks/${taskId}`)
    },
    
    // 重试失败的任务
    retry: (taskId) => {
      return instance.post(`/processing/tasks/${taskId}/retry`)
    }
  },

  // 系统设置
  settings: {
    // 获取系统设置
    get: () => {
      return instance.get('/settings')
    },
    
    // 更新系统设置
    update: (data) => {
      return instance.put('/settings', data)
    },
    
    // 重置为默认设置
    reset: () => {
      return instance.post('/settings/reset')
    },
    
    // 导出设置
    export: () => {
      return instance.get('/settings/export', {
        responseType: 'blob'
      })
    },
    
    // 导入设置
    import: (file) => {
      const formData = new FormData()
      formData.append('file', file)
      return instance.post('/settings/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    }
  },

  // 系统监控
  monitor: {
    // 系统状态
    status: () => {
      return instance.get('/monitor/status')
    },
    
    // 系统指标
    metrics: () => {
      return instance.get('/monitor/metrics')
    },
    
    // 健康检查
    health: () => {
      return instance.get('/monitor/health')
    },
    
    // 系统日志
    logs: (params = {}) => {
      return instance.get('/monitor/logs', { params })
    }
  },

  // 用户管理
  users: {
    // 获取当前用户信息
    profile: () => {
      return instance.get('/users/profile')
    },
    
    // 更新用户信息
    updateProfile: (data) => {
      return instance.put('/users/profile', data)
    },
    
    // 修改密码
    changePassword: (data) => {
      return instance.post('/users/change-password', data)
    }
  },

  // 认证相关
  auth: {
    // 登录
    login: (data) => {
      return instance.post('/auth/login', data)
    },
    
    // 注册
    register: (data) => {
      return instance.post('/auth/register', data)
    },
    
    // 登出
    logout: () => {
      return instance.post('/auth/logout')
    },
    
    // 刷新token
    refresh: () => {
      return instance.post('/auth/refresh')
    },
    
    // 忘记密码
    forgotPassword: (data) => {
      return instance.post('/auth/forgot-password', data)
    },
    
    // 重置密码
    resetPassword: (data) => {
      return instance.post('/auth/reset-password', data)
    }
  }
}

// 开发环境下的模拟数据
if (process.env.NODE_ENV === 'development') {
  // 可以在这里添加模拟数据拦截
  console.log('开发模式：API调用将使用模拟数据')
}

export default api