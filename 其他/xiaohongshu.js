
//主体元素
document.querySelector("#userPostedFeeds > section")
//这个元素的点赞量
document.querySelector("#userPostedFeeds > section > div > div > div > span > span.count")

//输入两个值，点赞量在这个范围内才保留，不在则删除隐藏（min=?,max=?）
//max可省略，省略则为无穷大
//点赞量可能为 如1.6万，需要进行转化

/**
 * 根据点赞量范围过滤（隐藏）帖子
 * @param {number} min - 最小点赞量（包含）
 * @param {number} max - 最大点赞量（包含）
 */
function filterFeedsByLikes(min, max) {
    // 1. 获取所有的帖子主体元素
    const sections = document.querySelectorAll("#userPostedFeeds > section");

    if (sections.length === 0) {
        console.warn("未找到任何帖子元素，请检查选择器是否正确。");
        return;
    }

    let hiddenCount = 0;
    let remainCount = 0;

    // 2. 遍历每个帖子进行检查
    sections.forEach((section) => {
        // 查找当前帖子下的点赞数元素
        // 注意：为了防止层级变动导致找不到，我们在 section 内部查找
        const countEl = section.querySelector("span.count");

        // 默认操作：先显示（防止上次筛选把这次符合条件的也隐藏了）
        section.style.display = "";

        if (!countEl) {
            // 如果找不到点赞数，根据需求决定是否隐藏，这里选择隐藏
            section.style.display = "none";
            hiddenCount++;
            return;
        }

        // 3. 提取并清洗数字（处理 "1.2k" 或 "1,234" 等格式）
        const countText = countEl.textContent.trim();
        // 简单的数字提取：移除逗号，转换为整数
        // 如果有 'k' (千) 的需求，可以在这里加逻辑判断
        const likeCount = parseInt(countText.replace(/,/g, ''), 10);

        // 4. 判断范围
        if (isNaN(likeCount) || likeCount < min || likeCount > max) {
            section.style.display = "none"; // 隐藏元素
            hiddenCount++;
        } else {
            remainCount++;
        }
    });

    console.log(`筛选完成！保留: ${remainCount} 条, 隐藏: ${hiddenCount} 条。`);
}

// -- 在这里修改数值并执行 --
// 示例：只保留点赞量在 10 到 500 之间的帖子
// filterFeedsByLikes(10, 500);