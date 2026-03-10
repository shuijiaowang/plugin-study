//首先写一个上传文件的选择框,UI,可以选择txt文件，然后读取至缓存。
//写一个函数，输入（el元素）（输入框元素）
// 1.正常办公输入状态
// 2.按下三次空格，切换至摸鱼小说阅读状态
// 3.这里有个问题就是要记录读到哪个地方了，即使刷新页面重新加载脚本也能快速定位，//或者说一次加载显示的小说内容是有限的，翻页显示。
// 4.再次连续按下三次空格切换会正常办公输入状态

//网页控制台复制就能运行


//写过的一段demo
// 1. 核心配置（可自定义）
// 1. 核心配置（可自定义）
const CONFIG = {
    lockHeight: '100px',       // 固定高度
    triggerKey: ' ',           // 触发键（空格）
    triggerTimes: 3,           // 触发次数（三次）
    novelContent: `从前有座山，山里有座庙，庙里有个老和尚在讲故事。
讲的什么呢？讲的是从前有座山，山里有座庙……` // 阅读模式的默认内容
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

// 3. 模式切换核心逻辑
const textarea = document.querySelector('textarea[data-testid="chat_input_input"]');
if (!textarea) {
    console.error('未找到目标输入框');
} else {
    let isReadMode = false;    // 是否处于阅读模式
    let originContent = '';    // 保存原内容
    let spaceCount = 0;        // 连续空格计数器

    // 监听按键事件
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
            if (!isReadMode) {
                // 切换到阅读模式：保存原内容，替换为小说内容
                originContent = textarea.value;
                textarea.value = CONFIG.novelContent;
                isReadMode = true;
                console.log('已切换到阅读/小说模式');
            } else {
                // 切回正常模式：恢复原内容
                textarea.value = originContent;
                isReadMode = false;
                console.log('已切回正常输入模式');
            }
            // 阻止空格默认行为（避免多出空格）
            e.preventDefault();
        }
    });

    console.log('✅ 功能已生效：连续按3次空格切换模式');
}