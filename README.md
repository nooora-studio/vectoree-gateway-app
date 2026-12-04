# VECTOREE GATEWAY（可点原型）

Vectoree 网关官方轻量配套应用的 **可点 UI 原型**。纯前端、全部假数据，不接真实后端、不写本地文件、不发真实请求。

用来演示「装好就能用的常驻小窗」：贴上 Key 进入后，在同一屏切换网关或模型、测速、看用量，并浏览模型库。不是可安装的正式客户端，也不是多厂商网关管理器。

在线预览（GitHub Pages）：[https://nooora-studio.github.io/vectoree-gateway-app/](https://nooora-studio.github.io/vectoree-gateway-app/)

## 截图

![常驻主界面](screenshots/main.png)

![用量页](screenshots/usage.png)

![模型详情页](screenshots/model-detail.png)

## 功能说明

- **登录门**：一次性入口，粘贴 Key（随便填，留空也行）。正式版会换成官网账号登录。
- **常驻主界面（一屏）**：顶部状态条（接入状态 / 网关下拉 / 模型下拉 / 延迟 / 测速·用量）→ 三张工具卡（Cursor、Claude Code、Codex：开关、一键接入、就地切模型）→ 底部「上次测速」（整屏唯一的表盘）与「今日用量」。
- **模型库（`#/models`）**：搜索、按厂商筛选、复制完整模型名、设为当前模型（与主界面下拉同步）。点卡片或「详情」进入 `#/models/<slug>`：模态流（输入 → 输出）、规格与价格（含展示用 cache 价）、推理档位标尺（推理型模型）、按工具的「怎么用」、和当前模型比、相关模型，以及侧栏（完整 id、价格摘要、设为当前）。`vectoree/auto` 为自动路由，只写「由候选决定」，不承诺策略，也不给出省钱数字。
- **用量页（`#/usage`）**：今日 / 7 天 / 30 天；总花费、Token、请求数、额度占用；按模型 / 渠道节点 / 工具拆分，各维度合计一致。金额为美元。
- **工具卡「测试连接」**：测的是「该工具 + 当前模型」这条链路的假连通性，与顶部「测速」（测网关节点 hk-1 / sg-1 / us-1）不是同一件事。
- 页脚可切到「首次未接入」空态，或重置演示数据。

路由是地址栏 hash（`#/app`、`#/models` 等），刷新不会向服务器要子路径，也不需要服务端 SPA 回退。

设计：Acid Brutalism（纸色 `#F1F1E8`、强调色 `#D8FF00`、`#111` 黑边、克制硬阴影）。三个工具 logo 为自绘单色近似图标，非官方素材。

## 仓库结构

站点文件全部在 `docs/`（这是 GitHub Pages 的发布目录，也是 Vercel 的输出目录）：

```
docs/index.html    入口
docs/style.css
docs/app.js
vercel.json        告诉 Vercel 发布 docs/，不要发布仓库根目录
```

没有打包步骤，也没有 `dist/`。仓库根目录没有 `index.html`：如果按默认把仓库根目录当成网站根来发布，访问 `/` 会 404。这不是缺了半个前端，而是入口在 `docs/`。

## 本地运行

无需 `npm install`，也无需构建。任选一种：

```bash
# 打开入口文件
# macOS
open docs/index.html

# 或起一个本地静态服务（推荐，避免浏览器把本地文件限制过严）
python3 -m http.server 8080 --directory docs
# 然后访问 http://localhost:8080/

# 若已安装 Node，也可以：
npm start
# 同样访问 http://localhost:8080/
```

资源路径都是相对路径（`style.css`、`app.js`），在根路径 `/` 或 GitHub Pages 子路径 `/vectoree-gateway-app/` 下都能加载。

## 构建

没有构建。`docs/` 里的 HTML / CSS / JS 就是最终产物。`package.json` 里的 `start` / `dev` 只是起静态服务，不会生成新文件。

## 部署到 GitHub Pages

仓库已按 **main 分支的 `/docs` 目录** 发布：

1. 在 GitHub 仓库 **Settings → Pages** 中，Source 选 **Deploy from a branch**。
2. Branch 选 `main`，Folder 选 `/docs`，保存。
3. 站点地址为 `https://<user>.github.io/vectoree-gateway-app/`。

推送到 `main` 后，Pages 会自动更新。不要改成「发布仓库根目录」，否则会和本地一样找不到入口页。

## 部署到 Vercel

本仓库已带 `vercel.json`：Framework 为 Other（`null`），跳过安装和构建，**Output Directory 为 `docs`**。这样 Vercel 的网站根路径 `/` 会直接落到 `docs/index.html`，和本地 `python3 -m http.server --directory docs` 一致。

1. 在 [Vercel](https://vercel.com) 中 Import 本 GitHub 仓库（`nooora-studio/vectoree-gateway-app`）。
2. **Root Directory 保持仓库根目录**（不要填 `docs`）。若再把 Root Directory 设成 `docs`，又叠上 `outputDirectory: "docs"`，会去找不存在的 `docs/docs/`。
3. Framework Preset、Build Command、Output Directory 可留空或保持默认，以仓库里的 `vercel.json` 为准。
4. 点击 Deploy。

若这个 Vercel 项目是在补配置之前创建的，页面已经 404：把上述设置核对一遍后，在 Vercel 里对该部署 **Redeploy**（用最新的 `main` 即可）。不需要改 Framework 为 Next / Vite，也不需要填写构建命令。

不需要额外的环境变量，也没有服务端 API。

## 许可证

MIT。见 [LICENSE](LICENSE)。
