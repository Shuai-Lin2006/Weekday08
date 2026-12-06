# 安全策略（Security Policy）

## 安全架构边界

**星期八 WEEKDAY 08** 为纯前端静态 Web 应用与离线 PWA：

- 无后端服务器、无用户账号、无密码存储。
- 所有学习进度、回忆日志与偏好均保存在用户当前浏览器的本地 IndexedDB / `localStorage`。
- 导出的 `.json` 备份文件由用户自行保存，请勿将包含个人学习历史的完整备份公开粘贴到公共 Issue 中。

## 报告安全问题

如果你发现可能影响用户数据安全、XSS 注入、JSON 导入解析异常或构建链安全的问题：

1. **请勿在公开 Issue 中直接披露可被利用的细节**。
2. 优先通过 GitHub 仓库的 **Security Advisories（Private vulnerability reporting）** 提交报告，或在确认不涉及敏感利用细节后联系仓库维护者 `Shuai-Lin2006`。
3. 报告中请尽量提供复现步骤、浏览器版本、影响范围及建议修复思路。
