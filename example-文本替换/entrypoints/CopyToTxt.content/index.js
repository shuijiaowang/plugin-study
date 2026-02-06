
//最终目的，选中一片文本后，右键选中菜单，内容覆盖？/插入新元素？成小说的内容，鼠标滚动可以切换内容，点击取消时隐藏
export default defineContentScript({
    matches: ['<all_urls>'],
    runAt: 'document_start',
    // 脚本注入后执行的核心逻辑
    main() {
        //注入一个事件监听？选中文本时存储记录选中的元素？

        let selectedInfo = {
            text: '', // 选中的文本 //可能会有用
            element: null, // 选中内容对应的最外层DOM元素
        };
        let currentElement //

        //好像插入一个div会更方便一些？
        //首先就是选中，然后获取其最外层的元素？
        //如何判定最外层？假设我只选中了一行字，一个元素，最外层就是它自己
        // 那我要是跨元素呢，如一个ul li li li li,我只选中了中间的两个元素，那我的返回就应该是这两个元素而不是ul，ui可能太大了
        //也不对，就选最外层的元素复制，只是没有内容，高度自定义就不怕最大

        //1，监听选择
        //2，获取最外层的元素
        //3，复制一份这个元素添加为它的兄弟元素，但是清除内容，创建一个空的div
        //4，给这个div赋值文字做测试
        document.addEventListener('mouseup', (e) => {
            const targetTextarea = document.getElementById('test-empty-div');
            if(targetTextarea){
                return;
            }
            // 获取选中对象
            const selection = window.getSelection();
            const selectedText = selection.toString().trim();

            // 只有选中非空文本时才执行后续操作
            if (!selectedText) {
                selectedInfo.element = null;
                return;
            }

            // ========== 2. 获取选中内容的外层元素 ==========
            // 处理跨元素选中：取选中范围的共同祖先元素（最贴近的外层元素）
            if (selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                // commonAncestorContainer 是选中内容的最内层共同祖先元素
                selectedInfo.element = range.commonAncestorContainer;
                // 兼容：如果是文本节点，取其所属的元素节点
                if (selectedInfo.element.nodeType === Node.TEXT_NODE) {
                    selectedInfo.element = selectedInfo.element.parentElement;
                }
            }

            // 外层元素获取失败则终止
            if (!selectedInfo.element) return;
            console.log("选中的元素",selectedInfo.element)

            // ========== 3. 复制外层元素作为兄弟元素，清空子内容并创建空div ==========
            // 克隆原外层元素（仅克隆结构，不克隆事件）
            const clonedElement = selectedInfo.element.cloneNode(false); // false：仅克隆自身，不克隆子节点
            // 清空克隆元素的默认样式/属性（可选，避免继承原样式影响测试） //也可以不需要情况吧
            // clonedElement.style.cssText = `
            //     margin: 10px 0;
            //     padding: 10px;
            //     border: 1px solid #0088ff; // 蓝色边框标识测试元素
            // `;

            // 创建空div子元素
            const emptyDiv = document.createElement('textarea');
            emptyDiv.id = 'test-empty-div'; // 标记测试div
            // 清空克隆元素（确保无原有内容）后插入空div
            clonedElement.innerHTML = '';
            clonedElement.appendChild(emptyDiv);
            // 将克隆元素插入到原外层元素的后面（作为兄弟元素）
            selectedInfo.element.after(clonedElement);
            // ========== 4. 给空div赋值测试文字 ==========
            emptyDiv.textContent = `【测试文本】你选中的内容是：${novelContent} | 这是插入的测试div内容`;
            // 存储选中的文本（方便后续调试）
            selectedInfo.text = selectedText;
            console.log('测试：外层元素已复制，测试div已插入', {
                originalElement: selectedInfo.element,
                clonedElement,
                testDiv: emptyDiv
            });
        })
        //然后就是，监听esc,把该元素删掉
        document.addEventListener('keydown', (e) => {
            // 判定是否按下ESC键（keyCode 27 是ESC的通用标识）
            if (e.keyCode === 27) {
                // 找到克隆元素的子节点textarea（你的标记id：test-empty-div）
                const targetTextarea = document.getElementById('test-empty-div');
                if (targetTextarea) {
                    // 获取textarea的父元素（即克隆的clonedElement），直接删除整个克隆元素
                    const clonedElement = targetTextarea.parentElement;
                    clonedElement?.remove(); // ?. 防止元素已被删除时报错
                    // 重置选中信息，避免残留状态
                    selectedInfo.element = null;
                    selectedInfo.text = '';
                }
            }
        });
    }
})

import { defineContentScript } from "#imports";

// 模拟小说内容（实际可替换为接口请求）
const novelContent = [
    "第一章 初入江湖\n\n青石板铺就的长街，细雨如丝，打湿了檐角的灯笼。他背着一把旧剑，站在酒馆门口，望着远处的群山，眼神里藏着无人知晓的心事。",
    "第二章 偶遇故人\n\n“好久不见。”一个清脆的声音从身后传来，他回头，看见一袭红衣的她，依旧是当年的模样，只是眼角多了几分沧桑。",
    "第三章 雨夜密谈\n\n酒馆的二楼，两人相对而坐，桌上的酒温了又凉。“这次来，是为了那件事？”她率先开口，指尖轻轻敲着桌面。",
    "第四章 江湖纷争\n\n消息传得很快，整个武林都知道了那本秘籍的下落，各方势力蠢蠢欲动，一场血雨腥风，似乎在所难免。",
];

