import { state } from './state.js';
import { handleKeyTrigger, handleFileUpload } from './events.js';
import { syncOverlayStyle } from './core.js';

// 创建所需DOM元素（模拟输入框、上传按钮、文件选择器）
export const createElements = () => {
    // 1. 阅读模式模拟输入框
    state.overlay = document.createElement('textarea');
    state.overlay.style.display = 'none';
    document.body.appendChild(state.overlay);

    // 2. 隐藏的文件选择器
    state.fileInput = document.createElement('input');
    state.fileInput.type = 'file';
    state.fileInput.accept = '.txt';
    state.fileInput.style.display = 'none';
    document.body.appendChild(state.fileInput);

    // 3. 上传按钮
    state.uploadBtn = document.createElement('button');
    state.uploadBtn.innerText = '📖';
    state.uploadBtn.style.position = 'fixed';
    state.uploadBtn.style.bottom = '20px';
    state.uploadBtn.style.right = '20px';
    state.uploadBtn.style.zIndex = '999999';
    state.uploadBtn.style.padding = '10px 20px';
    state.uploadBtn.style.color = 'white';
    state.uploadBtn.style.border = 'none';
    state.uploadBtn.style.borderRadius = '5px';
    state.uploadBtn.style.cursor = 'pointer';
    state.uploadBtn.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
    document.body.appendChild(state.uploadBtn);
};

// 绑定所有事件
export const bindEvents = () => {
    document.addEventListener('keydown', handleKeyTrigger, true);
    state.uploadBtn.addEventListener('click', () => state.fileInput.click());
    state.fileInput.addEventListener('change', handleFileUpload);

    window.addEventListener('resize', () => {
        if (state.isActive) syncOverlayStyle();
    });
};

// 等待目标输入框加载完成
export const waitForTextarea = (callback) => {
    const selector = 'textarea[data-testid="chat_input_input"]';
    const checkInterval = setInterval(() => {
        const el = document.querySelector(selector);
        if (el) {
            clearInterval(checkInterval);
            state.originalTextarea = el;
            callback();
        }
    }, 500);
};