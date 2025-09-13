<template>
  <div id="app">
    <el-container class="app-container">
      <el-header class="app-header">
        <div class="header-content">
          <h1 class="title">
            <el-icon><Document /></el-icon>
            RAG知识库系统
          </h1>
          <nav class="nav-menu">
            <router-link to="/" class="nav-link">
              <el-icon><House /></el-icon>
              首页
            </router-link>
            <router-link to="/upload" class="nav-link">
              <el-icon><Upload /></el-icon>
              上传文档
            </router-link>
            <router-link to="/manage" class="nav-link">
              <el-icon><Setting /></el-icon>
              管理
            </router-link>
          </nav>
        </div>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
// 在组件卸载时关闭连接
import { onUnmounted, onMounted } from 'vue';

onMounted(() => {
  const evtSource = new EventSource("http://192.168.1.4:7080/sse/connect?userId=888&message=34uuuuuu545uuu");
evtSource.addEventListener("open", (event) => {
  console.log('建立连接：', event.data);
});

evtSource.addEventListener("error", (event) => {
  console.log('连接错误：', event);
  if (event.target.readyState === EventSource.CLOSED) {
    console.log('连接已关闭');
  }
});

// 监听所有事件类型
evtSource.onmessage = (event) => {
  console.log('收到消息(onmessage)：', event.data);
};

// 监听自定义事件
evtSource.addEventListener("message", (event) => {
  debugger
  console.log('收到消息：', event.data);
});
});


onUnmounted(() => {
  if (evtSource) {
    evtSource.close();
  }
});
</script>

<style scoped lang="scss">
.app-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.app-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.nav-menu {
  display: flex;
  gap: 30px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #2c3e50;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(102, 126, 234, 0.1);
    color: #667eea;
    transform: translateY(-2px);
  }

  &.router-link-active {
    background: #667eea;
    color: white;
  }
}

.app-main {
  padding: 0px;
  overflow-y: auto;
}
</style>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}

#app {
  height: 100vh;
}
</style>