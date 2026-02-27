//辅助函数，sleep
const sleep = (ms) => new Promise(r => setTimeout(r, ms + Math.random() * 50));

// 总入口
//元素，事件类型，参数配置
async function nativeTrigger(el, type, options = {}) {
    switch (type) {
        case 'click':
            return nativeClick({ el, options });
        case 'input':
            return nativeInput({ el, options });
        case 'keyboard':
            return nativeKeyboard({ el, options });
        default:
            console.warn('Unknown event type');
    }
}
// 内部具体实现
// 自动点击，
async function nativeClick(opt) {
    const {el, options} = opt;
    options.count = options.count ?? 1;// 当 undefined 或 null 时才用 1
    options.button = options.button ?? 0;// button参数，0=左键（默认），2=右键，1=中键
    //获取坐标
    let rect = null;
    let x = 0;
    let y = 0;
    // 【修改1：统一获取「实际要点击的目标元素」】
    //但这里本质上还是定位到这个元素，这应该交给外层需求来进行判断或寻找？
    let targetEl = el;
    if (el === document) { //如果无法确定元素，则传入坐标
        x = options.x ?? 0;
        y = options.y ?? 0;
        // 关键：根据坐标找到页面上实际的元素（这是点击生效的核心）
        targetEl = document.elementFromPoint(x, y);
        // 兜底：如果坐标无元素，用body（比document更易触发交互）
        if (!targetEl) targetEl = document.body;
    } else {
        rect = el.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
    }
    //点击次数
    for (let i = 0; i < options.count; i++) {
        // 【修改2：完善事件参数，模拟真实鼠标点击】
        const eventOpts = {
            bubbles: true,
            cancelable: true, // 必须加：允许事件被取消（模拟原生点击）
            clientX: x,
            clientY: y,
            button: options.button,//左键中键右键
            buttons: 1 << options.button, // 补充buttons参数（更贴合原生事件） //如左键右键同时按下
            pointerType: 'mouse' // PointerEvent需指定类型为鼠标
        };
        // 触发完整的指针事件流（改为触发到实际元素targetEl）
        targetEl.dispatchEvent(new PointerEvent('pointerdown', eventOpts));
        await sleep(10);
        targetEl.dispatchEvent(new PointerEvent('pointerup', eventOpts));
        await sleep(10);
        // targetEl.dispatchEvent(new MouseEvent('click', eventOpts));
        if (options.button === 2) {
            targetEl.dispatchEvent(new MouseEvent('contextmenu', eventOpts));
        } else {
            targetEl.dispatchEvent(new MouseEvent('click', eventOpts));//左键中键均为click事件
        }
        await sleep(options.sleeptime_single ?? 20);
        console.log("点击完成", i, x, y, "实际触发元素：", targetEl);
    }
}
async function nativeInput(opt) { /* ... */ }
async function nativeKeyboard(opt) { /* ... */ }

await nativeTrigger(document,'click',{x:405,y:875,button:2})

const eventOpts = {
    bubbles: true,
    cancelable: true, // 必须加：允许事件被取消（模拟原生点击）
    clientX: 405,
    clientY: 875,
    button: 2,//左键中键右键
    buttons: 1 << 2, // 补充buttons参数（更贴合原生事件） //如左键右键同时按下
    pointerType: 'mouse' // PointerEvent需指定类型为鼠标
};
// 触发完整的指针事件流（改为触发到实际元素targetEl）
document.body.dispatchEvent(new MouseEvent('contextmenu', eventOpts));