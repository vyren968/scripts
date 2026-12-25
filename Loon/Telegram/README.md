# Telegram 链接跳 Nagram

把 `t.me` / `telegram.me` / `telegram.dog`（含 `www.`、http/https）的网页链接 302 重定向到 Nagram 原生深链，浏览器、其它 App 里点 Telegram 链接时直接由 Nagram 打开，不再落网页。

- 纯规则插件，无脚本；24 条 Rewrite 规则（Loon 3.5.1 build 978 起的新版 Rewrite 语法）
- 需要开启 Loon MITM 并信任证书（hostname 已写在插件里：`t.me, www.t.me, telegram.me, www.telegram.me, telegram.dog, www.telegram.dog`）
- 插件参数：`启用重定向`（默认开，关掉即放行所有链接）、`Nagram Scheme`（默认 `nagram`，可切 `na`）

## 链接映射

| 网页链接 | Nagram 深链 |
| --- | --- |
| `t.me/<user>` | `nagram://resolve?domain=<user>` |
| `t.me/<user>/<post>` | `nagram://resolve?domain=<user>&post=<post>` |
| `t.me/<user>/<post>?single` | `nagram://resolve?domain=<user>&post=<post>&single` |
| `t.me/<group>/<thread>/<post>` | `nagram://resolve?domain=<group>&thread=<thread>&post=<post>` |
| `t.me/+<hash>`、`t.me/joinchat/<hash>` | `nagram://join?invite=<hash>` |
| `t.me/c/<channel>/<post>` | `nagram://privatepost?channel=<channel>&post=<post>` |
| `t.me/c/<channel>/<thread>/<post>` | `nagram://privatepost?channel=<channel>&thread=<thread>&post=<post>` |
| `t.me/s/<user>[/<post>]` | `nagram://resolve?domain=<user>[&post=<post>]` |
| `t.me/addstickers/<name>` | `nagram://addstickers?set=<name>` |
| `t.me/addemoji/<name>` | `nagram://addemoji?set=<name>` |
| `t.me/addlist/<slug>` | `nagram://addlist?slug=<slug>` |
| `t.me/setlanguage/<lang>` | `nagram://setlanguage?lang=<lang>` |
| `t.me/addtheme/<slug>` | `nagram://addtheme?slug=<slug>` |
| `t.me/nft/<slug>` | `nagram://nft?slug=<slug>` |
| `t.me/share/url?...` | `nagram://msg_url?...`（query 原样透传） |
| `t.me/invoice/<slug>` | `nagram://invoice?slug=<slug>` |
| `t.me/giftcode/<slug>` | `nagram://giftcode?slug=<slug>` |
| `t.me/login/<code>` | `nagram://login?code=<code>` |
| `t.me/confirmphone?...` | `nagram://confirmphone?...`（query 原样透传） |
| `t.me/m/<slug>` | `nagram://message?slug=<slug>` |

保留路径（`c`、`s`、`joinchat`、`contact`、`settings`、`user` 等）不会当作用户名处理，这类链接保持原样不跳转，避免误跳。

## 用法与注意

1. 导入插件（Raw 地址见仓库 README），启用并确认 MITM 已开启、证书已信任。
2. **已装官方 Telegram 时**：iOS 的 Universal Links 可能在请求发出前就把 `t.me` 直接交给某个 App，Loon 拦不到。另外 Nagram 13.1+ 默认开启「注册 Telegram 链接」（设置 → 其他 → 实验性），会把 `tg://` 链接按 t.me 通用链接形式转交给官方 Telegram——想留在 Nagram 就把这个开关关掉。
3. Nagram 同时注册 `nagram://` 与 `na://`；如果还装了 tdot 等同样注册 `nagram` 的客户端发生歧义，把插件参数里的 Scheme 切到 `na`。
4. 未安装 Nagram 时链接不会回退网页（302 到自定义 scheme 无处理者即无反应）。

## 测试

`build.py` 是规则源，`emit.py` 生成 `.plugin`，`test_rules.py` 解析生成后的插件文件并跑 40 条回归用例（邀请、私有频道、话题串、保留路径、参数替换等）。插件本体另经 Loon 的 `loon_plugin_validate` 校验通过。
