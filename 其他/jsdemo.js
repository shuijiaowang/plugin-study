// 1. 核心配置（可自定义）
const CONFIG = {
    lockHeight: '100px',       // 固定高度
    triggerKey: ' ',           // 触发键（空格）
    triggerTimes: 3,           // 触发次数（三次）
    defaultNovelContent: `从前有座山，山里有座庙，庙里有个老和尚在讲故事。
讲的什么呢？讲的是从前有座山，山里有座庙……` // 小说模式初始内容
};

// 2. 样式注入（锁死高度）
const style = document.createElement('style');
style.textContent = `
    textarea[data-testid="chat_input_input"] {
        height: ${CONFIG.lockHeight} !important;
        min-height: ${CONFIG.lockHeight} !important;
        max-height: ${CONFIG.lockHeight} !important;
        overflow-y: auto !important;
        resize: none !important;
    }
`;
document.head.appendChild(style);

// 3. 双向编辑模式核心逻辑
const textarea = document.querySelector('textarea[data-testid="chat_input_input"]');
if (!textarea) {
    console.error('未找到目标输入框');
} else {
    let isNovelMode = false;    // 是否处于小说模式
    let normalContent = '';     // 保存正常模式的内容
    let novelContent = CONFIG.defaultNovelContent; // 保存小说模式的内容
    let spaceCount = 0;         // 连续空格计数器

    // 实时保存当前模式的内容（核心：双向编辑）
    textarea.addEventListener('input', () => {
        if (isNovelMode) {
            novelContent = textarea.value; // 小说模式下，实时保存小说内容
        } else {
            normalContent = textarea.value; // 正常模式下，实时保存正常内容
        }
    });

    // 监听按键事件触发模式切换
    textarea.addEventListener('keydown', (e) => {
        // 只处理空格键
        if (e.key !== CONFIG.triggerKey) {
            spaceCount = 0; // 非空格重置计数器
            return;
        }

        spaceCount++;
        // 达到触发次数
        if (spaceCount === CONFIG.triggerTimes) {
            spaceCount = 0; // 重置计数器
            if (!isNovelMode) {
                // 切换到小说模式：先保存当前正常内容，再显示小说内容
                normalContent = textarea.value;
                textarea.value = novelContent;
                isNovelMode = true;
                console.log('✅ 已切换到小说模式（可编辑，内容实时保存）');
            } else {
                // 切回正常模式：先保存当前小说内容，再恢复正常内容
                novelContent = textarea.value;
                textarea.value = normalContent;
                isNovelMode = false;
                console.log('✅ 已切回正常输入模式（可编辑，内容实时保存）');
            }
            // 阻止空格默认行为（避免多出空格）
            e.preventDefault();
            // 确保光标定位到内容末尾
            textarea.focus();
            textarea.selectionStart = textarea.selectionEnd = textarea.value.length;
        }
    });

    console.log('✅ 双向编辑模式已生效：连续按3次空格切换模式，编辑内容实时保存');
}