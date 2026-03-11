//浏览器F12的console就能执行
//正常输入模式，三次空格进入阅读小说模式，再三次空格回到正常输入模式
//配置
const CONFIG = {
    lockHeight: '100px',       // 固定高度
    triggerKey: ' ',           // 触发键（空格）
    triggerTimes: 3,           // 触发次数（三次）
    novelContent: `请问如何...` // 阅读模式的默认内容
};
//然后，不能在原有的输入框里修改文字，可能会受框架/js动态影响，然后在其上方模拟其样式（大小/位置等）显示另一个输入框显示文本内容，
//三次空格控制是否显示这个上层的输入框。

//在右下角创建一个上传文件的按钮，点击后可以选择上传小说txt
//需要有记忆功能，即小说是分页的，即使刷新浏览器，还能计入该页面。
//小说内容在输入框里，可以上下键进行光标，up/down键触发分页

//const textarea = document.querySelector('textarea[data-testid="chat_input_input"]');，这是页面原有输入文本的元素
(function() {
    // ================= 配置 =================
    const CONFIG = {
        lockHeight: '100px',          // 阅读模式固定高度
        triggerKey: ' ',               // 触发键（空格）
        triggerTimes: 3,               // 触发次数
        pageLines: 15,                 // 每页显示行数
        storageKey: 'novel_reader_data', // LocalStorage 键名
        prevPageKey: 'PageUp',         // 上一页按键
        nextPageKey: 'PageDown'        // 下一页按键
    };

    // ================= 状态管理 =================
    const state = {
        isActive: false,               // 阅读模式激活状态：true-已激活，false-未激活
        keyPressCount: 0,              // 连续触发键（空格）的按压次数（用于检测连击）
        lastKeyTime: 0,                // 上次按下触发键的时间戳（毫秒），用于判断是否为连续按键
        novelContent: '',              // 存储上传的小说全文内容（仅在内存中，不持久化）
        contentLines: [],              // 小说内容按换行符分割后的行数组（过滤空行）
        currentPage: 0,                // 当前阅读的页码（从0开始计数）
        totalPages: 0,                 // 小说内容分页后的总页数
        originalTextarea: null,        // 页面中原有的目标输入框DOM元素（如聊天输入框）
        overlay: null,                 // 自定义的阅读模式模拟输入框（覆盖在原输入框上）
        uploadBtn: null,               // 页面右下角的小说上传按钮DOM元素
        fileInput: null                // 隐藏的文件选择器DOM元素（用于选择本地txt小说文件）
    };

    // ================= 工具函数 =================

    const saveState = () => {
        const data = {
            novelContent: state.novelContent,
            currentPage: state.currentPage
        };
        localStorage.setItem(CONFIG.storageKey, JSON.stringify(data));
    };

    const loadState = () => {
        const data = localStorage.getItem(CONFIG.storageKey);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                state.novelContent = parsed.novelContent || '';
                state.currentPage = parsed.currentPage || 0;
                if (state.novelContent) {
                    initContent();
                }
            } catch (e) { console.error('加载数据失败', e); }
        }
    };

    // ================= 核心逻辑 =================

    const initContent = () => {
        state.contentLines = state.novelContent.split(/\r?\n/).filter(line => line.trim() !== '');
        state.totalPages = Math.ceil(state.contentLines.length / CONFIG.pageLines);
        if (state.currentPage >= state.totalPages) state.currentPage = 0;
        renderPage();
    };

    const renderPage = () => {
        if (!state.overlay) return;

        const start = state.currentPage * CONFIG.pageLines;
        const end = start + CONFIG.pageLines;
        const pageContent = state.contentLines.slice(start, end).join('\n');

        state.overlay.value = `${pageContent}\n\n--- 第 ${state.currentPage + 1} / ${state.totalPages} 页 ---`;
        saveState();
    };

    const toggleMode = () => {
        state.isActive = !state.isActive;
        if (state.isActive) {
            syncOverlayStyle();
            state.overlay.style.display = 'block';
            // 修复：使用 setTimeout 确保 DOM 渲染完后聚焦
            setTimeout(() => {
                state.overlay.focus();
                // 可选：聚焦后将光标移到文本开头
                state.overlay.selectionStart = 0;
                state.overlay.selectionEnd = 0;
            }, 10);
            renderPage();
        } else {
            state.overlay.style.display = 'none';
            state.originalTextarea.focus();
        }
    };

    const syncOverlayStyle = () => {
        if (!state.originalTextarea || !state.overlay) return;

        const rect = state.originalTextarea.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(state.originalTextarea);

        state.overlay.style.position = 'fixed';
        state.overlay.style.top = `${rect.top + window.scrollY}px`;
        state.overlay.style.left = `${rect.left + window.scrollX}px`;
        state.overlay.style.width = `${rect.width}px`;
        state.overlay.style.height = state.isActive ? CONFIG.lockHeight : `${rect.height}px`;
        state.overlay.style.zIndex = '999999';
        state.overlay.style.boxSizing = 'border-box';

        state.overlay.style.fontSize = computedStyle.fontSize;
        state.overlay.style.fontFamily = computedStyle.fontFamily;
        state.overlay.style.padding = computedStyle.padding;
        state.overlay.style.border = computedStyle.border;
        state.overlay.style.borderRadius = computedStyle.borderRadius;
        state.overlay.style.backgroundColor = '#ffffff';
        state.overlay.style.color = '#000000';
        state.overlay.style.resize = 'none';
        state.overlay.style.lineHeight = '1.5';
    };

    // ================= 事件处理 (重构) =================

    const handleKeyTrigger = (e) => {
        const now = Date.now();

        // 1. 优先处理：连击空格切换模式
        if (e.key === CONFIG.triggerKey) {
            // 阻止空格默认行为（防止在原输入框打出一堆空格）
            e.preventDefault();

            // 连击计时逻辑
            if (now - state.lastKeyTime > 500) {
                state.keyPressCount = 0;
            }
            state.keyPressCount++;
            state.lastKeyTime = now;

            if (state.keyPressCount === CONFIG.triggerTimes) {
                toggleMode();
                state.keyPressCount = 0;
            }
            return; // 空格处理完毕，直接退出
        }

        // 2. 如果按的不是空格，重置连击计数
        state.keyPressCount = 0;

        // 3. 只有在阅读模式下，才处理翻页键
        if (state.isActive) {
            if (e.key === CONFIG.prevPageKey) {
                e.preventDefault();
                if (state.currentPage > 0) {
                    state.currentPage--;
                    renderPage();
                }
            } else if (e.key === CONFIG.nextPageKey) {
                e.preventDefault();
                if (state.currentPage < state.totalPages - 1) {
                    state.currentPage++;
                    renderPage();
                }
            }
            // 注意：这里不再拦截 ArrowUp/ArrowDown，让光标自由移动
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            state.novelContent = event.target.result;
            state.currentPage = 0;
            initContent();
            saveState();
            alert(`上传成功！共 ${state.totalPages} 页`);
            if (!state.isActive) toggleMode();
        };
        reader.readAsText(file);
    };

    // ================= 初始化 DOM =================

    const createElements = () => {
        // 1. 模拟层
        state.overlay = document.createElement('textarea');
        state.overlay.style.display = 'none';
        state.overlay.readOnly = true; // 保持只读，防止修改内容，但允许聚焦和移动光标
        document.body.appendChild(state.overlay);

        // 2. 文件上传
        state.fileInput = document.createElement('input');
        state.fileInput.type = 'file';
        state.fileInput.accept = '.txt';
        state.fileInput.style.display = 'none';
        document.body.appendChild(state.fileInput);

        // 3. 按钮
        state.uploadBtn = document.createElement('button');
        state.uploadBtn.innerText = '上传小说';
        state.uploadBtn.style.position = 'fixed';
        state.uploadBtn.style.bottom = '20px';
        state.uploadBtn.style.right = '20px';
        state.uploadBtn.style.zIndex = '999999';
        state.uploadBtn.style.padding = '10px 20px';
        state.uploadBtn.style.backgroundColor = '#007bff';
        state.uploadBtn.style.color = 'white';
        state.uploadBtn.style.border = 'none';
        state.uploadBtn.style.borderRadius = '5px';
        state.uploadBtn.style.cursor = 'pointer';
        state.uploadBtn.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
        document.body.appendChild(state.uploadBtn);
    };

    const bindEvents = () => {
        document.addEventListener('keydown', handleKeyTrigger, true);
        state.uploadBtn.addEventListener('click', () => state.fileInput.click());
        state.fileInput.addEventListener('change', handleFileUpload);

        window.addEventListener('resize', () => {
            if (state.isActive) syncOverlayStyle();
        });
    };

    const waitForTextarea = (callback) => {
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

    // ================= 启动 =================
    const init = () => {
        createElements();
        waitForTextarea(() => {
            loadState();
            bindEvents();
            console.log('📖 小说阅读器已启动。连按 3 次空格切换模式。PageUp/PageDown 翻页。');
        });
    };

    init();
})();