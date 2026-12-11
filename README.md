# STEMHUB · PRIME X LAB

面向工程项目咨询的中文工作台。顾问可按专业、技术、研究方法和实施条件筛选课题，为学生配置 24、36 或 48 小时的教学方案，保存记录并导出独立 HTML 或打印为 PDF。

## 本地运行

使用 Node.js 22 或更新版本。项目没有第三方运行或构建依赖。

```sh
npm run dev
```

打开终端显示的本地地址。修改源码后刷新浏览器即可。仅安装 Node.js 时，可直接运行 `node scripts/dev.mjs`。

## 目录

| 位置 | 内容 |
| --- | --- |
| `index.html`、`src/views/` | 页面框架、教学方案表单及咨询指南 |
| `src/data/` | 按项目系列组织的课题、专业及图片索引 |
| `src/controls/` | 共用下拉控件、可搜索选项与键盘交互 |
| `src/library/` | 筛选、排序、项目详情和实施要求 |
| `src/planner/` | 学生资料、教学任务、成果规划、浏览器记录及离线报告 |
| `src/styles/`、`assets/` | 全站样式、品牌图和课题参考图 |
| `scripts/` | 开发服务和静态构建 |
| `.github/workflows/pages.yml` | GitHub Pages 自动部署 |

## 构建与发布

```sh
npm test
npm run build
```

构建会将页面片段合并到 `dist/index.html`，并复制脚本、样式与图片。将 `dist/` 作为静态站点发布即可。文件使用相对路径，支持 GitHub Pages 的仓库子路径。仓库的 Pages 来源应设为 **GitHub Actions**；推送至 `main` 后工作流会重新构建和发布。

## 数据与报告

学生资料和保存的方案存于访问者当前浏览器的 localStorage。打开旧版 HTML 和访问新网址属于不同的浏览器存储空间，旧记录不会自动迁移。独立 HTML 报告包含所选项目图片、标志和打印样式，可离线查看。PDF 使用浏览器的打印功能生成。
