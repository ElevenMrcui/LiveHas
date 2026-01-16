# 还活着（Still Alive）开发规范

## 目标
- 失败可见：用户触发的任何操作失败，页面必须给出明确提示
- 口径一致：接口响应结构统一、错误文案可国际化
- 易维护：减少重复 try/catch、减少散落的 `Alert`、避免静默失败

## 统一提示
- 全局提示使用 `ToastProvider` + `useToast()`
- 禁止在业务里新增 `Alert.alert` 作为失败提示（特殊场景除外）

## 错误映射
- 统一使用 `getErrorMessage(error, t)` 将异常转换为用户可读文案
- 网络/权限/配置类错误优先映射为 `common.*` 的多语言文案

## 接口返回结构
- 统一使用 `ApiResponse`：
  - 成功：`{ success: true, data, message? }`
  - 失败：`{ success: false, message, error? }`
- 统一使用 `createSuccessResponse` / `createErrorResponse` 生成响应

## 关键交互要求
- 所有用户触发的写操作（登录、注册、发帖、点赞、评论、打卡、上传头像等）必须：
  - 有加载态（按钮禁用/转圈）
  - 失败时 toast 提示原因

## 兜底
- 顶层使用 `ErrorBoundary`，避免白屏；提供“重新加载”按钮
