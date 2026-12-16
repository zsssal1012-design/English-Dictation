# English Dictation · 英语默写

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web%20%7C%20Pad-brightgreen)]()
[![在线体验](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-GitHub%20Pages-orange)](https://zsssal1012-design.github.io/English-Dictation/)

> 面向初中生的**英语默写练习工具**。单元词库、短语翻译录入、不规则动词、三折叠积木组装全部内置，
> 一个 HTML 文件跑遍平板、手机、电脑浏览器；也可以装成 Android APK 离线使用。

**🎧 在线体验（零安装，点开即用）**：https://zsssal1012-design.github.io/English-Dictation/

**English**: An offline-first English dictation practice app for middle school students.
Single-file web app + zero-dependency Android WebView shell. No framework, no server, no account.

---

## ✨ 功能

| 模块 | 说明 |
|---|---|
| **单词默写** | 按年级 / 单元选择词库，勾选本次要默写的单词，开始默写 |
| **短语默写** | 每单元分节录入 `英文短语`，点击「翻译并添加」自动获取中文，自动勾选新词条 |
| **三折叠** | 积木式组装卡片：本体 / 变形 / 变形用法 三块拖拽拼装，支持点选与拖拽两种操作 |
| **不规则动词** | 成组勾选不规则动词（原形 / 过去式 / 过去分词），全选或按需选 |
| **默写页** | 大卡片翻题，点击卡片看答案，左右半屏翻页，滑到底部滑杆交卷 |
| **结果页** | 本次默写清单，自动存入默写记录 |
| **记录页** | 按日期分组、可按类型（单词 / 短语 / 三折叠 / 不规则）与单元筛选，支持展开明细 |
| **玻璃拟态 UI** | 全新视觉：玻璃卡片、玻璃按钮、玻璃滑杆、玻璃分段控件、玻璃复选框、玻璃弹窗与 Toast |
| **数据本地化** | 词库与记录保存在浏览器 localStorage，**不联网也能默写**（仅"短语翻译"需要网络） |

---

## 🚀 三种用起来的方式

**① 双击就能用（推荐给家长）**
下载 [`dist/english-dictation.html`](dist/english-dictation.html)，双击用浏览器打开即可。可以放桌面、发微信、丢进平板。

**② 装成 App（平板 / 手机）**
安装 [`dist/English-Dictation.apk`](dist/English-Dictation.apk)。横屏全屏、无地址栏，离线可用。

**③ 自己改、自己编译**
```bash
cd web
npm install
npm run dev      # 本地开发预览
npm run build    # 打包成单文件 HTML -> web/dist/index.html
```
打包流程：`web/dist/index.html` → 覆盖 `android/assets/index.html` → 用 `aapt` + `javac` + `dx` + `zipalign` + `apksigner` 出包（**不需要 Gradle / Android Studio**）。
> 签名密钥（keystore）**不进入本仓库**，重新出包时请自备。

---

## 📦 词库格式

一行一条，英文和中文用**英文逗号**分隔：

```
apple,苹果
take off,起飞；脱下
```

短语模块支持在右侧输入框录入后点击「翻译并添加」自动补齐中文。

---

## 🗂 目录结构

```
web/          React + Vite + Tailwind 源码（构建目标：单文件 HTML）
  src/pages/  WordPage(单词) PhrasePage(短语) TriPage(三折叠) IrrPage(不规则动词)
              QuizPage(默写) ResultPage(结果) RecordPage(记录)
  src/components/liquid-glass/   玻璃拟态组件库
android/      Android WebView 外壳（AndroidManifest / 图标 / res / MainActivity.java）
dist/         直接可用的成品：单文件 HTML + 已签名 APK
```

---

## 🧱 技术栈

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · 自研 Liquid Glass 组件层 · `vite-plugin-singlefile`（产出单文件）
Android 外壳：纯 `WebView` + `file:///android_asset/index.html`，minSdk 21。

---

## 🔗 相关项目

- **[Chinese Dictation](https://github.com/zsssal1012-design/Chinese-Dictation)** — 语文默写（古诗文 / 字词 / 注释）
- **[moxie](https://github.com/zsssal1012-design/moxie)** — 最早的原型仓库，**已停止更新**，请使用本仓库

## 📄 许可

代码基于 [Apache-2.0](LICENSE) 开源。欢迎提 Issue 反馈问题或想要的功能。
