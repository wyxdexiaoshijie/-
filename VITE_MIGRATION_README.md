# Starry Dream App - Vite版本

这个项目已经从Next.js成功迁移到Vite构建系统。

## 主要变更

### 1. 构建系统
- **从**: Next.js 15.2.4
- **到**: Vite 5.3.4 + React 18.2.0

### 2. 项目结构变更
```
原来的结构:
├── app/
│   ├── page.tsx (主应用)
│   ├── layout.tsx
│   ├── globals.css
│   └── api/ (API路由)
├── components/
├── lib/
└── ...

新的结构:
├── src/
│   ├── App.tsx (主应用)
│   ├── main.tsx (入口文件)
│   ├── globals.css
│   ├── components/
│   ├── lib/
│   └── ...
├── server/
│   └── index.js (Express API服务器)
├── index.html (HTML入口)
└── vite.config.ts
```

### 3. 路由系统
- **从**: Next.js App Router
- **到**: React Router DOM (客户端路由)

### 4. API处理
- **从**: Next.js API Routes
- **到**: Express.js 服务器 (端口3001)

## 安装和运行

### 1. 安装依赖
```bash
npm install
```

### 2. 开发模式
```bash
# 启动前端开发服务器 (端口3000)
npm run dev

# 启动API服务器 (端口3001)
npm run dev:server
```

### 3. 生产构建
```bash
# 构建项目
npm run build

# 启动生产服务器
npm start
```

## 技术栈

### 前端
- **Vite**: 快速的构建工具
- **React 18**: UI框架
- **TypeScript**: 类型安全
- **Tailwind CSS**: 样式框架
- **React Router DOM**: 客户端路由

### 后端
- **Express.js**: API服务器
- **MongoDB**: 数据库
- **Mongoose**: ODM

### 开发工具
- **ESLint**: 代码检查
- **PostCSS**: CSS处理
- **Autoprefixer**: CSS前缀

## 主要优势

1. **更快的开发体验**: Vite的HMR比Next.js更快
2. **更小的包体积**: 移除了Next.js的服务端渲染开销
3. **更灵活的部署**: 可以将前端和后端分别部署
4. **更好的开发工具**: Vite提供了更好的开发体验

## 注意事项

1. **API调用**: 所有API调用现在指向 `http://localhost:3001/api/*`
2. **环境变量**: 使用 `VITE_` 前缀的环境变量
3. **静态资源**: 放在 `public/` 目录下
4. **路径别名**: `@/` 现在指向 `src/` 目录

## 迁移完成的功能

✅ 所有React组件和页面
✅ 样式和UI组件
✅ 状态管理和业务逻辑
✅ TypeScript配置
✅ 基础API服务器结构
✅ 构建和部署配置

## 待完善的功能

🔄 完整的API路由实现
🔄 数据库连接和模型
🔄 用户认证系统
🔄 文件上传功能
