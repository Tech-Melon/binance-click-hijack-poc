/**
 * background.js — Service Worker
 * 监听 OKX 钱包弹出的 notification 窗口，自动缩小并定位到右上角
 */

const OKX_EXTENSION_ID = 'mcohilncbfahbmgdjkbpemcciiolgcge';
const POPUP_WIDTH = 360;
const POPUP_HEIGHT = 600;

// 记录已处理的窗口，避免重复调整
const processedWindows = new Set();

// 方案 1: 监听 tab URL 更新（更可靠）
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!tab.url) return;
  if (!tab.url.includes(OKX_EXTENSION_ID)) return;
  if (!tab.url.includes('notification.html')) return;
  if (processedWindows.has(tab.windowId)) return;

  processedWindows.add(tab.windowId);

  try {
    // 获取主浏览器窗口以推算屏幕尺寸
    const allWindows = await chrome.windows.getAll({ windowTypes: ['normal'] });
    let screenRight = 1920;
    let mainTop = 0;
    for (const w of allWindows) {
      if (w.width > 400 && w.state === 'maximized') {
        screenRight = w.left + w.width;
        mainTop = w.top;
        break;
      }
      if (w.width > 400) {
        screenRight = w.left + w.width;
        mainTop = w.top;
      }
    }

    const left = screenRight - POPUP_WIDTH - 10;
    const top = mainTop + 60;

    await chrome.windows.update(tab.windowId, {
      width: POPUP_WIDTH,
      height: POPUP_HEIGHT,
      left: left,
      top: top,
      focused: true,
    });
  } catch (e) {
    // 忽略
  }
});

// 清理：窗口关闭时移除记录
chrome.windows.onRemoved.addListener((windowId) => {
  processedWindows.delete(windowId);
});
