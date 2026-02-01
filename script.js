// 全局变量
let uploadedImage = null;
let canvas = document.getElementById('canvas');
let ctx = canvas.getContext('2d');

// DOM元素
const elements = {
    imageUpload: document.getElementById('image-upload'),
    selectImageBtn: document.getElementById('select-image-btn'),
    uploadedFileName: document.getElementById('uploaded-file-name'),
    previewImage: document.getElementById('preview-image'),
    subtitlePreview: document.getElementById('subtitle-preview'),
    subtitleHeight: document.getElementById('subtitle-height'),
    fontSize: document.getElementById('font-size'),
    fontColor: document.getElementById('font-color'),
    fontColorHex: document.getElementById('font-color-hex'),
    outlineColor: document.getElementById('outline-color'),
    outlineColorHex: document.getElementById('outline-color-hex'),
    fontFamily: document.getElementById('font-family'),
    fontWeight: document.getElementById('font-weight'),
    subtitleContent: document.getElementById('subtitle-content'),
    generateBtn: document.getElementById('generate-btn'),
    saveBtn: document.getElementById('save-btn'),
    statusMessage: document.getElementById('status-message')
};

// 初始化函数
function init() {
    // 绑定事件监听器
    bindEventListeners();
    // 初始化预览
    updatePreview();
}

// 绑定事件监听器
function bindEventListeners() {
    // 图片上传
    elements.selectImageBtn.addEventListener('click', () => {
        elements.imageUpload.click();
    });
    
    elements.imageUpload.addEventListener('change', handleImageUpload);
    
    // 颜色选择器
    elements.fontColor.addEventListener('input', () => {
        elements.fontColorHex.value = elements.fontColor.value;
        updatePreview();
    });
    
    elements.fontColorHex.addEventListener('input', () => {
        if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(elements.fontColorHex.value)) {
            elements.fontColor.value = elements.fontColorHex.value;
            updatePreview();
        }
    });
    
    elements.outlineColor.addEventListener('input', () => {
        elements.outlineColorHex.value = elements.outlineColor.value;
        updatePreview();
    });
    
    elements.outlineColorHex.addEventListener('input', () => {
        if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(elements.outlineColorHex.value)) {
            elements.outlineColor.value = elements.outlineColorHex.value;
            updatePreview();
        }
    });
    
    // 其他设置项
    elements.subtitleHeight.addEventListener('input', updatePreview);
    elements.fontSize.addEventListener('input', updatePreview);
    elements.fontFamily.addEventListener('change', updatePreview);
    elements.fontWeight.addEventListener('change', updatePreview);
    elements.subtitleContent.addEventListener('input', updatePreview);
    
    // 按钮事件
    elements.generateBtn.addEventListener('click', generateSubtitleImage);
    elements.saveBtn.addEventListener('click', saveImage);
}

// 处理图片上传
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        elements.uploadedFileName.textContent = file.name;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImage = new Image();
            uploadedImage.onload = function() {
                elements.previewImage.src = e.target.result;
                updatePreview();
            };
            uploadedImage.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// 更新预览
function updatePreview() {
    // 清除预览区域
    elements.subtitlePreview.innerHTML = '';
    
    // 隐藏字幕预览区域
    elements.subtitlePreview.style.display = 'none';
}

// 生成字幕图片
function generateSubtitleImage() {
    if (!uploadedImage) {
        showStatus('请先上传图片', 'error');
        return;
    }
    
    // 获取设置值
    const subtitleHeight = parseInt(elements.subtitleHeight.value);
    const fontSize = parseInt(elements.fontSize.value);
    const fontColor = elements.fontColor.value;
    const outlineColor = elements.outlineColor.value;
    const fontFamily = elements.fontFamily.value;
    const fontWeight = elements.fontWeight.value;
    const subtitleContent = elements.subtitleContent.value;
    
    // 分割字幕内容为多行
    const lines = subtitleContent.split('\n').filter(line => line.trim() !== '');
    
    // 设置Canvas尺寸（根据行数扩展高度）
    canvas.width = uploadedImage.width;
    canvas.height = uploadedImage.height + lines.length * subtitleHeight;
    
    // 绘制原始图片
    ctx.drawImage(uploadedImage, 0, 0);
    
    // 绘制字幕
    lines.forEach((line, index) => {
        // 计算当前行的Y坐标
        const currentY = uploadedImage.height + index * subtitleHeight;
        
        // 从原图底部截取与字幕高度相同的部分
        const sourceY = uploadedImage.height - subtitleHeight;
        const sourceHeight = subtitleHeight;
        
        // 复制到当前位置
        ctx.drawImage(
            uploadedImage, // 源图片
            0, sourceY, // 源起始坐标
            uploadedImage.width, sourceHeight, // 源宽度和高度
            0, currentY, // 目标起始坐标
            uploadedImage.width, sourceHeight // 目标宽度和高度
        );
        
        // 绘制整行阴影遮罩
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, currentY, canvas.width, subtitleHeight);
        
        // 设置字体
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 计算文字Y坐标
        const textY = currentY + subtitleHeight * 0.5;
        
        // 绘制文字轮廓
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 3;
        ctx.strokeText(line, canvas.width / 2, textY);
        
        // 绘制文字
        ctx.fillStyle = fontColor;
        ctx.fillText(line, canvas.width / 2, textY);
    });
    
    // 显示成功消息
    showStatus('字幕图片生成成功！', 'success');
    
    // 更新预览
    elements.previewImage.src = canvas.toDataURL('image/png');
}

// 保存图片
function saveImage() {
    if (!uploadedImage) {
        showStatus('请先上传图片并生成字幕', 'error');
        return;
    }
    
    // 生成图片数据URL
    const dataURL = canvas.toDataURL('image/png');
    
    // 创建下载链接
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'subtitle-image.png';
    link.click();
    
    // 显示成功消息
    showStatus('图片保存成功！', 'success');
}

// 显示状态消息
function showStatus(message, type) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = 'status-message';
    elements.statusMessage.classList.add(type === 'success' ? 'success' : 'error');
    
    // 3秒后隐藏消息
    setTimeout(() => {
        elements.statusMessage.className = 'status-message';
    }, 3000);
}

// 初始化应用
init();