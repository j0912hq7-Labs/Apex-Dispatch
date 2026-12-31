**[简体中文](README.md)** · [English](README.en.md) · [한국어](README.ko.md)

# 极限调度 · Apex Dispatch

**你的模型作答，别家模型把关。**

**最强的 Agent 约束。** 你在客户端里选了哪个模型，就由它作答。极限调度先给每条消息分难度，再请 1 到 4 家别的模型看一眼。装好以后自动触发，不用再设置。

**[↓ 下载 Windows 版 3.0.2](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases/download/v3.0.2/Apex-Dispatch-3.0.2-Windows-x64.zip)** · [官网](https://j0912hq7-labs.github.io/Apex-Dispatch/) · [一键指令](https://j0912hq7-labs.github.io/Apex-Dispatch/#paste)

[![你的模型作答，别家模型把关。](docs/cover.png)](https://j0912hq7-labs.github.io/Apex-Dispatch/)

## 它替你做什么

- **你的模型说了算。** 不替你换模型，不改全局默认。
- **先定怎样算做完。** 能用命令验证的就跑，没跑过的写“未验证”。
- **按难度请人。** 同一家厂商只算一票，别家的回答只当参考，不数票。
- **秘密不出门。** 发出去的是智能体重写的一段问题，出门前在本机再查一遍。像密钥或密码就整段拦下，路径、邮箱、手机号会遮掉。
- **谁参与了，写清楚。** 没请到也照实说。

## 省算力

| 难度 | 例子 | 请几家 | 中位耗时 |
| --- | --- | ---: | ---: |
| S | 继续、谢谢、查一个事实 | 1 | 5.1 秒 |
| M | 翻译、改错、装东西 | 2 | 14.6 秒 |
| L | 排错、设计、调性能 | 3 | 46.3 秒 |
| XL | 上线、安全、数据迁移 | 4 | 样本还不够 |

耗时来自作者的电脑，2026 年 12 月 30 日，经 Magpie，共 64 轮，60 轮请到了别家。你的速度取决于登录了哪几家。

别家只收到一小段问题，不读你的对话和文件。额度用完、没登录或太慢的会自动歇一会儿。只用你已经登录的订阅，不走按量付费接口，不买额度。

## 配上 Magpie，满血

[Magpie](https://github.com/yetone/magpie) 管登录和本机网关，极限调度管怎么分、请谁、怎么验。登录一次 Magpie，GPT、Grok 等订阅就能直接被请来，不用每家再装一个命令行。Windows 包里已经带上了。没有 Magpie 也能用，走你已经登录的命令行，会慢一些。

## 装 Windows 版

1. 下载 ZIP，**完整解压**到准备长期保留的本机文件夹，双击 `极限调度.exe`。
2. 点“一键配好”，看清要改哪些文件，再确认。原来的文件会先备份。
3. 重开客户端，发一条新消息。第一次会问能不能运行请别家的命令，选“总是允许”。Codex 还要输入 `/hooks` 核准一次。

需要 Windows x64、.NET Framework 和 WebView2 Runtime。界面是简体中文。

![管理器用的是演示数据。](docs/manager.webp)

*管理器用的是演示数据。*

## 不装程序，发一段话

把下面这段发给你正在用的智能体。它自己下载、读源码、先给你看要改什么，等你同意再配好。需要 Node.js 18 或更新版本，目前只在 Windows 上实测过。

```text
请在这台电脑上帮我装好「极限调度」一键版。装完以后，每条消息仍由我在客户端里选的模型作答，再按难度自动请别家模型看一眼。

1. 运行 node -v。需要 Node.js 18 或更新版本，没有就停下来告诉我，不要自己装。
2. 新建一个临时文件夹，把 https://raw.githubusercontent.com/j0912hq7-Labs/Apex-Dispatch/main/apex.mjs 下载进去。只用这个地址。读一遍源码，确认它只做这几件事：改各客户端自己的规则和钩子文件、先备份、运行已登录的客户端命令行、访问本机的 Magpie。有别的就停下来告诉我。
3. 运行 node apex.mjs setup --preview，用白话告诉我会改哪些文件。
4. 等我同意，再运行 node apex.mjs setup，然后运行 node apex.mjs test 和 node apex.mjs status。
5. 告诉我：哪些客户端配好了，各自用什么模型，能请到哪几家，哪一家要我自己登录，哪个客户端要重开，以及怎么撤回。

不要换我的主模型，不要替我登录，不要读取或显示密钥，不要开付费接口，不要改权限设置。做不到的步骤直接说做不到，不要绕过去。
```

[apex.mjs](apex.mjs)

## 支持哪些客户端

- **每条消息自动触发**：Claude Code、Codex、Antigravity、oh-my-pi、Gemini CLI
- **靠规则触发，偶尔会漏**：Cursor、Grok Build
- **靠本机工具**：Claude 桌面聊天，需要 Windows 版
- **不支持**：ChatGPT 桌面聊天，它没有开放接口

Gemini CLI 的个人 Google 账号登录已被 Google 停用，请改用 Antigravity，或使用它仍支持的登录方式。

## 开关和撤回

- 某一句不想让别家看：在消息里写“单独回答”或“只在本机”。
- 全部关掉：管理器首页选“关闭”。一键版运行 `node ~/.apex/apex.mjs off`，打开用 `on`。
- 撤回：管理器“接入”页，或 `node ~/.apex/apex.mjs undo`。装之前的配置文件会原样放回去。

## 要知道的事

- 它约束的是做事的步骤。文件权限和命令审批仍由你的客户端控制。
- 本机检查能拦下常见写法的密钥和密码，不保证认出所有写法。真正的秘密不要写进对话。
- 别家的回答会经过各家自己的服务，订阅的超额规则由各家决定。
- OpenAI 会拒绝 Codex 使用某些平台密钥。路由组里的 GPT 因此改走 ChatGPT 订阅，订阅里没有的型号只对 Codex 停用。
- 在 Magpie 里给客户端选路由组是可选的，不选也会每句触发。ChatGPT、Codex 和 Grok Build CLI 选了以后账号还在，Claude Code 选好后点管理器里的“接回账号”。Claude 桌面版和 Antigravity 不要选，网关会顶掉它们的账号。已经选了，在 Magpie 里断开，再重开客户端，账号就回来。

[版本说明和校验值](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases) · [使用反馈](https://github.com/j0912hq7-Labs/Apex-Dispatch/issues) · [作品集](https://j0912hq7-labs.github.io/j0912hq7-Labs/) · [来源与许可](NOTICE.md)
