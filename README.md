# scripts

个人自用脚本 / 插件合集（代理工具、App 脚本等）。

## Loon

| 插件 | 说明 | Raw 链接 |
| --- | --- | --- |
| [iReloc Anti-Snapback](Loon/iReloc-Anti-Snapback.plugin) | 屏蔽 Apple Wi-Fi/蜂窝定位校验域名（`gs-loc`），稳定长距离虚拟定位防回弹，不影响 Apple 地图 | [raw](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/iReloc-Anti-Snapback.plugin) |
| [哔哩主题 (BiliTheme)](Loon/BiliTheme/) | 哔哩哔哩装扮商城 / 盲盒卡池一键注入主题皮肤、加载动画与空间头图（作者 @chaoscard，v3.1.3） | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/BiliTheme/%E5%93%94%E5%93%A9%E4%B8%BB%E9%A2%98.plugin) |
| [淘宝去广告](Loon/Taobao/Taobao.plugin) | 淘宝去开屏/弹窗/信息流广告等（作者 杏九，本地定制版：修复 Wi‑Fi 下失败——放行长连接与图片 CDN，拦截网关 QUIC/TCP 443 私有协议；脚本 Taobao.js/TaobaoBadge.js/TaobaoGlobal.js 已镜像至本仓库） | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/Taobao/Taobao.plugin) |
| [bilibiliEx](Loon/BilibiliEx/bilibiliEx.lpx) | 哔哩哔哩增强插件（作者 nekosayax，fork 自 nekosayax/bilibiliEx，脚本与图标已镜像） | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/BilibiliEx/bilibiliEx.lpx) |
| [中国移动净化与签到](Loon/CMCC/ChinaMobile.plugin) | 中国移动 App 去广告净化 + 每日多账号签到（由 Tag36/Surge 模块转换为 Loon，脚本已镜像） | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/CMCC/ChinaMobile.plugin) |
| [京东去广告 (JDPure)](Loon/JD/JDPure.plugin) | 京东 / 京东外卖去开屏、弹窗广告，精简首页、商品页、订单页、外卖页和我的页面（作者 Hey-sayiwanna，镜像版，脚本托管在本仓库） | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/JD/JDPure.plugin) |
| [Telegram 链接跳 Nagram](Loon/Telegram/TelegramToNagram.plugin) | 把 t.me / telegram.me / telegram.dog 网页链接 302 到 Nagram 原生深链（频道/帖子/话题/私有频道/邀请/贴纸包等），纯规则无脚本，需 MITM | [plugin](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/Telegram/TelegramToNagram.plugin) |
| [iRingo: WeatherKit](Loon/iRingo-WeatherKit/iRingo.WeatherKit.lpx) | iRingo WeatherKit：解锁全部天气功能，修改空气质量 / 降水 / 天气 / 预警数据（作者 VirgilClyne 等，v4.0.0-beta5） | [lpx](https://raw.githubusercontent.com/vyren968/scripts/main/Loon/iRingo-WeatherKit/iRingo.WeatherKit.lpx) |

> BiliTheme 目录下保留了本地版插件 `哔哩主题-local.plugin`（`script(...)` 引用 Loon 本地脚本文件名，配合 `BiliTheme.response.js`、`BiliTheme.api.js` 放进 iCloud 云盘 `Loon/Script` 使用）；仓库里的 `哔哩主题.plugin` 已改为指向 GitHub Raw 链接，可直接导入。

### 安装（Loon）

复制 Raw 链接，在 Loon 中：配置 → 插件 → 右上角 `+` → 粘贴链接下载并启用。

iReloc Anti-Snapback 一键导入：

```
loon://import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fvyren968%2Fscripts%2Fmain%2FLoon%2FiReloc-Anti-Snapback.plugin
```

哔哩主题一键导入：

```
loon://import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fvyren968%2Fscripts%2Fmain%2FLoon%2FBiliTheme%2F%25E5%2593%2594%25E5%2593%25A9%25E4%25B8%25BB%25E9%25A2%2598.plugin
```

Telegram 链接跳 Nagram 一键导入：

```
loon://import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fvyren968%2Fscripts%2Fmain%2FLoon%2FTelegram%2FTelegramToNagram.plugin
```
