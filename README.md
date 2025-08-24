# RAG知识库前端系统

基于Vue3的RAG（Retrieval Augmented Generation）知识库管理系统前端界面。

## 功能特性

### 🚀 核心功能
- **智能问答**: 基于上传文档的AI问答对话
- **文档管理**: 支持多格式文档上传、管理和处理
- **知识检索**: 语义搜索和相似文档推荐
- **实时处理**: 文档处理队列和状态监控

### 📋 文档支持
- PDF文档
- Word文档 (.doc, .docx)
- 文本文件 (.txt)
- Markdown文件 (.md)
- 其他常见文档格式

### 🎨 界面特色
- 现代化设计风格
- 响应式布局
- 毛玻璃效果
- 流畅的动画效果
- 直观的用户体验

## 技术栈

- **框架**: Vue 3 + Composition API
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **UI组件**: Element Plus
- **HTTP客户端**: Axios
- **构建工具**: Vite
- **样式预处理**: Sass

## 项目结构

```
src/
├── api/                 # API接口管理
│   └── index.js        # 统一API接口
├── components/          # 公共组件
├── views/              # 页面组件
│   ├── Home.vue        # 问答主页
│   ├── Upload.vue      # 文档上传
│   └── Manage.vue      # 知识库管理
├── stores/             # 状态管理
│   └── knowledge.js    # 知识库状态
├── utils/              # 工具函数
│   └── helpers.js      # 通用工具
├── router/             # 路由配置
│   └── index.js        # 路由定义
├── App.vue             # 根组件
└── main.js             # 应用入口
```

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖
```bash
npm install
```

### 开发环境
```bash
npm run dev
```
项目将在 `http://localhost:3000` 启动

### 生产构建
```bash
npm run build
```

### 预览构建
```bash
npm run preview
```

## 页面说明

### 1. 问答主页 (/)
- 智能问答对话界面
- 支持实时对话
- 显示相关文档来源
- 提供示例问题

### 2. 文档上传 (/upload)
- 拖拽上传文件
- 批量上传支持
- 上传进度显示
- 文件格式验证
- 上传历史记录

### 3. 知识库管理 (/manage)
- 文档列表管理
- 批量操作功能
- 文档详情查看
- 处理状态监控
- 系统设置配置

## API接口

系统提供完整的RESTful API接口：

### 文档管理
- `GET /api/documents` - 获取文档列表
- `POST /api/documents/upload` - 上传文档
- `DELETE /api/documents/{id}` - 删除文档
- `POST /api/documents/{id}/reprocess` - 重新处理文档

### 问答对话
- `POST /api/chat/ask` - 发送问题
- `GET /api/chat/conversations` - 获取对话列表
- `GET /api/chat/conversations/{id}/history` - 获取对话历史

### 知识检索
- `POST /api/knowledge/search` - 语义搜索
- `GET /api/knowledge/vector-stats` - 向量统计

### 系统管理
- `GET /api/settings` - 获取系统设置
- `PUT /api/settings` - 更新系统设置
- `GET /api/monitor/status` - 系统状态

## 配置说明

### 环境变量
创建 `.env.local` 文件配置API地址：
```env
VUE_APP_API_BASE_URL=http://localhost:8000/api
```

### API配置
在 `src/api/index.js` 中可以配置：
- 请求超时时间
- 认证方式
- 错误处理策略

### 系统设置
支持的系统设置项：
- 自动处理开关
- 文档片段大小 (100-1000)
- 片段重叠大小 (0-200)
- AI模型参数配置

## 开发说明

### 状态管理
使用Pinia进行状态管理，主要store：
- `useKnowledgeStore`: 知识库相关状态和操作

### 工具函数
`src/utils/helpers.js` 提供常用工具函数：
- 文件大小格式化
- 时间格式化
- 文件类型判断
- 防抖和节流
- 剪贴板操作等

### 组件开发
- 使用Vue 3 Composition API
- 遵循单文件组件(SFC)规范
- 使用TypeScript类型检查（可选）

## 部署说明

### 生产构建
```bash
npm run build
```

### Nginx配置示例
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        root /path/to/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://backend:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开Pull Request

## License

[MIT License](LICENSE)

## 联系方式

如有问题或建议，请提交Issue或联系开发团队。