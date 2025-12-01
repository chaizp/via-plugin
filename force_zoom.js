// ==UserScript==
// @name         手机浏览器强制缩放
// @namespace    https://github.com/chaizp
// @match        *://*/*
// @version      1.2
// @description  在手机浏览器中允许强制网页缩放，并尽量保持页面正常显示
// @author       Caspar.C
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // 只在移动端/Via 上生效；如果你希望 PC 也生效，可以删掉整个 if 判断
    if (!/Android|iPhone|iPad|iPod|Mobile|VIA/i.test(navigator.userAgent)) {
        return;
    }

    function fixViewport() {
        try {
            const doc = document;
            const head = doc.head || doc.getElementsByTagName('head')[0];
            if (!head) return;

            let meta = head.querySelector('meta[name="viewport"]');

            // 如果页面本来没有 viewport，就新建一个，尽量使用比较正常的参数
            if (!meta) {
                meta = doc.createElement('meta');
                meta.setAttribute('name', 'viewport');
                meta.setAttribute(
                    'content',
                    'width=device-width, initial-scale=1, user-scalable=yes, minimum-scale=0.1, maximum-scale=5'
                );
                head.appendChild(meta);
                return;
            }

            // 页面已有 viewport：只修改禁止缩放相关的部分，尽量保持原样
            let content = meta.getAttribute('content') || '';
            const parts = content
                .split(',')
                .map(p => p.trim())
                .filter(Boolean);

            const kept = [];

            for (const p of parts) {
                // 去掉这些会限制缩放的参数
                if (/^user-scalable\s*=/i.test(p)) continue;
                if (/^maximum-scale\s*=/i.test(p)) continue;
                if (/^minimum-scale\s*=/i.test(p)) continue;

                kept.push(p);
            }

            // 确保有 width
            if (!kept.some(p => /^width\s*=/i.test(p))) {
                kept.push('width=device-width');
            }

            // 确保有 initial-scale，避免有些站布局乱掉
            if (!kept.some(p => /^initial-scale\s*=/i.test(p))) {
                kept.push('initial-scale=1');
            }

            // 最后加上我们想要的缩放参数
            kept.push('user-scalable=yes', 'minimum-scale=0.1', 'maximum-scale=5');

            meta.setAttribute('content', kept.join(', '));
        } catch (e) {
            // 忽略错误，避免影响页面
        }
    }

    // 尽早执行一次
    fixViewport();

    // 在前几秒内反复执行，防止网站晚一点改 viewport
    let count = 0;
    const maxCount = 20;     // 执行 20 次
    const interval = 250;    // 间隔 250ms，大约 5 秒

    const timer = setInterval(() => {
        fixViewport();
        count++;
        if (count >= maxCount) {
            clearInterval(timer);
        }
    }, interval);

    // 页面完全加载后再补一次
    window.addEventListener('load', () => {
        fixViewport();
    });
})();
