<template>
  <div class="manage-container">
    <div class="manage-header">
      <h1>
        <el-icon><Setting /></el-icon>
        知识库管理
      </h1>
      <p>管理您的文档库，优化知识检索效果</p>
    </div>

    <div class="manage-content">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="documents-card">
            <template #header>
              <div class="card-header">
                <span>文档管理</span>
                <div class="header-actions">
                  <el-input
                    v-model="searchKeyword"
                    placeholder="搜索文档..."
                    :prefix-icon="Search"
                    clearable
                    style="width: 200px; margin-right: 10px"
                  />
                  <el-select v-model="filterType" placeholder="文档类型" style="width: 120px; margin-right: 10px">
                    <el-option label="全部" value="" />
                    <el-option label="PDF" value="pdf" />
                    <el-option label="Word" value="doc" />
                    <el-option label="Text" value="txt" />
                    <el-option label="Markdown" value="md" />
                  </el-select>
                  <el-button type="primary" @click="refreshDocuments">
                    <el-icon><Refresh /></el-icon>
                  </el-button>
                </div>
              </div>
            </template>

            <el-table 
              :data="filteredDocuments" 
              v-loading="loading"
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="name" label="文档名称" min-width="250" show-overflow-tooltip>
                <template #default="scope">
                  <div class="doc-name">
                    <el-icon><Document /></el-icon>
                    <span>{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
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
              <el-table-column prop="chunks" label="片段数" width="100" align="center" />
              <el-table-column prop="status" label="状态" width="120">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.status === 'processed' ? 'success' : 
                           scope.row.status === 'processing' ? 'warning' : 'danger'"
                  >
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="uploadTime" label="上传时间" width="160">
                <template #default="scope">
                  {{ formatTime(scope.row.uploadTime) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="scope">
                  <el-button size="small" @click="viewDocument(scope.row)" type="primary" text>
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" @click="reprocessDocument(scope.row)" type="warning" text>
                    <el-icon><Refresh /></el-icon>
                    重处理
                  </el-button>
                  <el-button size="small" @click="deleteDocument(scope.row)" type="danger" text>
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="table-footer">
              <div class="batch-actions">
                <el-button 
                  type="danger" 
                  :disabled="selectedDocuments.length === 0"
                  @click="batchDelete"
                >
                  <el-icon><Delete /></el-icon>
                  批量删除 ({{ selectedDocuments.length }})
                </el-button>
                <el-button 
                  type="warning"
                  :disabled="selectedDocuments.length === 0"
                  @click="batchReprocess"
                >
                  <el-icon><Refresh /></el-icon>
                  批量重处理
                </el-button>
              </div>
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="totalDocuments"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <div class="sidebar">
            <el-card class="stats-overview">
              <template #header>
                <span>统计概览</span>
              </template>
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-value">{{ totalDocuments }}</div>
                  <div class="stat-label">总文档</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ processedDocuments }}</div>
                  <div class="stat-label">已处理</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ totalChunks }}</div>
                  <div class="stat-label">文本片段</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ formatFileSize(totalStorageUsed) }}</div>
                  <div class="stat-label">存储使用</div>
                </div>
              </div>
            </el-card>

            <el-card class="processing-queue">
              <template #header>
                <span>处理队列</span>
              </template>
              <div v-if="processingQueue.length === 0" class="empty-queue">
                <el-icon><SuccessFilled /></el-icon>
                <p>暂无处理任务</p>
              </div>
              <div v-else class="queue-list">
                <div v-for="item in processingQueue" :key="item.id" class="queue-item">
                  <div class="queue-info">
                    <div class="queue-name">{{ item.name }}</div>
                    <div class="queue-status">{{ item.stage }}</div>
                  </div>
                  <el-progress :percentage="item.progress" :stroke-width="4" />
                </div>
              </div>
            </el-card>

            <el-card class="system-settings">
              <template #header>
                <span>系统设置</span>
              </template>
              <el-form label-width="80px">
                <el-form-item label="自动处理">
                  <el-switch v-model="autoProcess" />
                </el-form-item>
                <el-form-item label="片段大小">
                  <el-slider v-model="chunkSize" :min="100" :max="1000" :step="50" show-input />
                </el-form-item>
                <el-form-item label="重叠大小">
                  <el-slider v-model="overlapSize" :min="0" :max="200" :step="10" show-input />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="saveSettings">保存设置</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 文档详情对话框 -->
    <el-dialog v-model="showDocumentDetail" title="文档详情" width="60%" :before-close="closeDocumentDetail">
      <div v-if="currentDocument" class="document-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="文档名称">{{ currentDocument.name }}</el-descriptions-item>
          <el-descriptions-item label="文件类型">{{ getFileTypeName(currentDocument.type) }}</el-descriptions-item>
          <el-descriptions-item label="文件大小">{{ formatFileSize(currentDocument.size) }}</el-descriptions-item>
          <el-descriptions-item label="片段数量">{{ currentDocument.chunks }}</el-descriptions-item>
          <el-descriptions-item label="上传时间">{{ formatTime(currentDocument.uploadTime) }}</el-descriptions-item>
          <el-descriptions-item label="处理状态">
            <el-tag :type="currentDocument.status === 'processed' ? 'success' : 'warning'">
              {{ getStatusText(currentDocument.status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>文档片段</el-divider>
        <div class="chunks-list">
          <div v-for="(chunk, index) in documentChunks" :key="index" class="chunk-item">
            <div class="chunk-header">
              <span class="chunk-index">片段 {{ index + 1 }}</span>
              <el-tag size="small">{{ chunk.tokens }} tokens</el-tag>
            </div>
            <div class="chunk-content">{{ chunk.content }}</div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showDocumentDetail = false">关闭</el-button>
        <el-button type="primary" @click="reprocessDocument(currentDocument)">重新处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Setting, 
  Search, 
  Refresh, 
  Document, 
  View, 
  Delete, 
  SuccessFilled 
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'

const loading = ref(false)
const searchKeyword = ref('')
const filterType = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const selectedDocuments = ref([])
const showDocumentDetail = ref(false)
const currentDocument = ref(null)
const documentChunks = ref([])

// 系统设置
const autoProcess = ref(true)
const chunkSize = ref(500)
const overlapSize = ref(50)

// 模拟数据
const documents = ref([])
const processingQueue = ref([])

const totalDocuments = computed(() => documents.value.length)
const processedDocuments = computed(() => documents.value.filter(doc => doc.status === 'processed').length)
const totalChunks = computed(() => documents.value.reduce((sum, doc) => sum + doc.chunks, 0))
const totalStorageUsed = computed(() => documents.value.reduce((sum, doc) => sum + doc.size, 0))

const filteredDocuments = computed(() => {
  let filtered = documents.value

  if (searchKeyword.value) {
    filtered = filtered.filter(doc => 
      doc.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  if (filterType.value) {
    filtered = filtered.filter(doc => doc.type === filterType.value)
  }

  const start = (currentPage.value - 1) * pageSize.value
  return filtered.slice(start, start + pageSize.value)
})

const refreshDocuments = () => {
  loading.value = true
  
  setTimeout(() => {
    documents.value = generateMockDocuments()
    processingQueue.value = generateMockProcessingQueue()
    loading.value = false
  }, 1000)
}

const generateMockDocuments = () => {
  const types = ['pdf', 'docx', 'txt', 'md']
  const statuses = ['processed', 'processing', 'error']
  const docs = []

  for (let i = 1; i <= 50; i++) {
    docs.push({
      id: i,
      name: `文档${i}.${types[Math.floor(Math.random() * types.length)]}`,
      type: types[Math.floor(Math.random() * types.length)],
      size: Math.floor(Math.random() * 5000000) + 100000,
      chunks: Math.floor(Math.random() * 50) + 5,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      uploadTime: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
    })
  }

  return docs
}

const generateMockProcessingQueue = () => {
  return [
    { id: 1, name: '技术文档.pdf', stage: '文本提取中', progress: 65 },
    { id: 2, name: '用户手册.docx', stage: '向量化处理', progress: 30 }
  ]
}

const handleSelectionChange = (selection) => {
  selectedDocuments.value = selection
}

const viewDocument = async (document) => {
  currentDocument.value = document
  
  // 模拟获取文档片段
  documentChunks.value = [
    { content: '这是文档的第一个片段内容，包含了重要的概念和定义...', tokens: 128 },
    { content: '第二个片段继续阐述前面的内容，提供更多的细节和例子...', tokens: 156 },
    { content: '最后一个片段总结了前面的内容，并给出了结论和建议...', tokens: 142 }
  ]
  
  showDocumentDetail.value = true
}

const closeDocumentDetail = () => {
  showDocumentDetail.value = false
  currentDocument.value = null
  documentChunks.value = []
}

const reprocessDocument = async (document) => {
  try {
    await ElMessageBox.confirm(`确定要重新处理文档"${document.name}"吗？`, '确认重处理', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    document.status = 'processing'
    ElMessage.success('已添加到处理队列')
    
    // 模拟处理过程
    setTimeout(() => {
      document.status = 'processed'
      ElNotification({
        title: '处理完成',
        message: `文档"${document.name}"已重新处理完成`,
        type: 'success'
      })
    }, 3000)
  } catch {
    // 用户取消
  }
}

const deleteDocument = async (document) => {
  try {
    await ElMessageBox.confirm(`确定要删除文档"${document.name}"吗？此操作不可恢复。`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const index = documents.value.findIndex(doc => doc.id === document.id)
    if (index !== -1) {
      documents.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch {
    // 用户取消
  }
}

const batchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的${selectedDocuments.value.length}个文档吗？此操作不可恢复。`, '批量删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const idsToDelete = selectedDocuments.value.map(doc => doc.id)
    documents.value = documents.value.filter(doc => !idsToDelete.includes(doc.id))
    selectedDocuments.value = []
    ElMessage.success(`已删除${idsToDelete.length}个文档`)
  } catch {
    // 用户取消
  }
}

const batchReprocess = async () => {
  try {
    await ElMessageBox.confirm(`确定要重新处理选中的${selectedDocuments.value.length}个文档吗？`, '批量重处理', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    selectedDocuments.value.forEach(doc => {
      doc.status = 'processing'
    })
    
    ElMessage.success(`已将${selectedDocuments.value.length}个文档添加到处理队列`)
    selectedDocuments.value = []
  } catch {
    // 用户取消
  }
}

const saveSettings = () => {
  ElMessage.success('设置已保存')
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

const getStatusText = (status) => {
  const statusMap = {
    'processed': '已处理',
    'processing': '处理中',
    'error': '错误'
  }
  return statusMap[status] || status
}

const formatTime = (timestamp) => {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp))
}

onMounted(() => {
  refreshDocuments()
})
</script>

<style scoped lang="scss">
.manage-container {
  max-width: 1400px;
  margin: 0 auto;
}

.manage-header {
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

.manage-content {
  .documents-card, .stats-overview, .processing-queue, .system-settings {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;

  .header-actions {
    display: flex;
    align-items: center;
  }
}

.doc-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.batch-actions {
  display: flex;
  gap: 10px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 8px;

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    color: #667eea;
    margin-bottom: 5px;
  }

  .stat-label {
    font-size: 14px;
    color: #7f8c8d;
  }
}

.empty-queue {
  text-align: center;
  padding: 40px 20px;
  color: #7f8c8d;

  .el-icon {
    font-size: 48px;
    color: #27ae60;
    margin-bottom: 10px;
  }
}

.queue-list {
  .queue-item {
    padding: 15px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
      border-bottom: none;
    }
  }

  .queue-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;

    .queue-name {
      font-weight: 500;
    }

    .queue-status {
      font-size: 12px;
      color: #7f8c8d;
    }
  }
}

.document-detail {
  .chunks-list {
    max-height: 400px;
    overflow-y: auto;
  }

  .chunk-item {
    margin-bottom: 20px;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 8px;
    border-left: 3px solid #667eea;
  }

  .chunk-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .chunk-index {
      font-weight: 500;
      color: #2c3e50;
    }
  }

  .chunk-content {
    line-height: 1.6;
    color: #555;
  }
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

:deep(.el-dialog) {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
}
</style>