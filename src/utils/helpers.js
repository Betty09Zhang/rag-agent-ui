/**
 * 工具函数集合
 */

/**
 * 格式化文件大小
 * @param {number} bytes 字节数
 * @param {number} decimals 保留小数位数
 * @returns {string} 格式化后的文件大小
 */
export function formatFileSize(bytes, decimals = 1) {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

/**
 * 格式化时间
 * @param {Date|string|number} timestamp 时间戳
 * @param {Object} options 格式化选项
 * @returns {string} 格式化后的时间字符串
 */
export function formatTime(timestamp, options = {}) {
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }
  
  const finalOptions = { ...defaultOptions, ...options }
  const date = new Date(timestamp)
  
  return new Intl.DateTimeFormat('zh-CN', finalOptions).format(date)
}

/**
 * 格式化相对时间
 * @param {Date|string|number} timestamp 时间戳
 * @returns {string} 相对时间字符串
 */
export function formatRelativeTime(timestamp) {
  const now = new Date()
  const date = new Date(timestamp)
  const diff = now.getTime() - date.getTime()
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  const year = 365 * day
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}

/**
 * 获取文件类型信息
 * @param {string} fileName 文件名
 * @returns {Object} 文件类型信息
 */
export function getFileTypeInfo(fileName) {
  const extension = fileName.split('.').pop().toLowerCase()
  
  const typeMap = {
    // 文档类型
    pdf: { name: 'PDF', color: 'danger', icon: 'Document' },
    doc: { name: 'Word', color: 'primary', icon: 'Document' },
    docx: { name: 'Word', color: 'primary', icon: 'Document' },
    txt: { name: 'Text', color: 'info', icon: 'Document' },
    md: { name: 'Markdown', color: 'warning', icon: 'Document' },
    rtf: { name: 'RTF', color: 'info', icon: 'Document' },
    
    // 表格类型
    xls: { name: 'Excel', color: 'success', icon: 'Document' },
    xlsx: { name: 'Excel', color: 'success', icon: 'Document' },
    csv: { name: 'CSV', color: 'success', icon: 'Document' },
    
    // 演示文档
    ppt: { name: 'PowerPoint', color: 'warning', icon: 'Document' },
    pptx: { name: 'PowerPoint', color: 'warning', icon: 'Document' },
    
    // 图片类型
    jpg: { name: 'JPEG', color: 'success', icon: 'Picture' },
    jpeg: { name: 'JPEG', color: 'success', icon: 'Picture' },
    png: { name: 'PNG', color: 'success', icon: 'Picture' },
    gif: { name: 'GIF', color: 'success', icon: 'Picture' },
    bmp: { name: 'BMP', color: 'success', icon: 'Picture' },
    svg: { name: 'SVG', color: 'success', icon: 'Picture' },
    
    // 其他类型
    json: { name: 'JSON', color: 'info', icon: 'Document' },
    xml: { name: 'XML', color: 'info', icon: 'Document' },
    html: { name: 'HTML', color: 'warning', icon: 'Document' },
    htm: { name: 'HTML', color: 'warning', icon: 'Document' }
  }
  
  return typeMap[extension] || { 
    name: extension.toUpperCase(), 
    color: 'info', 
    icon: 'Document' 
  }
}

/**
 * 防抖函数
 * @param {Function} func 要防抖的函数
 * @param {number} wait 等待时间（毫秒）
 * @param {boolean} immediate 是否立即执行
 * @returns {Function} 防抖后的函数
 */
export function debounce(func, wait, immediate = false) {
  let timeout
  
  return function executedFunction(...args) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }
    
    const callNow = immediate && !timeout
    
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    
    if (callNow) func(...args)
  }
}

/**
 * 节流函数
 * @param {Function} func 要节流的函数
 * @param {number} limit 时间间隔（毫秒）
 * @returns {Function} 节流后的函数
 */
export function throttle(func, limit) {
  let inThrottle
  
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 深拷贝对象
 * @param {any} obj 要拷贝的对象
 * @returns {any} 拷贝后的对象
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
}

/**
 * 生成唯一ID
 * @param {number} length ID长度
 * @returns {string} 唯一ID
 */
export function generateId(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 验证文件类型
 * @param {File} file 文件对象
 * @param {string[]} allowedTypes 允许的文件类型
 * @returns {boolean} 是否为允许的类型
 */
export function validateFileType(file, allowedTypes) {
  const extension = file.name.split('.').pop().toLowerCase()
  return allowedTypes.includes(extension)
}

/**
 * 验证文件大小
 * @param {File} file 文件对象
 * @param {number} maxSize 最大大小（字节）
 * @returns {boolean} 是否符合大小限制
 */
export function validateFileSize(file, maxSize) {
  return file.size <= maxSize
}

/**
 * 处理错误消息
 * @param {Error|Object} error 错误对象
 * @returns {string} 格式化后的错误消息
 */
export function getErrorMessage(error) {
  if (typeof error === 'string') return error
  
  if (error.response && error.response.data) {
    const data = error.response.data
    return data.message || data.error || '未知错误'
  }
  
  if (error.message) return error.message
  
  return '系统错误，请稍后重试'
}

/**
 * 下载文件
 * @param {Blob} blob 文件数据
 * @param {string} filename 文件名
 */
export function downloadFile(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.style.display = 'none'
  link.href = url
  link.download = filename
  
  document.body.appendChild(link)
  link.click()
  
  // 清理
  setTimeout(() => {
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }, 0)
}

/**
 * 复制文本到剪贴板
 * @param {string} text 要复制的文本
 * @returns {Promise<boolean>} 是否复制成功
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      return true
    } else {
      // 兼容旧浏览器
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      
      const result = document.execCommand('copy')
      document.body.removeChild(textArea)
      return result
    }
  } catch (error) {
    console.error('复制失败:', error)
    return false
  }
}

/**
 * 滚动到元素位置
 * @param {string|Element} element 元素或选择器
 * @param {Object} options 滚动选项
 */
export function scrollToElement(element, options = {}) {
  const target = typeof element === 'string' ? document.querySelector(element) : element
  
  if (target) {
    const defaultOptions = {
      behavior: 'smooth',
      block: 'start',
      inline: 'nearest'
    }
    
    target.scrollIntoView({ ...defaultOptions, ...options })
  }
}

/**
 * 格式化数字
 * @param {number} num 数字
 * @param {number} decimals 小数位数
 * @returns {string} 格式化后的数字字符串
 */
export function formatNumber(num, decimals = 0) {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num)
}

/**
 * 获取随机颜色
 * @param {number} alpha 透明度 (0-1)
 * @returns {string} 颜色值
 */
export function getRandomColor(alpha = 1) {
  const r = Math.floor(Math.random() * 256)
  const g = Math.floor(Math.random() * 256)
  const b = Math.floor(Math.random() * 256)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/**
 * 存储到本地存储
 * @param {string} key 键名
 * @param {any} value 值
 */
export function setStorage(key, value) {
  try {
    const serializedValue = JSON.stringify(value)
    localStorage.setItem(key, serializedValue)
  } catch (error) {
    console.error('存储数据失败:', error)
  }
}

/**
 * 从本地存储读取
 * @param {string} key 键名
 * @param {any} defaultValue 默认值
 * @returns {any} 读取的值
 */
export function getStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('读取存储数据失败:', error)
    return defaultValue
  }
}

/**
 * 移除本地存储
 * @param {string} key 键名
 */
export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error('移除存储数据失败:', error)
  }
}