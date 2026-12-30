[简体中文](README.md) · **[English](README.en.md)** · [한국어](README.ko.md)

# Apex Dispatch

**More focus. Fewer calls.**

Before sending a request, check whether a local command can handle the task. When you need a model, Magpie can select a model and reasoning effort for each turn. Keep working in your usual client.

**[↓ Download for Windows x64 · v2.1.0](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases/download/v2.1.0/Apex-Dispatch-2.1.0-Windows-x64.zip)**

[![Apex Dispatch for Windows. Open the product site.](docs/cover.png)](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html)

[Try the demo](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#demo) · [Where the compute goes](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#compute) · [Guardrails](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#guardrails) · [Full Magpie setup](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#magpie) · [Quick start](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#start)

## How many model calls does it take to condense a repetitive log?

**Zero.** Run `.\jx.cmd local logs --stdin` locally. It collapses consecutive duplicates into one line and a count. For a regular heartbeat, it keeps the first and last entries and describes the pattern. A skipped sequence number, an extra retry message or an error breaks the run.

| Synthetic input | What stays in the output | Estimated tokens |
| --- | --- | ---: |
| 42 identical device connection messages followed by `ERROR disk full 408` | The original line, the count of 42 and the full error | 578 → 30 |
| 500 heartbeats numbered 0–499, with seconds wrapping at 60 | Both endpoints, the count of 500 and the increment rule | 5,386 → 51 |

The built-in estimator measured input size for these two synthetic examples. The exact text and line endings matter. They don't predict billing savings. The tool marks omissions when it hits a size limit, so keep the original for verification.

To try a local command without signing in, open PowerShell in the extracted folder.

```powershell
@('src/api', 'src/api', 'src/ui') | .\jx.cmd local dedup --stdin
```

The output keeps `src/api` followed by `src/ui`. Other local commands count text, validate JSON and format it without losing digits in large integers.

## Give each turn a first choice

The local advisor suggests one of four task levels (S, M, L or XL). Ask it to classify *Translate “运行测试并删除数据” into English* and it treats the quoted instruction to run tests and delete data as text. Classification makes no model calls, runs none of those actions and leaves your client's model selection alone.

For actual routing, use a Magpie group. Here's an example of the six slots that the sign-in setup can fill when suitable models are available.

| Request | First choice | Reasoning effort |
| --- | --- | --- |
| Arrange a time for the next meeting | General | Low |
| Translate a paragraph | Lightweight | Low |
| Implement a function | Coding | Medium |
| Find the root cause of a production incident before release | Deep analysis | High |
| Include an image | Vision | Medium |
| Send at least 96,000 text tokens with no image | Long context | High |
| Compact the conversation | Long context | Low |

A translation at 95,999 tokens takes the lightweight route. At 96,000 tokens the long-context rule takes priority. An image takes precedence over both. Compaction has its own low-effort rule. Check each model's image support, context limit and available reasoning settings.

The rules select one preferred model per turn without a separate classifier model. Tool round trips stay with that model where possible. An upstream failure may trigger a fallback. When Apex sets a client's primary route, it pauses extra collaboration for that client to avoid duplicate requests.

## Set up the full Magpie app in three steps

The Windows x64 ZIP includes [Magpie 0.1.8055](https://github.com/yetone/magpie) and Node.js. Windows needs .NET Framework and the WebView2 Runtime. **Extract the entire archive to a local folder you plan to keep.** Don't run the app from inside the ZIP or move the executable on its own. Back up important settings first.

The manager interface is in Simplified Chinese. The steps below include the labels shown in the app.

1. **Sign in.** Open `极限调度.exe`. Under **网关** (Gateway), choose **打开 Magpie** (Open Magpie). Sign in to your accounts in Magpie and enable the models you want. Existing sign-ins work too. Never share passwords or keys. You can skip **直连** (Direct connection) and `jx serve`.
2. **Review the changes.** Go to **客户端** (Clients) → **按登录搭配** (Match signed-in accounts). Select the installed clients you use. Choose **查看推荐** (Preview recommendations) and review the account pools, models and files. Setup preserves existing primary routes. If you see a conflict, expand the client and check its settings before trying again.
3. **Apply and start a new session.** Scroll down to **应用这套搭配** (Apply this setup). Keep Magpie running, restart your client and open a new session. In Codex, you may need to approve hooks in `/hooks` the first time. You can close the manager window. Keep the extracted folder in place.

![Apex Dispatch manager with simulated accounts](docs/preview.png)

*The screenshot uses simulated accounts. Available models and quotas depend on your own Magpie sign-ins and subscriptions.*

### Which clients can use a primary route?

- **Claude Code, Codex, Gemini CLI, Antigravity CLI (`agy`), Grok Build CLI and oh-my-pi (`omp`)** can use a single model or a group. To create a group manually, preview it in **路由** (Routes), click **写入 Magpie** (Write to Magpie), then select it under **客户端**. A saved draft has no effect on traffic.
- **Cursor** gets local rules and hooks only. Choose models inside Cursor. ChatGPT desktop chats stay unchanged. Signing in to a GPT account doesn't install Codex.
- **Writing configuration** requires the bundled Magpie version at `127.0.0.1:3425`. With a different version or port, you can try browsing the catalog and previewing changes. Apply them in that Magpie instance.

### Why did I get only local rules?

First check whether Magpie can read your subscription quota. The sign-in setup checks the subscription status and model catalog. Only verified Claude, Codex and Gemini subscription pools qualify. It skips disabled pools, sign-in errors and pools with an unknown source or remaining quota. It doesn't import or enable additional APIs.

**The 15% reserve** is checked when recommendations are generated. The lowest remaining percentage in a shared pool, rounded down, must be at least 16%. If three Claude accounts have 84%, 53% and 15.9% left, the entire pool is skipped. By default, signing in to three accounts still sends the prompt to just one preferred model at a time. A personal Gemini sign-in stays in place even if its CLI quota can't be verified. It won't be recommended in that case. Magpie manages availability and retries afterward, so the threshold cannot guarantee an ongoing reserve.

## Who receives a request?

**The gateway runs locally. The model may be online.** Your client's full context, file contents and tool results can reach an upstream provider. Only submit material you're authorized to share. Selecting a model doesn't pin a specific account. Enabled APIs and subscription overages may incur charges. Check routes and retries in Magpie and billing with your provider. **用量** (Usage) shows only Apex Dispatch's own records.

- **Everyday use.** Work in your usual client. Where supported, `/jx` or `$jx` opens usage guidance. `/MM` is a separate, optional review workflow. Routing works without it. The ZIP includes no personal review setup, accounts or keys.
- **Optional automatic collaboration.** Only one self-contained, sanitized question is allowed, up to 3,600 characters and 24 lines. Exclude original prompts, transcripts, file excerpts, paths, personal identifiers and secrets. Keep the task in the current client if you can't remove sensitive details.
- **Explicitly sending material with jx.** First use `jx plan … --json` to check the recipient `pick.id`, fingerprint `digest`, permissions and budget. Get explicit approval for this request before running `jx ask` or `jx do` with the same parameters and `--approve <account-id> --digest <full-digest>`. Preview again if the material, recipient or permissions change.

## Undo the setup

Expand the client under **客户端** and select **断开 Magpie 主路由** (Disconnect Magpie primary route). Then open **接入** (Integrations) to preview and remove local rules and hooks. Restart the client and verify the result before deleting the folder. Closing the window or removing hooks alone leaves the primary route connected. Grok may retain `campaigns=false`, and `agy` may have changed your PowerShell profile. Compare both with your backup.

## Verify the download

The v2.1.0 ZIP is 114,343,094 bytes. Open PowerShell in the download folder and run the following commands to check its SHA-256 hash. `True` means the hash matches. If you see `False`, download the ZIP again and verify it before running anything.

```powershell
$expected = '357005b16f67cc23c271a40ae354eb0412d811f6cf415d00ec6b3686e6181b69'
(Get-FileHash -LiteralPath .\Apex-Dispatch-2.1.0-Windows-x64.zip -Algorithm SHA256).Hash -eq $expected
```

This repository hosts product releases, the website and the interactive demo. The ZIP contains the Chinese user guide (`使用说明.txt`), additional documentation (`说明`) and third-party notices (`licenses/`).
