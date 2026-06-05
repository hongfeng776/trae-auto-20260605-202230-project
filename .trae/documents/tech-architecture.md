## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        "Vue3 + Vite 应用"
    end
    subgraph "后端层"
        "Node.js / Express API 服务"
    end
    subgraph "数据层"
        "本地 Mock JSON 数据"
    end
    "Vue3 + Vite 应用" --> "Node.js / Express API 服务"
    "Node.js / Express API 服务" --> "本地 Mock JSON 数据"
```

前后端分离架构，前端 Vue3 SPA 通过 REST API 访问后端，后端读取本地 JSON 文件模拟数据库操作。所有数据在本地闭环，无需外部服务依赖。

## 2. 技术说明

- **前端**：Vue 3 + Vite + Vue Router + Pinia + ECharts
- **初始化工具**：create-vue / vite
- **后端**：Node.js + Express（轻量 REST API）
- **数据库**：无外部数据库，使用本地 JSON 文件模拟持久化
- **UI 组件**：自定义组件 + TailwindCSS（轻量样式方案）
- **图表**：ECharts（通过 vue-echarts 集成）
- **开发语言**：前端 TypeScript，后端 JavaScript

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 工作台首页，统计概览 + 异常提醒 + 待办入口 |
| /applications | 申请列表页，筛选 + 表格 + 联动面板 |
| /statistics | 统计图表页，审批效率 + 状态分布 + 部门对比 + 异常统计 |

## 4. API 定义

### 4.1 申请相关

```
GET    /api/applications          # 获取申请列表（支持 ?status=&type=&dept=&q= 筛选）
GET    /api/applications/:id      # 获取申请详情
POST   /api/applications          # 创建申请
PUT    /api/applications/:id      # 更新申请
```

### 4.2 审批流相关

```
GET    /api/applications/:id/nodes      # 获取某申请的审批流节点
POST   /api/applications/:id/approve    # 审批通过
POST   /api/applications/:id/reject     # 审批驳回
POST   /api/applications/:id/withdraw   # 撤回申请
```

### 4.3 角色权限相关

```
GET    /api/roles                       # 获取角色列表
GET    /api/roles/:id/permissions       # 获取某角色权限
GET    /api/applications/:id/role-permissions  # 获取某申请关联的角色权限上下文
POST   /api/permissions/check           # 校验当前用户是否有某操作权限
```

### 4.4 操作记录相关

```
GET    /api/applications/:id/records    # 获取某申请的操作记录
POST   /api/applications/:id/records    # 新增操作记录（系统自动调用）
```

### 4.5 统计相关

```
GET    /api/statistics/overview         # 首页概览数据（待审批数、已审批数等）
GET    /api/statistics/trend            # 审批效率趋势
GET    /api/statistics/distribution     # 状态分布
GET    /api/statistics/department       # 部门审批量
GET    /api/statistics/exceptions       # 异常事件统计
```

### 4.6 异常提醒

```
GET    /api/alerts                      # 获取当前异常提醒列表
```

## 5. 服务端架构图

```mermaid
graph LR
    "Router 路由层" --> "Controller 控制层"
    "Controller 控制层" --> "Service 业务层"
    "Service 业务层" --> "Data 数据层"
    "Data 数据层" --> "JSON 文件"
```

- **Router**：Express 路由定义，请求分发
- **Controller**：参数校验、响应格式化
- **Service**：核心业务逻辑（权限校验、状态流转、异常检测）
- **Data**：JSON 文件读写，模拟 CRUD

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Application" {
        string id PK
        string title
        string applicantId FK
        string type
        string department
        string status
        string priority
        string createdAt
        string updatedAt
    }
    "ApprovalNode" {
        string id PK
        string applicationId FK
        string name
        string approverRole
        string approverId FK
        string status
        int order
        string comment
        string operatedAt
    }
    "Role" {
        string id PK
        string name
        string description
    }
    "Permission" {
        string id PK
        string code
        string name
        string module
    }
    "RolePermission" {
        string roleId FK
        string permissionId FK
    }
    "User" {
        string id PK
        string name
        string roleId FK
        string department
    }
    "OperationRecord" {
        string id PK
        string applicationId FK
        string operatorId FK
        string action
        string detail
        string timestamp
    }
    "Application" ||--o{ "ApprovalNode" : "has"
    "Application" ||--o{ "OperationRecord" : "has"
    "User" }o--|| "Role" : "belongs to"
    "Role" ||--o{ "RolePermission" : "has"
    "Permission" ||--o{ "RolePermission" : "has"
```

### 6.2 数据定义

- 所有数据以 JSON 文件存储于后端 `data/` 目录
- 初始化脚本生成包含多种状态的模拟数据
- 申请状态枚举：`pending | in_review | approved | rejected | withdrawn`
- 节点状态枚举：`pending | active | approved | rejected | skipped`
- 异常类型枚举：`over_permission | missing_approver | empty_record | timeout`
