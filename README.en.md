[简体中文](README.md) · **[English](README.en.md)** · [한국어](README.ko.md)

# Apex Dispatch

**Your model answers. Others check.**

**The strictest rules for your agent.** Whichever model you picked in your client gives the answer. Apex Dispatch grades every message first, then asks one to four models from other vendors to take a look. Once installed it starts by itself.

**[↓ Download for Windows 3.0.2](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases/download/v3.0.2/Apex-Dispatch-3.0.2-Windows-x64.zip)** · [Website](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html) · [One prompt](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html#paste)

[![Your model answers. Others check.](docs/cover.png)](https://j0912hq7-labs.github.io/Apex-Dispatch/en.html)

## What it does for you

- **Your model decides.** It never swaps your model or touches your global default.
- **Say what done means.** The agent runs what a command can prove and marks the rest "not verified".
- **Ask by difficulty.** One vendor counts once. Other answers are advice, never votes.
- **Secrets stay home.** What leaves is one question rewritten by your agent, checked once more on your computer. Anything that looks like a key or password stops it. Paths, email addresses and Chinese phone numbers are masked.
- **Name who took part.** If nobody came back, it says so.

## Saves compute

| Grade | Examples | Vendors asked | Median time |
| --- | --- | ---: | ---: |
| S | go on, thanks, look up a fact | 1 | 5.1 s |
| M | translate, fix, install | 2 | 14.6 s |
| L | debug, design, tune | 3 | 46.3 s |
| XL | releases, security, data moves | 4 | not enough samples yet |

Measured on the author's computer on 30 December 2026, through Magpie. 60 of 64 rounds got an answer from another vendor. Your speed depends on which vendors you are signed in to.

Others get one short question. They never read your chat or files. A vendor that is out of quota, signed out or slow rests for a while. It uses subscriptions you are already signed in to, no metered APIs, and never buys credits.

## Full power with Magpie

[Magpie](https://github.com/yetone/magpie) handles sign-ins and the local gateway. Apex Dispatch decides how hard a message is, whom to ask and how to check. Sign in to Magpie once and GPT, Grok and other subscriptions can be asked directly, without a command line for each. It is included in the Windows download. Without Magpie, Apex Dispatch uses the command lines you are signed in to, which is slower.

## Install the Windows edition

1. Download the ZIP, **extract all of it** to a local folder you will keep, and open `极限调度.exe`.
2. Choose 一键配好 (set everything up), read which files will change, then confirm. The old files are backed up first.
3. Reopen your client and send a new message. The first time, it asks whether it may run the command that asks the others. Choose "always allow". In Codex, also type `/hooks` once.

Needs Windows x64, .NET Framework and the WebView2 Runtime. The interface is in Simplified Chinese.

![The manager shown with demo data.](docs/manager.webp)

*The manager shown with demo data.*

## No installer, one prompt

Send this to the agent you already use. It downloads the file, reads the source, shows you what would change and waits for your yes. It needs Node.js 18 or newer and has only been tested on Windows so far.

```text
Please set up the one-file edition of Apex Dispatch on this computer. Afterwards the model I picked in my client still answers every message, and models from other vendors take a look first, depending on how hard the message is.

1. Run node -v. It needs Node.js 18 or newer. If it is missing, stop and tell me. Do not install it yourself.
2. Create a temporary folder and download https://raw.githubusercontent.com/j0912hq7-Labs/Apex-Dispatch/main/apex.mjs into it. Use only this address. Read the source and confirm it does only these things: edit the rule and hook files of my own clients, back them up first, run command lines I am signed in to, and talk to Magpie on this computer. If you find anything else, stop and tell me.
3. Run node apex.mjs setup --preview and tell me in plain words which files would change.
4. Wait for my yes. Then run node apex.mjs setup, node apex.mjs test and node apex.mjs status.
5. Tell me which clients are ready and which model each one uses, which vendors can be asked, which one I need to sign in to myself, which clients to restart, and how to undo it.

Do not change my main model, sign in for me, read or show keys, turn on paid APIs or change permission settings. If a step cannot be done, say so. Do not work around it.
```

[apex.mjs](apex.mjs)

## Supported clients

- **Starts on every message**: Claude Code, Codex, Antigravity, oh-my-pi, Gemini CLI
- **Follows rules, may miss a few**: Cursor, Grok Build
- **Through a local tool**: Claude desktop chat, with the Windows edition
- **Not supported**: ChatGPT desktop chat, which has no interface for this

Google has switched off personal Google account sign-in for Gemini CLI. Use Antigravity, or a sign-in method Gemini CLI still accepts.

## Switch off and undo

- Keep one message private: write "answer alone" or "local only" in it.
- Switch everything off: choose 关闭 on the manager's first page, or run `node ~/.apex/apex.mjs off` for the one-file edition. `on` brings it back.
- Undo: use the 接入 page of the manager, or `node ~/.apex/apex.mjs undo`. Your old settings files come back exactly as they were.

## Good to know

- It governs the steps of the work. File permissions and command approval stay with your client.
- The local check catches common ways of writing keys and passwords, not every one. Keep real secrets out of the chat.
- Other answers come from each vendor's own service. Each vendor sets its rules for going over a plan.
- OpenAI refuses some platform API keys when Codex uses them. GPT in a routing group therefore goes through your ChatGPT sign-in, and a model missing there is paused for Codex only.
- Giving a client a routing group in Magpie is optional. Every message is checked without it. ChatGPT, Codex and Grok Build CLI keep your account. In Claude Code, choose 接回账号 (bring my account back) in the manager afterwards. Do not give one to Claude desktop or Antigravity, because the gateway takes the place of your account there. Disconnect them in Magpie and reopen them to get it back.

[Release notes and checksum](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases) · [Feedback](https://github.com/j0912hq7-Labs/Apex-Dispatch/issues) · [Portfolio](https://j0912hq7-labs.github.io/j0912hq7-Labs/en.html) · [Sources and licences](NOTICE.md)
