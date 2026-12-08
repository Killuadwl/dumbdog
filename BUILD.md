# 构建与交接

项目当前提供 Windows x64 便携预览版，版本 1.0.0-preview.12。

## 环境

- Node.js 和 npm。
- Rust stable，目标 x86_64-pc-windows-msvc。
- Visual Studio C++ Build Tools，包括 MSVC 和 Windows SDK。
- WebView2 运行时。

工具安装后，在仓库根目录运行：

```powershell
npm ci
npm run build
npm run test:controller
```

启动开发模式：

```powershell
npm run tauri:dev
```

生成嵌入前端资源、不依赖 Vite 的预览 exe：

```powershell
npm run build
$env:CARGO_PROFILE_DEV_DEBUG='0'
$env:CARGO_INCREMENTAL='0'
cargo build --manifest-path src-tauri/Cargo.toml --locked --features tauri/custom-protocol
```

输出位于 `src-tauri/target/debug/DumbDog.exe`。关闭调试符号及增量编译用于降低开发缓存占用，不代表这是 release 优化构建。

正式 NSIS 安装包可通过 `npm run tauri:build -- --bundles nsis --target x86_64-pc-windows-msvc` 生成，但当前尚未完成其安装/卸载验收。

## 运行与分发

Releases 的便携 ZIP 包含 exe、使用说明、微软 WebView2 在线安装器和许可原文。不要直接在 ZIP 内运行；先全部解压。缺少 WebView2 的系统首次需要联网安装组件。

用户配置保存在系统用户目录的 AppData/Roaming/DumbDog，不加入仓库。开机启动默认关闭；完整退出请使用设置或托盘菜单。

## 缓存维护

Rust target 与重复打包目录可在阶段完成后清理。保留可复用的工具链及 Cargo 下载依赖，避免小改动再次全量下载。二进制交付用 Releases，不放进源码 Git 历史。
