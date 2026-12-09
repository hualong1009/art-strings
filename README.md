# 字符画生成器 · ASCII Art Generator

一个纯前端的字符画生成项目：把普通文字转换成 ASCII 字符画（Text Art），支持 332 种字体、自定义大小与颜色，全部在浏览器本地完成，不依赖任何后端。

![主界面](docs/screenshots/main.png)

## 功能

- 🎨 内置 **332 种 FIGlet 字体**，下拉即可切换
- 🔍 **调整大小**：滑块调节 6px ~ 120px（影响预览与 PNG 导出的实际尺寸）
- 🎯 **颜色设置**：文字颜色（默认黑色）与背景颜色均可自定义
- 📐 **最大宽度**：限制字符画单行的**字符列数**（不是字号），超出自动折行；0 = 不换行
- 📋 一键**复制纯字符**、下载 `.txt`（浏览器支持时使用原生「另存为」对话框）
- 🖼️ **下载 PNG**：把当前字号与颜色直接烘焙进图片
- 🗂️ 字体预览画廊（分页加载，一键套用）
- 💾 参数自动保存到本地，下次打开继续用

> 说明：`.txt` 与复制的都是纯字符，本身不含字号和颜色（在目标文档里设置字体大小/颜色即可）；若想把当前大小与颜色一起带走，请用「下载 PNG」。

## 效果展示

### 调整大小与颜色

![调整大小与颜色](docs/screenshots/color-and-size.png)

### 字体预览画廊

![字体预览画廊](docs/screenshots/fonts-preview.png)

### 关于弹窗

![关于弹窗](docs/screenshots/about.png)

## 在线使用

GitHub Pages：<https://hualong1009.github.io/art-strings/>

## 本地开发

```bash
npm install
npm run dev        # 启动开发服务器
```

## 构建

```bash
npm run build      # 输出到 dist/
npm run preview    # 预览构建结果
```

字体文件位于 `public/fonts/`（.flf 格式）。如需重新生成字体名称清单：

```bash
npm run generate:fonts
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages（见 `.github/workflows/deploy.yml`）。

首次使用时需在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。

## 技术栈

- [Vite](https://vitejs.dev/) — 构建工具
- [figlet](https://www.npmjs.com/package/figlet) — ASCII 字符画渲染引擎

## 开发者

- hualong1009 — <https://www.github.com/hualong1009>

## 开源协议

本项目基于 [Apache License 2.0](LICENSE) 开源。

```
Copyright 2026 hualong1009

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
