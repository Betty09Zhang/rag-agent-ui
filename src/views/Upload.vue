<template>
  <div class="upload-container">
    <div class="upload-header">
      <h1>
        <el-icon><Upload /></el-icon>
        文档上传
      </h1>
      <p>支持多种格式文档，构建您的专属知识库</p>
    </div>

    <div class="upload-content">
      <div class="upload-section">
        <el-card class="upload-card">
          <template #header>
            <div class="card-header">
              <span>上传文档</span>
              <el-button type="text" @click="clearAll">清空所有</el-button>
            </div>
          </template>

          <el-upload
            ref="uploadRef"
            class="upload-dragger"
            drag
            :multiple="true"
            :auto-upload="false"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :accept="acceptedTypes"
            :show-file-list="false"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 PDF, DOC, DOCX, TXT, MD 格式，单个文件不超过 50MB
              </div>
            </template>
          </el-upload>

          <div v-if="fileList.length > 0" class="file-list">
            <h3>待上传文件</h3>
            <el-table :data="fileList" style="width: 100%">
              <el-table-column prop="name" label="文件名" width="300">
                <template #default="scope">
                  <div class="file-name">
                    <el-icon><Document /></el-icon>
                    <span>{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="大小" width="100">
                <template #default="scope">
                  {{ formatFileSize(scope.row.size) }}
                </template>
              </el-table-column>
              <el-table-column prop="type" label="类型" width="100">
                <template #default="scope">
                  <el-tag :type="getFileTypeColor(scope.row.type)">
                    {{ getFileTypeName(scope.row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="120">
                <template #default="scope">
                  <el-tag v-if="scope.row.status === 'ready'" type="info">待上传</el-tag>
                  <el-tag v-else-if="scope.row.status === 'uploading'" type="warning">
                    <el-icon class="is-loading"><Loading /></el-icon>
                    上传中
                  </el-tag>
                  <el-tag v-else-if="scope.row.status === 'success'" type="success">成功</el-tag>
                  <el-tag v-else-if="scope.row.status === 'error'" type="danger">失败</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="进度" width="150">
                <template #default="scope">
                  <el-progress 
                    v-if="scope.row.status === 'uploading' || scope.row.progress > 0"
                    :percentage="scope.row.progress" 
                    :status="scope.row.status === 'success' ? 'success' : 
                             scope.row.status === 'error' ? 'exception' : ''"
                    :stroke-width="6"
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button 
                    size="small" 
                    type="danger" 
                    text
                    @click="removeFile(scope.$index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="upload-actions">
              <el-button 
                type="primary" 
                size="large"
                @click="startUpload"
                :disabled="!canUpload"
                :loading="isUploading"
              >
                <el-icon><Upload /></el-icon>
                开始上传 ({{ readyFilesCount }})
              </el-button>
              <el-button 
                size="large"
                @click="pauseUpload"
                :disabled="!isUploading"
              >
                <el-icon><VideoPause /></el-icon>
                暂停
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <div class="stats-section">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card class="stats-card">
              <el-statistic title="总文档数" :value="totalDocs">
                <template #suffix>
                  <el-icon><Document /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="stats-card">
              <el-statistic title="存储空间" :value="totalSize" suffix="MB">
                <template #suffix>
                  <el-icon><FolderOpened /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="stats-card">
              <el-statistic title="处理成功率" :value="successRate" suffix="%">
                <template #suffix>
                  <el-icon><CircleCheckFilled /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div class="recent-uploads">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近上传</span>
              <el-button type="text" @click="refreshRecentUploads">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </template>

          <el-table :data="recentUploads" style="width: 100%">
            <el-table-column prop="name" label="文件名" width="300" show-overflow-tooltip />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="scope">
                <el-tag :type="getFileTypeColor(scope.row.type)">
                  {{ getFileTypeName(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="大小" width="100">
              <template #default="scope">
                {{ formatFileSize(scope.row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploadTime" label="上传时间" width="180">
              <template #default="scope">
                {{ formatUploadTime(scope.row.uploadTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'processed' ? 'success' : 'warning'">
                  {{ scope.row.status === 'processed' ? '已处理' : '处理中' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" type="primary" text>查看</el-button>
                <el-button size="small" type="danger" text @click="deleteUpload(scope.row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Upload, 
  UploadFilled, 
  Document, 
  Loading, 
  VideoPause, 
  FolderOpened, 
  CircleCheckFilled,
  Refresh
} from '@element-plus/icons-vue'
import { ElMessage, ElNotification } from 'element-plus'

const uploadRef = ref()
const fileList = ref([])
const isUploading = ref(false)
const totalDocs = ref(156)
const totalSize = ref(2048.5)
const successRate = ref(98.5)
const recentUploads = ref([])

const acceptedTypes = '.pdf,.doc,.docx,.txt,.md'

const canUpload = computed(() => {
  return fileList.value.some(file => file.status === 'ready') && !isUploading.value
})

const readyFilesCount = computed(() => {
  return fileList.value.filter(file => file.status === 'ready').length
})

const handleFileChange = (file, fileListParam) => {
  if (file.size > 50 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过50MB')
    return
  }

  const newFile = {
    id: Date.now(),
    name: file.name,
    size: file.size,
    type: file.name.split('.').pop().toLowerCase(),
    status: 'ready',
    progress: 0,
    raw: file.raw
  }

  fileList.value.push(newFile)
}

const handleFileRemove = (file) => {
  const index = fileList.value.findIndex(f => f.id === file.id)
  if (index !== -1) {
    fileList.value.splice(index, 1)
  }
}

const removeFile = (index) => {
  fileList.value.splice(index, 1)
}

const clearAll = () => {
  fileList.value = []
  uploadRef.value.clearFiles()
}

const startUpload = async () => {
  isUploading.value = true
  
  for (let file of fileList.value) {
    if (file.status === 'ready') {
      await uploadSingleFile(file)
    }
  }
  
  isUploading.value = false
  ElNotification({
    title: '上传完成',
    message: '所有文件已上传完成',
    type: 'success'
  })
  
  refreshRecentUploads()
}

const uploadSingleFile = async (file) => {
  file.status = 'uploading'
  
  // 模拟上传进度
  for (let progress = 0; progress <= 100; progress += 10) {
    file.progress = progress
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  // 模拟上传结果
  if (Math.random() > 0.1) {
    file.status = 'success'
  } else {
    file.status = 'error'
  }
}

const pauseUpload = () => {
  isUploading.value = false
  ElMessage.info('上传已暂停')
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const getFileTypeName = (type) => {
  const typeMap = {
    'pdf': 'PDF',
    'doc': 'Word',
    'docx': 'Word',
    'txt': 'Text',
    'md': 'Markdown'
  }
  return typeMap[type] || type.toUpperCase()
}

const getFileTypeColor = (type) => {
  const colorMap = {
    'pdf': 'danger',
    'doc': 'primary',
    'docx': 'primary',
    'txt': 'info',
    'md': 'warning'
  }
  return colorMap[type] || 'info'
}

const formatUploadTime = (timestamp) => {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp))
}

const refreshRecentUploads = () => {
  // 模拟最近上传数据
  recentUploads.value = [
    { id: 1, name: '产品需求文档.pdf', type: 'pdf', size: 2048576, uploadTime: Date.now() - 3600000, status: 'processed' },
    { id: 2, name: '技术方案.docx', type: 'docx', size: 1024768, uploadTime: Date.now() - 7200000, status: 'processed' },
    { id: 3, name: '用户手册.md', type: 'md', size: 512384, uploadTime: Date.now() - 10800000, status: 'processing' },
    { id: 4, name: '会议记录.txt', type: 'txt', size: 256192, uploadTime: Date.now() - 14400000, status: 'processed' }
  ]
}

const deleteUpload = (id) => {
  recentUploads.value = recentUploads.value.filter(upload => upload.id !== id)
  ElMessage.success('删除成功')
}

onMounted(() => {
  refreshRecentUploads()
})
</script>

<style scoped lang="scss">
.upload-container {
  max-width: 1200px;
  margin: 0 auto;
}

.upload-header {
  text-align: center;
  margin-bottom: 30px;

  h1 {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: white;
    font-size: 32px;
    margin-bottom: 10px;
  }

  p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 16px;
  }
}

.upload-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-section {
  .upload-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.upload-dragger {
  margin-bottom: 20px;

  :deep(.el-upload-dragger) {
    background: rgba(102, 126, 234, 0.05);
    border: 2px dashed #667eea;
    border-radius: 12px;
    transition: all 0.3s ease;

    &:hover {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.1);
    }
  }

  :deep(.el-icon--upload) {
    color: #667eea;
    font-size: 48px;
    margin-bottom: 16px;
  }

  :deep(.el-upload__text) {
    color: #2c3e50;
    font-size: 16px;
    
    em {
      color: #667eea;
      font-style: normal;
    }
  }
}

.file-list {
  margin-top: 20px;

  h3 {
    margin-bottom: 15px;
    color: #2c3e50;
  }
}

.file-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-actions {
  margin-top: 20px;
  display: flex;
  gap: 15px;
  justify-content: center;
}

.stats-section {
  .stats-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
    text-align: center;

    :deep(.el-statistic__number) {
      color: #667eea;
      font-weight: 600;
    }

    :deep(.el-statistic__title) {
      color: #2c3e50;
      font-weight: 500;
    }
  }
}

.recent-uploads {
  .el-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
}

:deep(.el-card) {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

:deep(.el-table) {
  background: transparent;

  .el-table__header {
    background: rgba(102, 126, 234, 0.05);
  }

  .el-table__row {
    background: transparent;

    &:hover {
      background: rgba(102, 126, 234, 0.05);
    }
  }
}

.is-loading {
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>