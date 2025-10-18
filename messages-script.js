// 催收记录页面脚本
let currentMessage = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    loadMessages();
    setupEventListeners();
    loadStudents();
    
    // 延迟应用语言设置，确保页面完全加载
    setTimeout(() => {
        applyLanguageToPage();
    }, 100);
});

// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    document.getElementById('searchInput').addEventListener('input', filterMessages);
    
    // 筛选器
    document.getElementById('templateFilter').addEventListener('change', filterMessages);
    document.getElementById('statusFilter').addEventListener('change', filterMessages);
    document.getElementById('dateFilter').addEventListener('change', filterMessages);
    
    // 消息模板变化
    document.addEventListener('change', function(e) {
        if (e.target.name === 'messageTemplate') {
            generateNewMessagePreview();
        }
    });
}

// 加载学生数据
function loadStudents() {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const studentSelect = document.getElementById('studentSelect');
    
    studentSelect.innerHTML = '<option value="">请选择学生</option>' +
        students.map(student => 
            `<option value="${student.id}">${student.name} - ${student.course}</option>`
        ).join('');
}

// 加载催收记录
function loadMessages() {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const messagesList = document.getElementById('messagesList');
    
    if (collections.length === 0) {
        messagesList.innerHTML = '<div class="no-data">暂无催收记录</div>';
        return;
    }
    
    // 按时间倒序排列
    collections.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    messagesList.innerHTML = collections.map(collection => `
        <div class="message-card" onclick="showMessageDetail(${collection.id})">
            <div class="message-header">
                <div class="message-info">
                    <h3 class="student-name">${collection.studentName}</h3>
                    <span class="template-type">${getTemplateText(collection.template)}</span>
                </div>
                <div class="message-status status-${collection.status}">
                    ${collection.status === 'sent' ? '✅ 已发送' : '📋 已复制'}
                </div>
            </div>
            <div class="message-content">
                ${collection.message.substring(0, 150)}${collection.message.length > 150 ? '...' : ''}
            </div>
            <div class="message-footer">
                <span class="message-time">${collection.date}</span>
                <div class="message-actions">
                    <button class="btn-icon" onclick="event.stopPropagation(); resendMessage(${collection.id})" title="重新发送">📱</button>
                    <button class="btn-icon" onclick="event.stopPropagation(); deleteMessage(${collection.id})" title="删除">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 获取模板文本
function getTemplateText(template) {
    const templateMap = {
        'friendly': '💌 首次友好提醒',
        'formal': '⚠️ 二次催收通知',
        'urgent': '🚨 紧急催收警告'
    };
    return templateMap[template] || template;
}

// 显示消息详情
function showMessageDetail(id) {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    currentMessage = collections.find(c => c.id === id);
    
    if (!currentMessage) return;
    
    document.getElementById('modalTitle').textContent = `${currentMessage.studentName} - 催收消息详情`;
    
    document.getElementById('messageDetailContent').innerHTML = `
        <div class="detail-section">
            <h4>基本信息</h4>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>学生姓名:</label>
                    <span>${currentMessage.studentName}</span>
                </div>
                <div class="detail-item">
                    <label>模板类型:</label>
                    <span>${getTemplateText(currentMessage.template)}</span>
                </div>
                <div class="detail-item">
                    <label>发送状态:</label>
                    <span>${currentMessage.status === 'sent' ? '✅ 已发送' : '📋 已复制'}</span>
                </div>
                <div class="detail-item">
                    <label>发送时间:</label>
                    <span>${currentMessage.date}</span>
                </div>
            </div>
        </div>
        <div class="detail-section">
            <h4>消息内容</h4>
            <div class="message-content-full">
                ${currentMessage.message.replace(/\n/g, '<br>')}
            </div>
        </div>
    `;
    
    document.getElementById('messageDetailModal').style.display = 'block';
}

// 关闭消息详情
function closeMessageDetail() {
    document.getElementById('messageDetailModal').style.display = 'none';
    currentMessage = null;
}

// 重新发送消息
function resendMessage(id) {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const collection = collections.find(c => c.id === id);
    
    if (!collection) return;
    
    // 复制消息到剪贴板
    navigator.clipboard.writeText(collection.message).then(() => {
        showNotification('消息已复制到剪贴板！', 'success');
        
        // 更新记录状态
        collection.status = 'copied';
        collection.lastResend = new Date().toLocaleString('zh-CN');
        localStorage.setItem('collections', JSON.stringify(collections));
        loadMessages();
    });
}

// 删除消息
function deleteMessage(id) {
    if (!confirm('确定要删除这条催收记录吗？')) {
        return;
    }
    
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const index = collections.findIndex(c => c.id === id);
    
    if (index === -1) return;
    
    const collection = collections[index];
    
    // 添加到已删除记录
    const deletedRecord = {
        ...collection,
        id: Date.now(),
        originalId: id,
        type: 'collection',
        deleteDate: new Date().toLocaleString('zh-CN'),
        deleteReason: '手动删除'
    };
    
    let deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    deletedRecords.push(deletedRecord);
    localStorage.setItem('deletedRecords', JSON.stringify(deletedRecords));
    
    // 从原记录中删除
    collections.splice(index, 1);
    localStorage.setItem('collections', JSON.stringify(collections));
    
    showNotification('催收记录已删除！', 'success');
    loadMessages();
    closeMessageDetail();
}

// 发送新消息
function sendNewMessage() {
    document.getElementById('newMessageModal').style.display = 'block';
    generateNewMessagePreview();
}

// 关闭新消息弹窗
function closeNewMessageModal() {
    document.getElementById('newMessageModal').style.display = 'none';
    document.getElementById('studentSelect').value = '';
    document.querySelector('input[name="messageTemplate"][value="friendly"]').checked = true;
}

// 生成新消息预览
function generateNewMessagePreview() {
    const studentId = document.getElementById('studentSelect').value;
    const template = document.querySelector('input[name="messageTemplate"]:checked').value;
    
    if (!studentId) {
        document.getElementById('newMessagePreview').textContent = '请先选择学生';
        return;
    }
    
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id == studentId);
    
    if (!student) {
        document.getElementById('newMessagePreview').textContent = '学生信息不存在';
        return;
    }
    
    const templates = {
        friendly: `Dear ${student.name}'s Parent,

Good day! 

${student.name} has attended ${student.lessons} lessons for ${student.course} this month. The total fee is RM${student.amount}.

Please complete the payment at your convenience. Thank you for your cooperation!

If you have any questions, please contact us at: +60-12-345-6789

Best regards,
Education Center`,
        
        formal: `Dear ${student.name}'s Parent,

We hope this message finds you well.

This is a reminder that the payment for ${student.name}'s ${student.course} course (RM${student.amount}) is still pending.

Please complete the payment as soon as possible to avoid any disruption to the class schedule.

Payment methods:
- Bank transfer
- Cash payment
- Online payment

For any inquiries, please contact us at: +60-12-345-6789

Thank you for your understanding.

Best regards,
Education Center`,
        
        urgent: `URGENT NOTICE

Dear ${student.name}'s Parent,

This is an urgent reminder that the payment for ${student.name}'s ${student.course} course (RM${student.amount}) is overdue.

Please complete the payment immediately to avoid any impact on future class arrangements.

Please contact us today at: +60-12-345-6789

Thank you for your immediate attention.

Best regards,
Education Center`
    };
    
    document.getElementById('newMessagePreview').value = templates[template];
}

// 复制新消息
function copyNewMessage() {
    const studentId = document.getElementById('studentSelect').value;
    const template = document.querySelector('input[name="messageTemplate"]:checked').value;
    
    if (!studentId) {
        alert('请先选择学生');
        return;
    }
    
    const messageText = document.getElementById('newMessagePreview').value;
    
    navigator.clipboard.writeText(messageText).then(() => {
        showNotification('消息已复制到剪贴板！', 'success');
        
        // 记录催收
        recordNewCollection('copied');
        closeNewMessageModal();
        loadMessages();
    });
}

// 发送WhatsApp
function sendNewWhatsApp() {
    const studentId = document.getElementById('studentSelect').value;
    const template = document.querySelector('input[name="messageTemplate"]:checked').value;
    
    if (!studentId) {
        alert('请先选择学生');
        return;
    }
    
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id == studentId);
    
    if (!student) {
        alert('学生信息不存在');
        return;
    }
    
    const messageText = document.getElementById('newMessagePreview').value;
    const phoneNumber = student.phone.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/60${phoneNumber}?text=${encodeURIComponent(messageText)}`;
    
    window.open(whatsappUrl, '_blank');
    
    // 记录催收
    recordNewCollection('sent');
    closeNewMessageModal();
    loadMessages();
    
    showNotification('WhatsApp已打开！', 'success');
}

// 记录新催收
function recordNewCollection(action) {
    const studentId = document.getElementById('studentSelect').value;
    const template = document.querySelector('input[name="messageTemplate"]:checked').value;
    const message = document.getElementById('newMessagePreview').textContent;
    
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id == studentId);
    
    const collection = {
        id: Date.now(),
        studentId: parseInt(studentId),
        studentName: student.name,
        template: template,
        message: message,
        date: new Date().toLocaleString('zh-CN'),
        status: action,
        timestamp: Date.now()
    };
    
    let collections = JSON.parse(localStorage.getItem('collections') || '[]');
    collections.push(collection);
    localStorage.setItem('collections', JSON.stringify(collections));
}

