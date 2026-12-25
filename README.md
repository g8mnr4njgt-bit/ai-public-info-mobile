# AI 多源信息检索（手机静态网页）

这是一个可部署到 GitHub Pages 的中文静态网页项目。支持：
- 手机自适应界面与 PWA 主屏幕入口
- 公开网页搜索入口（跳转到搜索引擎）
- 本地导入 CSV / JSON
- 基础字段检索、重复值提示
- 导出 JSON 与 TXT 报告
- 不将导入文件上传到服务器

## 重要限制
GitHub Pages 只能托管静态文件，不能运行 Python 后端、数据库或后台采集机器人。此版本不会访问酒店、医疗、公安、银行等非公开系统，也不提供社工库或泄露数据接入。

请仅导入本人或已获授权处理的数据。不要将真实敏感个人数据提交到 GitHub 仓库。浏览器内存中的数据在刷新或关闭页面后不会保留。

## 部署到 GitHub Pages
1. 在 GitHub 新建一个空仓库，例如 `ai-public-info-mobile`。
2. 将本项目全部文件上传到仓库根目录。
3. 打开仓库 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**。
5. Branch 选择 `main`，目录选择 `/ (root)`，点击 Save。
6. 等待 GitHub Pages 发布，访问页面显示的 `https://用户名.github.io/仓库名/` 地址。
7. iPhone Safari 打开网址，点击分享 → 添加到主屏幕。

## 数据格式
CSV 第一行作为字段名，例如：
```csv
姓名,邮箱,来源,日期
示例用户甲,demo@example.com,本人提供,2026-01-01
```
JSON 顶层应为对象数组：
```json
[
  {"姓名":"示例用户甲","邮箱":"demo@example.com","来源":"本人提供"}
]
```

## 后续可扩展
如需多用户登录、云端数据库、定时任务、受控 API 接入，需要另行部署后端服务；不要把 API 密钥写进前端代码或公开仓库。
