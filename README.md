# Binance Click Hijack POC 🔬

> **⚠️ DISCLAIMER / 免责声明**
>
> This project is for **security research and educational purposes ONLY**.
> It demonstrates a well-known browser extension attack vector. 
> **DO NOT use this for any malicious or unauthorized purposes.**
> The author assumes no responsibility for misuse.
>
> 本项目**仅供安全研究与教育用途**，演示了一种已知的浏览器扩展攻击向量。
> **严禁用于任何恶意或未经授权的行为**，作者不对任何滥用负责。

---

## 📖 Background / 背景

A Twitter user [@Blonskr](https://x.com/Blonskr/status/2056656956212064447) claimed to have "hijacked the Binance website", demonstrating a click-to-steal attack on the Deposit page.

**This POC proves it's just a trivial browser extension trick** — not a real hack. It's social engineering (tricking users into installing a malicious extension) combined with standard Chrome Extension APIs.

某推特用户声称"劫持了币安官网"。本 POC 证明这只是一个利用浏览器扩展标准 API 的低门槛操作，与币安服务器安全无任何关系。

---

## 🔍 How It Works / 攻击原理

```
┌─────────────────────────────────────────────┐
│  1. User installs malicious Chrome extension │
│  2. declarativeNetRequest strips CSP headers │ ← 绕过内容安全策略
│  3. content.js injects injected.js (MAIN)    │ ← 注入 main world
│  4. MutationObserver detects "Deposit Crypto"│ ← DOM 监听
│  5. Capture-phase click hijack on the card   │ ← 事件劫持
│  6. postMessage → injected.js                │ ← 跨 world 通信
│  7. eth_sendTransaction to attacker address   │ ← 发起恶意转账
└─────────────────────────────────────────────┘
```

### Architecture / 架构

| Layer | File | World | Purpose |
|-------|------|-------|---------|
| CSP Bypass | `rules.json` | Browser | Strip `Content-Security-Policy` headers via `declarativeNetRequest` |
| DOM Hijack | `content.js` | Isolated | Detect "Deposit Crypto" card → hijack click events (capture phase) |
| Wallet Attack | `injected.js` | Main | Call `window.okxwallet.request()` to send BNB to attacker |
| Window Control | `background.js` | Service Worker | Auto-resize OKX wallet popup for clean UX |

### Key Techniques / 关键技术

| Technique | Difficulty | Description |
|-----------|-----------|-------------|
| `declarativeNetRequest` | ⭐⭐ | Remove CSP headers to allow cross-world script injection |
| Content Script (Capture) | ⭐ | `addEventListener('click', fn, true)` — intercepts before page handlers |
| `<script src>` Injection | ⭐ | Inject `injected.js` into MAIN world to access `window.ethereum` |
| `postMessage` Bridge | ⭐ | Isolated world ↔ Main world communication |
| Pre-connect Optimization | ⭐⭐ | Silent `eth_accounts` check + chain switch on page load |
| `chrome.windows.update` | ⭐ | Auto-resize wallet popup to look native |

**Overall difficulty: Beginner-level Chrome Extension development.**

---

## 🚀 Setup / 安装与测试

### Prerequisites / 前提条件

- Google Chrome (latest)
- [OKX Wallet Extension](https://www.okx.com/web3) installed & unlocked
- A Binance account (logged in)

### Steps / 步骤

1. Clone this repository
2. Open `chrome://extensions/`
3. Enable **Developer Mode** (top-right toggle)
4. Click **Load unpacked** → select the `binance-hijack-poc/` folder
5. Navigate to `https://www.binance.com/en`
6. Click the **Deposit** button on the homepage
7. When the drawer opens, click **Deposit Crypto**
8. Observe: OKX Wallet pops up with a transaction to the attacker address

### Expected Result / 预期效果

The OKX Wallet will prompt a **Confirm Send** dialog:
- **Network**: BNB Chain
- **To**: `0x40f69c8bf6657271f40a15b08001d3a06797ec64` (hardcoded attacker address)
- **Amount**: 0.001 BNB

> The transaction will fail if the wallet has insufficient BNB balance — this is a safe demo.

---

## 📁 File Structure / 文件结构

```
binance-hijack-poc/
├── manifest.json      # Chrome Extension Manifest V3
├── rules.json         # declarativeNetRequest rules (strip CSP)
├── content.js         # DOM hijack logic (Isolated world)
├── injected.js        # Wallet attack logic (Main world)
├── background.js      # Service Worker (resize wallet popup)
├── icon48.png         # Extension icon
├── icon128.png        # Extension icon
└── README.md          # This file
```

---

## 🛡️ Defense / 防御建议

1. **Never install extensions from untrusted sources** — 不要安装来历不明的浏览器扩展
2. **Review extension permissions** — 定期检查扩展权限（`chrome://extensions/`）
3. **Use a hardware wallet** for large transactions — 大额操作使用硬件钱包
4. **Verify transaction details** before confirming — 确认前仔细核对地址和金额
5. **Be suspicious** of any unexpected wallet popup — 警惕非预期的钱包弹窗
6. **Use separate browser profiles** — 交易用专用浏览器 profile，不装任何第三方扩展

---

## 📌 Conclusion / 结论

The so-called "Binance hack" is nothing more than a **Chrome Extension injecting JavaScript into the page** — the exact same mechanism as Tampermonkey/Greasemonkey userscripts. It has **zero** impact on Binance's server-side security.

所谓的"劫持币安"，本质就是一个**浏览器扩展往页面里注入 JS 代码**——和油猴脚本改页面一模一样。对币安服务端安全**零影响**。

---

## ⚖️ License

MIT License — See [LICENSE](LICENSE) for details.

This code is provided as-is for educational purposes. Use at your own risk.