// 导出消息记录
function exportMessages() {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    const data = {
        collections: collections,
        exportDate: new Date().toLocaleString('zh-CN'),
        totalCount: collections.length
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `催收记录_${new Date().toLocaleDateString('zh-CN')}.json`;
    link.click();
    
    showNotification('催收记录导出成功！', 'success');
}

// 筛选消息
function filterMessages() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const templateFilter = document.getElementById('templateFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    let filteredCollections = collections.filter(collection => {
        const matchesSearch = collection.studentName.toLowerCase().includes(searchTerm);
        const matchesTemplate = !templateFilter || collection.template === templateFilter;
        const matchesStatus = !statusFilter || collection.status === statusFilter;
        const matchesDate = !dateFilter || collection.date.includes(dateFilter);
        
        return matchesSearch && matchesTemplate && matchesStatus && matchesDate;
    });
    
    // 按时间倒序排列
    filteredCollections.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    const messagesList = document.getElementById('messagesList');
    
    if (filteredCollections.length === 0) {
        messagesList.innerHTML = '<div class="no-data">没有找到匹配的记录</div>';
        return;
    }
    
    messagesList.innerHTML = filteredCollections.map(collection => `
        <div class="message-card" onclick="showMessageDetail(${collection.id})">
            <div class="message-header">
                <div class="message-info">
                    <h3 class="student-name">${collection.studentName}</h3>
                    <span class="template-type">${getTemplateText(collection.template)}</span>
                </div>
                <div class="message-status status-${collection.status}">
                    ${collection.status === 'sent' ? '✅ 已发送' : '📋 已复制'}
                </div>
            </div>
            <div class="message-content">
                ${collection.message.substring(0, 150)}${collection.message.length > 150 ? '...' : ''}
            </div>
            <div class="message-footer">
                <span class="message-time">${collection.date}</span>
                <div class="message-actions">
                    <button class="btn-icon" onclick="event.stopPropagation(); resendMessage(${collection.id})" title="重新发送">📱</button>
                    <button class="btn-icon" onclick="event.stopPropagation(); deleteMessage(${collection.id})" title="删除">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 添加消息页面样式
const messageStyles = `
    .message-card {
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        cursor: pointer;
        transition: all 0.3s ease;
        border-left: 4px solid #17a2b8;
        margin-bottom: 15px;
    }
    
    .message-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
    }
    
    .message-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
    }
    
    .message-info {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .student-name {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
    }
    
    .template-type {
        background: #e9ecef;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        color: #666;
    }
    
    .message-status {
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .status-sent {
        background: #d4edda;
        color: #155724;
    }
    
    .status-copied {
        background: #fff3cd;
        color: #856404;
    }
    
    .message-content {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 8px;
        font-size: 14px;
        line-height: 1.5;
        color: #666;
        margin-bottom: 15px;
        white-space: pre-line;
    }
    
    .message-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .message-time {
        color: #666;
        font-size: 12px;
    }
    
    .message-actions {
        display: flex;
        gap: 10px;
    }
    
    .btn-icon {
        background: none;
        border: none;
        font-size: 16px;
        cursor: pointer;
        padding: 5px;
        border-radius: 4px;
        transition: background-color 0.3s ease;
    }
    
    .btn-icon:hover {
        background: #f8f9fa;
    }
    
    .message-content-full {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        white-space: pre-line;
        font-family: inherit;
        line-height: 1.6;
    }
    
    .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
        font-style: italic;
    }
    
    .message-editor {
        width: 100%;
        padding: 15px;
        border: 2px solid #e9ecef;
        border-radius: 8px;
        font-size: 14px;
        line-height: 1.5;
        color: #333;
        background: #fff;
        resize: vertical;
        font-family: inherit;
        transition: border-color 0.3s ease;
        min-height: 150px;
    }
    
    .message-editor:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .message-editor::placeholder {
        color: #999;
        font-style: italic;
    }
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = messageStyles;
document.head.appendChild(styleSheet);

// 切换到英文
function switchToEnglish() {
    // 更新导航栏
    const navItems = document.querySelectorAll('.nav-link');
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href === './dashboard.html') item.textContent = '🏠 Dashboard';
        else if (href === './students.html') item.textContent = '👥 Student Management';
        else if (href === './messages.html') item.textContent = '💬 Collection Records';
        else if (href === './records.html') item.textContent = '📋 Payment Records';
        else if (href === './settings.html') item.textContent = '⚙️ Settings';
    });
    
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) logoutBtn.textContent = '🚪 Logout';
    
    // 更新页面标题
    const pageHeader = document.querySelector('.page-header h1');
    if (pageHeader) pageHeader.textContent = 'Collection Records';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = 'View and manage collection message history';
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '新建催收消息') button.textContent = 'New Collection Message';
        else if (text === '导出记录') button.textContent = 'Export Records';
        else if (text === '取消') button.textContent = 'Cancel';
        else if (text === '复制消息') button.textContent = 'Copy Message';
        else if (text === '发送WhatsApp') button.textContent = 'Send WhatsApp';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === '搜索消息') label.textContent = 'Search Messages';
        else if (text === '模板筛选') label.textContent = 'Template Filter';
        else if (text === '状态筛选') label.textContent = 'Status Filter';
        else if (text === '日期筛选') label.textContent = 'Date Filter';
        else if (text === '选择学生') label.textContent = 'Select Student';
        else if (text === '消息模板') label.textContent = 'Message Template';
        else if (text === '消息预览') label.textContent = 'Message Preview';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === '全部模板') option.textContent = 'All Templates';
        else if (text === '友好提醒') option.textContent = 'Friendly Reminder';
        else if (text === '正式催收') option.textContent = 'Formal Collection';
        else if (text === '紧急催收') option.textContent = 'Urgent Collection';
        else if (text === '全部状态') option.textContent = 'All Status';
        else if (text === '已发送') option.textContent = 'Sent';
        else if (text === '已复制') option.textContent = 'Copied';
    });
    
    // 更新单选按钮文本
    const radioLabels = document.querySelectorAll('input[name="messageTemplate"] + label');
    radioLabels.forEach((label, index) => {
        const texts = ['Friendly Reminder', 'Formal Collection', 'Urgent Collection'];
        if (texts[index]) label.textContent = texts[index];
    });
}

