# koishi-plugin-removebg-pro

[![NPM version](https://img.shields.io/npm/v/koishi-plugin-removebg-pro?color=blue)](https://www.npmjs.com/package/koishi-plugin-removebg-pro)
[![NPM license](https://img.shields.io/npm/l/koishi-plugin-removebg-pro)](https://github.com/WhiteBr1ck/koishi-plugin-removebg-pro/blob/main/LICENSE)

调用 [remove.bg](https://www.remove.bg/) 或兼容其 `/v1.0/removebg` 协议的 API 来移除图片背景。支持丰富的配置项、自定义 API 地址和灵活的指令调用。

## 📦 安装

您可以前往 Koishi 插件市场，搜索 `removebg-pro` 并安装。

## ⚙️ 配置

安装完成后，请在 Koishi 控制台的插件配置页面进行设置。

- **apiKey**: (必需) 您的抠图服务 API 密钥。
- **apiUrl**: (可选) API 接口地址，默认为 `https://api.remove.bg/v1.0/removebg`。由于 remove.bg 自助 API 计划于 2026 年 12 月 1 日停止服务，您可以将其修改为任何兼容 remove.bg `/v1.0/removebg` 协议的第三方服务地址。
- **commandName**: (可选) 触发插件的指令名称，默认为 `removebg`。
- **API 参数配置**:
  - 在此区域内，您可以预设图片处理的默认参数，如输出格式、图片尺寸、默认背景色等。所有配置项均有详细说明。

## 🔑 API 密钥与使用限制

**remove.bg 的 API 为每个账户提供每月 50 次的免费调用额度。** 超出额度后 API 将无法使用，直到下个月重置。

您可以按照以下步骤获取您的 API 密钥：

1.  访问 [remove.bg](https://www.remove.bg/) 官网并注册账户。
2.  在 https://www.remove.bg/api#remove-background 点击 Get API Key 选项。
3.  创建一个新的 API Key 并将其复制到本插件的 `apiKey` 配置项中。

## 📖 指令用法

本插件的指令设计兼顾了配置的便利性与调用的灵活性。

**基础用法**

直接发送指令并附带一张图片，或回复（引用）一张已有的图片。插件将根据您的预设配置进行处理。

> /removebg `[图片]`

**进阶用法：临时指定背景色**

使用 `-b` 或 `--bg` 选项可以临时指定一个背景色，该颜色会覆盖您在配置中设定的默认背景色。

1.  **指令、选项、图片在同一条消息中发送:**
    ```
    /removebg -b green [图片]
    ```

2.  **回复(引用)一张图片，再发送指令和选项:**
    *(在回复某张图片后发送)*
    ```
    /removebg -b ffffff
    ```

## 📝 免责声明

- 本插件是基于 remove.bg 公共 API 开发的第三方工具，与 remove.bg 官方无任何关联。
- 请妥善保管您的 API Key。任何因 API Key 滥用或泄露导致的损失，本插件作者概不负责。
- 使用本插件即表示您同意并承诺遵守 remove.bg 的服务条款。
- 本插件按“原样”提供，不提供任何明示或暗示的保证。

## © 许可证

本项目基于 [MIT](./LICENSE) 许可证发布。