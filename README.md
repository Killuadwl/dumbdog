# 今天笨了吗？ · DumbDog

一只安静陪你工作的 Windows 桌面大笨狗。平时站着，打字时陪你办公，鼠标靠近时凑过来，空闲时偶尔跳一跳、亲几下。

当前版本：**1.0.0-preview.13**，[自定义表情便携版](docs/换表情.md)。

![角色动图资源预览](docs/character.gif)

**桌宠产品与交互设计：[@Killuadwl](https://github.com/Killuadwl)**

大笨狗角色版权归「大笨狗之家」所有。感谢大笨狗之家创造了大笨狗，给大家带来开心～

## 现在能做什么

- **跟着打字：** 真实键盘输入驱动打字片段，停止后恢复静置，已排除推电脑动作。
- **悬停互动：** 鼠标进入角色互动区域时靠近，移出后恢复。
- **随时撒娇：** 设置中有独立的“亲亲一下”和“跳一跳”按钮，重复点击不叠加。
- **自己调频率：** 自动跳跃和亲亲分别开关，间隔 1–1440 分钟、连播 1–10 遍，自动保存。
- **适应桌面：** 透明无边框、置顶、拖动、大小调整、鼠标穿透、托盘控制、窗口位置保存。
- **本地使用：** 无需账号，不提供情侣联网消息；可以暂停键鼠监听，开机启动默认关闭。

## 下载与运行

从 Releases 下载预览 13 的 portable.zip，全部解压后双击「今天笨了吗.exe」。更新时先从托盘退出旧版。预览 12 的安装包不支持换图。

目标为 Windows 10/11 x64；目前已在 Windows 11 本机进行短时运行验证，Windows 10 和另一台电脑的完整兼容验收尚未完成。运行依赖 WebView2；包内附微软在线安装器，缺少组件时需要联网安装一次。

## 实现

技术栈为 Tauri v2、Rust、TypeScript 和 HTML5 Canvas 2D。

```text
Windows 输入 / 指针悬停 / 手动命令 / 独立倒计时
                      ↓
             DogAnimationController
           静置 · 打字 · 靠近 · 跳跃 · 亲亲
                      ↓
                DumbDogRenderer
              原图帧资源 + 原始帧时长
```

角色资源使用透明帧序列，通过集中控制器处理优先级、重复触发和恢复。跳跃与亲亲独立计时，手动互动不依赖自动动作开关；当前支持内置素材的行为切换，不提供任意 GIF 上传和动作绑定编辑器。

配置经 Tauri 命令交给 Rust 保存，再通过事件通知主窗口；新字段有默认值，兼容早期配置。保留原生输入与密码隐私保护链路，停止不需要的 MCP、OBS 与上游自动更新启动链路。

## 开发

安装 Node.js/npm、Rust stable MSVC、Visual Studio C++ Build Tools/MSVC/Windows SDK，以及 WebView2。

```powershell
npm ci
npm run build
npm run test:controller
npm run tauri:dev
```

构建不依赖开发服务器的预览 exe：

```powershell
npm run build
$env:CARGO_PROFILE_DEV_DEBUG='0'
$env:CARGO_INCREMENTAL='0'
cargo build --manifest-path src-tauri/Cargo.toml --locked --features tauri/custom-protocol
```

产物为 `src-tauri/target/debug/DumbDog.exe`。更多说明见 [BUILD.md](BUILD.md)。

## 目录

```text
src/                 前端入口、Canvas 引擎、狗角色渲染与资源
src-tauri/           原生输入、窗口、配置、托盘和命令
tests/               动作控制器回归检查
docs/                架构、验证范围及纯角色预览
```

## 当前边界

仍为预览版。灰色办公椅待机、快打专用表现、独立左右爪与鼠标逐点同步、正式安装包完整安装/卸载验收未完成；没有两小时稳定性、完整多屏/DPI 和 CPU/内存/FPS 的实测结论。详见 [测试说明](docs/VALIDATION.md)。

本仓库不包含开发工具、依赖缓存、个人配置、原始微信录屏或桌面截图。代码来源及素材范围见 [NOTICE.md](NOTICE.md)，代码许可原文见 [LICENSE](LICENSE)。