// 切换到中文
function switchToChinese() {
    // 更新导航栏
    const navItems = document.querySelectorAll('.nav-link');
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href === './dashboard.html') item.textContent = '🏠 仪表板';
        else if (href === './students.html') item.textContent = '👥 学生管理';
        else if (href === './messages.html') item.textContent = '💬 催收记录';
        else if (href === './records.html') item.textContent = '📋 收款记录';
        else if (href === './settings.html') item.textContent = '⚙️ 设置';
    });
    
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) logoutBtn.textContent = '🚪 退出';
    
    // 更新页面标题
    const pageHeader = document.querySelector('.page-header h1');
    if (pageHeader) pageHeader.textContent = '催收记录';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = '查看和管理催收消息历史';
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === 'New Collection Message') button.textContent = '新建催收消息';
        else if (text === 'Export Records') button.textContent = '导出记录';
        else if (text === 'Cancel') button.textContent = '取消';
        else if (text === 'Copy Message') button.textContent = '复制消息';
        else if (text === 'Send WhatsApp') button.textContent = '发送WhatsApp';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === 'Search Messages') label.textContent = '搜索消息';
        else if (text === 'Template Filter') label.textContent = '模板筛选';
        else if (text === 'Status Filter') label.textContent = '状态筛选';
        else if (text === 'Date Filter') label.textContent = '日期筛选';
        else if (text === 'Select Student') label.textContent = '选择学生';
        else if (text === 'Message Template') label.textContent = '消息模板';
        else if (text === 'Message Preview') label.textContent = '消息预览';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === 'All Templates') option.textContent = '全部模板';
        else if (text === 'Friendly Reminder') option.textContent = '友好提醒';
        else if (text === 'Formal Collection') option.textContent = '正式催收';
        else if (text === 'Urgent Collection') option.textContent = '紧急催收';
        else if (text === 'All Status') option.textContent = '全部状态';
        else if (text === 'Sent') option.textContent = '已发送';
        else if (text === 'Copied') option.textContent = '已复制';
    });
    
    // 更新单选按钮文本
    const radioLabels = document.querySelectorAll('input[name="messageTemplate"] + label');
    radioLabels.forEach((label, index) => {
        const texts = ['友好提醒', '正式催收', '紧急催收'];
        if (texts[index]) label.textContent = texts[index];
    });
}


