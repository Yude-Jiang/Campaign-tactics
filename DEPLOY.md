# 部署到 Cloud Run（从 Cloud Shell 发布）

服务：`campaign-tactics` ｜ 区域：`asia-east1`（台湾）｜ 项目：`st-china-ai-force`

应用是 React + Vite 前端 + Express 服务器（`server.js`，监听 `8080`）。
API Key **不打进镜像**，而是运行时由服务账号从 Secret Manager 读取
（见 `server.js` 的 `loadSecretsFromGSM`）。

---

## 0. 在 Cloud Shell 拿到代码

```bash
git clone -b claude/blissful-goodall-SRNbg https://github.com/yude-jiang/campaign-tactics.git
cd campaign-tactics
```

> 已经 clone 过就 `git pull` 即可。

## 1. 设置项目并开启所需 API（每个项目只需一次）

```bash
gcloud config set project st-china-ai-force

gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com
```

## 2. 创建/确认 Secret Manager 中的密钥（每个 Key 只需一次）

`server.js` 会读取这 5 个密钥：

```
VITE_GEMINI_API_KEY  VITE_DEEPSEEK_API_KEY  VITE_QWEN_API_KEY  VITE_DOUBAO_API_KEY  VITE_Kimi_API_KEY
```

创建（或更新一个新版本）示例：

```bash
# 首次创建：
printf 'YOUR_GEMINI_KEY' | gcloud secrets create VITE_GEMINI_API_KEY --data-file=-

# 之后更新成新值（追加新版本，代码读取 latest）：
printf 'NEW_KEY' | gcloud secrets versions add VITE_GEMINI_API_KEY --data-file=-
```

对其余 4 个 Key 重复上面的步骤即可（用不到的 Key 可以跳过，缺失时该模型功能不可用，不影响启动）。

## 3. 给 Cloud Run 的运行服务账号授予读取密钥权限（只需一次）

默认运行身份是 Compute 默认服务账号 `PROJECT_NUMBER-compute@developer.gserviceaccount.com`：

```bash
PROJECT_NUMBER=$(gcloud projects describe st-china-ai-force --format='value(projectNumber)')
RUNTIME_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

gcloud projects add-iam-policy-binding st-china-ai-force \
  --member="serviceAccount:${RUNTIME_SA}" \
  --role="roles/secretmanager.secretAccessor"
```

## 4. 发布（每次部署都跑这一条）

```bash
gcloud run deploy campaign-tactics \
  --source . \
  --region asia-east1 \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi
```

`--source .` 会用仓库里的 `Dockerfile` 在 Cloud Build 云端构建后自动部署。
完成后命令行会输出形如 `https://campaign-tactics-xxxxx.asia-east1.run.app` 的访问地址。

---

## 验证

```bash
URL=$(gcloud run services describe campaign-tactics --region asia-east1 --format='value(status.url)')
curl -s "$URL/config.js"   # 应返回 window.env = {...}，且对应的 Key 非空
```

打开 `$URL` 即可访问应用。

## 常见问题

- **`/config.js` 里 Key 为空** → 第 2 步的密钥没建，或第 3 步的 IAM 没授权（看 Cloud Run 日志里
  `Could not load secret ...` / `No GCP credentials` 的提示）。
- **改了密钥但应用还是旧值** → 容器在启动时读取一次。重新部署（第 4 步）或
  `gcloud run services update campaign-tactics --region asia-east1 --no-traffic && ...` 触发新修订版即可。
- **想用环境变量而不是 Secret Manager**（本地/临时）→ 部署时加
  `--set-env-vars VITE_GEMINI_API_KEY=xxx`，`server.js` 会优先用已存在的 env，跳过 Secret Manager。
