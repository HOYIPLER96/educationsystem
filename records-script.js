// 记录管理页面脚本
let currentTab = 'payments';
let currentRecord = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    loadRecords();
    setupEventListeners();
    
    // 延迟应用语言设置，确保页面完全加载
    setTimeout(() => {
        applyLanguageToPage();
    }, 100);
});

// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    document.getElementById('searchInput').addEventListener('input', filterRecords);
    
    // 筛选器
    document.getElementById('statusFilter').addEventListener('change', filterRecords);
    document.getElementById('dateFrom').addEventListener('change', filterRecords);
    document.getElementById('dateTo').addEventListener('change', filterRecords);
}

// 显示标签页
function showTab(tabName) {
    // 隐藏所有标签页内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 移除所有标签按钮的激活状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 显示选中的标签页
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
    
    currentTab = tabName;
    loadRecords();
}

// 加载记录数据
function loadRecords() {
    switch(currentTab) {
        case 'payments':
            loadPaymentRecords();
            break;
        case 'collections':
            loadCollectionRecords();
            break;
        case 'deleted':
            loadDeletedRecords();
            break;
    }
}

// 加载收款记录
function loadPaymentRecords() {
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    
    // 更新统计信息
    const totalAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);
    document.getElementById('totalPayments').textContent = payments.length;
    document.getElementById('totalAmount').textContent = `RM${totalAmount.toLocaleString()}`;
    
    // 渲染记录列表
    const listElement = document.getElementById('paymentsList');
    
    if (payments.length === 0) {
        listElement.innerHTML = '<div class="no-data">No payment records</div>';
        return;
    }
    
    listElement.innerHTML = payments.map(payment => `
        <div class="record-item payment-record" onclick="showRecordDetail('payment', ${payment.id})">
            <div class="record-header">
                <div class="record-title">
                    <span class="student-name">${payment.studentName}</span>
                    <span class="record-type">Payment Record</span>
                </div>
                <div class="record-amount">RM${payment.amount.toLocaleString()}</div>
            </div>
            <div class="record-info">
                <div class="info-item">
                    <span class="label">收款方式:</span>
                    <span class="value">${getPaymentMethodText(payment.method)}</span>
                </div>
                <div class="info-item">
                    <span class="label">收款时间:</span>
                    <span class="value">${payment.date}</span>
                </div>
                ${payment.note ? `<div class="info-item">
                    <span class="label">备注:</span>
                    <span class="value">${payment.note}</span>
                </div>` : ''}
            </div>
            <div class="record-actions">
                <button class="btn-icon" onclick="event.stopPropagation(); editRecord(${payment.id})" title="编辑">✏️</button>
                <button class="btn-icon" onclick="event.stopPropagation(); deleteRecord(${payment.id})" title="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

// 加载催收记录
function loadCollectionRecords() {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    // 更新统计信息
    const sentCount = collections.filter(c => c.status === 'sent').length;
    document.getElementById('totalCollections').textContent = collections.length;
    document.getElementById('sentCollections').textContent = sentCount;
    
    // 渲染记录列表
    const listElement = document.getElementById('collectionsList');
    
    if (collections.length === 0) {
        listElement.innerHTML = '<div class="no-data">No collection records</div>';
        return;
    }
    
    listElement.innerHTML = collections.map(collection => `
        <div class="record-item collection-record" onclick="showRecordDetail('collection', ${collection.id})">
            <div class="record-header">
                <div class="record-title">
                    <span class="student-name">${collection.studentName}</span>
                    <span class="record-type">Collection Record</span>
                </div>
                <div class="record-status status-${collection.status}">
                    ${collection.status === 'sent' ? '✅ Sent' : '📋 Copied'}
                </div>
            </div>
            <div class="record-info">
                <div class="info-item">
                    <span class="label">Template:</span>
                    <span class="value">${getTemplateText(collection.template)}</span>
                </div>
                <div class="info-item">
                    <span class="label">Date:</span>
                    <span class="value">${collection.date}</span>
                </div>
            </div>
            <div class="record-message-preview">
                ${collection.message.substring(0, 100)}${collection.message.length > 100 ? '...' : ''}
            </div>
            <div class="record-actions">
                <button class="btn-icon" onclick="event.stopPropagation(); resendMessage(${collection.id})" title="重新发送">📱</button>
                <button class="btn-icon" onclick="event.stopPropagation(); deleteRecord(${collection.id})" title="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

// 加载已删除记录
function loadDeletedRecords() {
    const deleted = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    
    // 更新统计信息
    const recoverableCount = deleted.filter(d => !d.permanentlyDeleted).length;
    document.getElementById('totalDeleted').textContent = deleted.length;
    document.getElementById('recoverable').textContent = recoverableCount;
    
    // 渲染记录列表
    const listElement = document.getElementById('deletedList');
    
    if (deleted.length === 0) {
        listElement.innerHTML = '<div class="no-data">暂无已删除记录</div>';
        return;
    }
    
    listElement.innerHTML = deleted.map(record => `
        <div class="record-item deleted-record">
            <div class="record-header">
                <div class="record-title">
                    <span class="student-name">${record.studentName}</span>
                    <span class="record-type">${record.type === 'payment' ? '收款记录' : '催收记录'}</span>
                </div>
                <div class="delete-time">${record.deleteDate}</div>
            </div>
            <div class="record-info">
                <div class="info-item">
                    <span class="label">删除原因:</span>
                    <span class="value">${record.deleteReason || '手动删除'}</span>
                </div>
                ${record.type === 'payment' ? `
                <div class="info-item">
                    <span class="label">金额:</span>
                    <span class="value">RM${record.amount}</span>
                </div>
                ` : ''}
            </div>
            <div class="record-actions">
                ${!record.permanentlyDeleted ? `
                <button class="btn-success" onclick="recoverRecord(${record.id})">🔄 恢复</button>
                ` : ''}
                <button class="btn-danger" onclick="permanentDelete(${record.id})">🗑️ 永久删除</button>
            </div>
        </div>
    `).join('');
}

// 获取收款方式文本
function getPaymentMethodText(method) {
    const methodMap = {
        'bank': '银行转账',
        'cash': '现金',
        'online': '在线支付'
    };
    return methodMap[method] || method;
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

// 显示记录详情
function showRecordDetail(type, id) {
    if (type === 'payment') {
        const payments = JSON.parse(localStorage.getItem('payments') || '[]');
        currentRecord = payments.find(p => p.id === id);
    } else if (type === 'collection') {
        const collections = JSON.parse(localStorage.getItem('collections') || '[]');
        currentRecord = collections.find(c => c.id === id);
    }
    
    if (!currentRecord) return;
    
    document.getElementById('modalTitle').textContent = `${currentRecord.studentName} - ${type === 'payment' ? '收款' : '催收'}记录详情`;
    
    let content = '';
    if (type === 'payment') {
        content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>学生姓名:</label>
                        <span>${currentRecord.studentName}</span>
                    </div>
                    <div class="detail-item">
                        <label>收款金额:</label>
                        <span>RM${currentRecord.amount}</span>
                    </div>
                    <div class="detail-item">
                        <label>收款方式:</label>
                        <span>${getPaymentMethodText(currentRecord.method)}</span>
                    </div>
                    <div class="detail-item">
                        <label>收款时间:</label>
                        <span>${currentRecord.date}</span>
                    </div>
                </div>
            </div>
            ${currentRecord.note ? `
            <div class="detail-section">
                <h4>备注信息</h4>
                <p>${currentRecord.note}</p>
            </div>
            ` : ''}
        `;
    } else {
        content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>学生姓名:</label>
                        <span>${currentRecord.studentName}</span>
                    </div>
                    <div class="detail-item">
                        <label>模板类型:</label>
                        <span>${getTemplateText(currentRecord.template)}</span>
                    </div>
                    <div class="detail-item">
                        <label>发送状态:</label>
                        <span>${currentRecord.status === 'sent' ? '✅ 已发送' : '📋 已复制'}</span>
                    </div>
                    <div class="detail-item">
                        <label>发送时间:</label>
                        <span>${currentRecord.date}</span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>消息内容</h4>
                <div class="message-content">
                    ${currentRecord.message.replace(/\n/g, '<br>')}
                </div>
            </div>
        `;
    }
    
    document.getElementById('recordDetailContent').innerHTML = content;
    document.getElementById('recordDetailModal').style.display = 'block';
}

// 关闭记录详情
function closeRecordDetail() {
    document.getElementById('recordDetailModal').style.display = 'none';
    currentRecord = null;
}

// 编辑记录
function editRecord(id) {
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const payment = payments.find(p => p.id === id);
    
    if (!payment) return;
    
    document.getElementById('editStudentName').value = payment.studentName;
    document.getElementById('editAmount').value = payment.amount;
    document.getElementById('editPaymentMethod').value = payment.method;
    document.getElementById('editNote').value = payment.note || '';
    
    currentRecord = payment;
    document.getElementById('editRecordModal').style.display = 'block';
}

// 关闭编辑弹窗
function closeEditModal() {
    document.getElementById('editRecordModal').style.display = 'none';
    currentRecord = null;
}

// 保存编辑记录
function saveEditRecord() {
    if (!currentRecord) return;
    
    const amount = parseFloat(document.getElementById('editAmount').value);
    const method = document.getElementById('editPaymentMethod').value;
    const note = document.getElementById('editNote').value;
    
    if (!amount) {
        alert('请输入有效的金额');
        return;
    }
    
    // 更新记录
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const index = payments.findIndex(p => p.id === currentRecord.id);
    
    if (index !== -1) {
        payments[index].amount = amount;
        payments[index].method = method;
        payments[index].note = note;
        payments[index].lastModified = new Date().toLocaleString('zh-CN');
        
        localStorage.setItem('payments', JSON.stringify(payments));
        showNotification('Record updated!', 'success');
        closeEditModal();
        loadRecords();
    }
}

// 删除记录
function deleteRecord(id) {
    if (!confirm('Are you sure you want to delete this record? It can be restored from "Deleted Records".')) {
        return;
    }
    
    let records = [];
    let recordType = '';
    
    if (currentTab === 'payments') {
        records = JSON.parse(localStorage.getItem('payments') || '[]');
        recordType = 'payment';
    } else if (currentTab === 'collections') {
        records = JSON.parse(localStorage.getItem('collections') || '[]');
        recordType = 'collection';
    }
    
    const index = records.findIndex(r => r.id === id);
    if (index === -1) return;
    
    const record = records[index];
    
    // 添加到已删除记录
    const deletedRecord = {
        ...record,
        id: Date.now(), // 新的ID避免冲突
        originalId: id,
        type: recordType,
        deleteDate: new Date().toLocaleString('zh-CN'),
        deleteReason: '手动删除'
    };
    
    let deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    deletedRecords.push(deletedRecord);
    localStorage.setItem('deletedRecords', JSON.stringify(deletedRecords));
    
    // 从原记录中删除
    records.splice(index, 1);
    localStorage.setItem(currentTab === 'payments' ? 'payments' : 'collections', JSON.stringify(records));
    
    showNotification('Record deleted!', 'success');
    loadRecords();
    closeRecordDetail();
}

// 恢复记录
function recoverRecord(id) {
    const deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    const record = deletedRecords.find(r => r.id === id);
    
    if (!record) return;
    
    // 恢复到原记录列表
    const { originalId, type, deleteDate, deleteReason, permanentlyDeleted, ...restRecord } = record;
    restRecord.id = originalId;
    
    if (type === 'payment') {
        let payments = JSON.parse(localStorage.getItem('payments') || '[]');
        payments.push(restRecord);
        localStorage.setItem('payments', JSON.stringify(payments));
    } else {
        let collections = JSON.parse(localStorage.getItem('collections') || '[]');
        collections.push(restRecord);
        localStorage.setItem('collections', JSON.stringify(collections));
    }
    
    // 从已删除记录中移除
    const index = deletedRecords.findIndex(r => r.id === id);
    deletedRecords.splice(index, 1);
    localStorage.setItem('deletedRecords', JSON.stringify(deletedRecords));
    
    showNotification('Record restored!', 'success');
    loadRecords();
}

// 永久删除
function permanentDelete(id) {
    if (!confirm('Are you sure you want to permanently delete this record? This action cannot be undone!')) {
        return;
    }
    
    const deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    const index = deletedRecords.findIndex(r => r.id === id);
    
    if (index !== -1) {
        deletedRecords.splice(index, 1);
        localStorage.setItem('deletedRecords', JSON.stringify(deletedRecords));
        showNotification('Record permanently deleted!', 'success');
        loadRecords();
    }
}

// 重新发送消息
function resendMessage(id) {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const collection = collections.find(c => c.id === id);
    
    if (!collection) return;
    
    // 复制消息到剪贴板
    navigator.clipboard.writeText(collection.message).then(() => {
        showNotification('Message copied to clipboard!', 'success');
    });
}

// 导出记录
function exportRecords() {
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    if (currentTab === 'payments') {
        const payments = JSON.parse(localStorage.getItem('payments') || '[]');
        if (payments.length === 0) {
            showNotification('No payment records to export!', 'warning');
            return;
        }
        
        // 准备付款数据
        const paymentData = payments.map(payment => ({
            'Payment ID': payment.id,
            'Student ID': payment.studentId,
            'Student Name': payment.studentName,
            'Amount (RM)': payment.amount,
            'Payment Method': payment.method,
            'Payment Date': payment.date
        }));
        
        // 创建工作表
        const paymentSheet = XLSX.utils.json_to_sheet(paymentData);
        XLSX.utils.book_append_sheet(workbook, paymentSheet, 'Payments');
        
    } else if (currentTab === 'collections') {
        const collections = JSON.parse(localStorage.getItem('collections') || '[]');
        if (collections.length === 0) {
            showNotification('No collection records to export!', 'warning');
            return;
        }
        
        // 准备催收数据
        const collectionData = collections.map(collection => ({
            'Collection ID': collection.id,
            'Student ID': collection.studentId,
            'Student Name': collection.studentName,
            'Template Used': collection.template,
            'Message': collection.message,
            'Collection Date': collection.date,
            'Status': collection.status
        }));
        
        // 创建工作表
        const collectionSheet = XLSX.utils.json_to_sheet(collectionData);
        XLSX.utils.book_append_sheet(workbook, collectionSheet, 'Collections');
        
    } else if (currentTab === 'deleted') {
        const deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
        if (deletedRecords.length === 0) {
            showNotification('No deleted records to export!', 'warning');
            return;
        }
        
        // 准备删除记录数据
        const deletedData = deletedRecords.map(record => ({
            'Record ID': record.id,
            'Type': record.type,
            'Student ID': record.studentId,
            'Student Name': record.studentName,
            'Delete Reason': record.deleteReason,
            'Deleted Date': record.deletedAt,
            'Permanently Deleted': record.permanentlyDeleted ? 'Yes' : 'No'
        }));
        
        // 创建工作表
        const deletedSheet = XLSX.utils.json_to_sheet(deletedData);
        XLSX.utils.book_append_sheet(workbook, deletedSheet, 'Deleted Records');
    }
    
    // 导出Excel文件
    const fileName = `${currentTab}_records_${new Date().toLocaleDateString('en-US').replace(/\//g, '-')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    showNotification('Records exported to Excel successfully!', 'success');
}

// 清空所有记录
function clearAllRecords() {
    if (!confirm('Are you sure you want to clear all records? This action cannot be undone!')) {
        return;
    }
    
    localStorage.removeItem('payments');
    localStorage.removeItem('collections');
    localStorage.removeItem('deletedRecords');
    
    showNotification('All records cleared!', 'success');
    loadRecords();
}

// 筛选记录
function filterRecords() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    
    // 这里可以实现更复杂的筛选逻辑
    loadRecords();
}

// 添加记录页面样式
const recordStyles = `
    .record-tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
        background: white;
        padding: 10px;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .tab-btn {
        padding: 10px 20px;
        border: none;
        background: #f8f9fa;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-weight: 500;
    }
    
    .tab-btn.active {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
    }
    
    .tab-content {
        display: none;
    }
    
    .tab-content.active {
        display: block;
    }
    
    .records-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding: 20px;
        background: white;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .records-stats {
        display: flex;
        gap: 20px;
    }
    
    .stat-item {
        color: #666;
    }
    
    .stat-item strong {
        color: #333;
        font-size: 18px;
    }
    
    .records-list {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    
    .record-item {
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        cursor: pointer;
        transition: all 0.3s ease;
        border-left: 4px solid #667eea;
    }
    
    .record-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
    }
    
    .payment-record {
        border-left-color: #28a745;
    }
    
    .collection-record {
        border-left-color: #17a2b8;
    }
    
    .deleted-record {
        border-left-color: #dc3545;
        opacity: 0.8;
    }
    
    .record-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
    }
    
    .record-title {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .student-name {
        font-weight: 600;
        color: #333;
        font-size: 16px;
    }
    
    .record-type {
        background: #e9ecef;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 12px;
        color: #666;
    }
    
    .record-amount {
        font-size: 18px;
        font-weight: 600;
        color: #28a745;
    }
    
    .record-status {
        padding: 4px 12px;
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
    
    .record-info {
        margin-bottom: 15px;
    }
    
    .info-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 14px;
    }
    
    .info-item .label {
        color: #666;
    }
    
    .info-item .value {
        color: #333;
        font-weight: 500;
    }
    
    .record-message-preview {
        background: #f8f9fa;
        padding: 10px;
        border-radius: 8px;
        font-size: 14px;
        color: #666;
        margin-bottom: 15px;
    }
    
    .record-actions {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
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
    
    .delete-time {
        color: #666;
        font-size: 12px;
    }
    
    .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
        font-style: italic;
    }
    
    .message-content {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 8px;
        white-space: pre-line;
        font-family: inherit;
    }
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = recordStyles;
document.head.appendChild(styleSheet);

// 切换到英文
function switchToEnglish() {
    console.log('Records page: switchToEnglish function called');
    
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
    if (pageHeader) pageHeader.textContent = '📋 Record Management Center';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = 'View and manage all collection and payment records';
    
    // 更新标签页文本
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach((btn, index) => {
        const texts = ['💰 Payment Records', '💬 Collection Records', '🗑️ Deleted Records'];
        if (texts[index]) btn.textContent = texts[index];
    });
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '📊 导出记录') button.textContent = '📊 Export Records';
        else if (text === '🗑️ 清空记录') button.textContent = '🗑️ Clear Records';
        else if (text === '取消') button.textContent = 'Cancel';
        else if (text === '保存修改') button.textContent = 'Save Changes';
        else if (text === '恢复记录') button.textContent = 'Restore Record';
        else if (text === '永久删除') button.textContent = 'Permanent Delete';
        else if (text === '查看详情') button.textContent = 'View Details';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === '搜索记录') label.textContent = 'Search Records';
        else if (text === '状态筛选') label.textContent = 'Status Filter';
        else if (text === '日期范围') label.textContent = 'Date Range';
        else if (text === '学生姓名') label.textContent = 'Student Name';
        else if (text === '收款金额') label.textContent = 'Payment Amount';
        else if (text === '收款方式') label.textContent = 'Payment Method';
        else if (text === '备注说明') label.textContent = 'Notes';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === '全部状态') option.textContent = 'All Status';
        else if (text === '已发送') option.textContent = 'Sent';
        else if (text === '已复制') option.textContent = 'Copied';
        else if (text === '银行转账') option.textContent = 'Bank Transfer';
        else if (text === '现金') option.textContent = 'Cash';
        else if (text === '在线支付') option.textContent = 'Online Payment';
    });
    
    // 更新占位符文本
    const inputs = document.querySelectorAll('input[placeholder]');
    inputs.forEach(input => {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder === '🔍 搜索学生姓名') input.placeholder = '🔍 Search student name';
        else if (placeholder === '开始日期') input.placeholder = 'Start Date';
        else if (placeholder === '结束日期') input.placeholder = 'End Date';
    });
    
    // 更新其他文本
    const otherTexts = document.querySelectorAll('p, span, small, h2, h3, h4');
    otherTexts.forEach(element => {
        const text = element.textContent;
        if (text === '总计:') element.textContent = 'Total:';
        else if (text === '笔') element.textContent = 'records';
        else if (text === '金额:') element.textContent = 'Amount:';
        else if (text === '暂无记录') element.textContent = 'No records';
        else if (text === '暂无收款记录') element.textContent = 'No payment records';
        else if (text === '暂无催收记录') element.textContent = 'No collection records';
        else if (text === '暂无已删除记录') element.textContent = 'No deleted records';
        else if (text === '收款记录') element.textContent = 'Payment Records';
        else if (text === '催收记录') element.textContent = 'Collection Records';
        else if (text === '已删除记录') element.textContent = 'Deleted Records';
    });
}

// 切换到中文
function switchToChinese() {
    console.log('Records page: switchToChinese function called');
    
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
    if (pageHeader) pageHeader.textContent = '📋 记录管理中心';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = '查看和管理所有催收及收款记录';
    
    // 更新标签页文本
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach((btn, index) => {
        const texts = ['💰 收款记录', '💬 催收记录', '🗑️ 已删除记录'];
        if (texts[index]) btn.textContent = texts[index];
    });
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '📊 Export Records') button.textContent = '📊 导出记录';
        else if (text === '🗑️ Clear Records') button.textContent = '🗑️ 清空记录';
        else if (text === 'Cancel') button.textContent = '取消';
        else if (text === 'Save Changes') button.textContent = '保存修改';
        else if (text === 'Restore Record') button.textContent = '恢复记录';
        else if (text === 'Permanent Delete') button.textContent = '永久删除';
        else if (text === 'View Details') button.textContent = '查看详情';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === 'Search Records') label.textContent = '搜索记录';
        else if (text === 'Status Filter') label.textContent = '状态筛选';
        else if (text === 'Date Range') label.textContent = '日期范围';
        else if (text === 'Student Name') label.textContent = '学生姓名';
        else if (text === 'Payment Amount') label.textContent = '收款金额';
        else if (text === 'Payment Method') label.textContent = '收款方式';
        else if (text === 'Notes') label.textContent = '备注说明';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === 'All Status') option.textContent = '全部状态';
        else if (text === 'Sent') option.textContent = '已发送';
        else if (text === 'Copied') option.textContent = '已复制';
        else if (text === 'Bank Transfer') option.textContent = '银行转账';
        else if (text === 'Cash') option.textContent = '现金';
        else if (text === 'Online Payment') option.textContent = '在线支付';
    });
    
    // 更新占位符文本
    const inputs = document.querySelectorAll('input[placeholder]');
    inputs.forEach(input => {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder === '🔍 Search student name') input.placeholder = '🔍 搜索学生姓名';
        else if (placeholder === 'Start Date') input.placeholder = '开始日期';
        else if (placeholder === 'End Date') input.placeholder = '结束日期';
    });
    
    // 更新其他文本
    const otherTexts = document.querySelectorAll('p, span, small, h2, h3, h4');
    otherTexts.forEach(element => {
        const text = element.textContent;
        if (text === 'Total:') element.textContent = '总计:';
        else if (text === 'records') element.textContent = '笔';
        else if (text === 'Amount:') element.textContent = '金额:';
        else if (text === 'No records') element.textContent = '暂无记录';
        else if (text === 'No payment records') element.textContent = '暂无收款记录';
        else if (text === 'No collection records') element.textContent = '暂无催收记录';
        else if (text === 'No deleted records') element.textContent = '暂无已删除记录';
        else if (text === 'Payment Records') element.textContent = '收款记录';
        else if (text === 'Collection Records') element.textContent = '催收记录';
        else if (text === 'Deleted Records') element.textContent = '已删除记录';
    });
}

// 强力语言切换函数 - 直接更新所有文字
function forceUpdateAllText() {
    console.log('Force updating all text to English...');
    
    // 更新页面标题
    const pageTitle = document.querySelector('.page-header h1');
    if (pageTitle) pageTitle.textContent = '📋 Record Management Center';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = 'View and manage all collection and payment records';
    
    // 更新所有标签页
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach((btn, index) => {
        if (index === 0) btn.textContent = '💰 Payment Records';
        else if (index === 1) btn.textContent = '💬 Collection Records';
        else if (index === 2) btn.textContent = '🗑️ Deleted Records';
    });
    
    // 更新所有按钮
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '📊 导出记录') button.textContent = '📊 Export Records';
        else if (text === '🗑️ 清空记录') button.textContent = '🗑️ Clear Records';
        else if (text === '取消') button.textContent = 'Cancel';
        else if (text === '保存') button.textContent = 'Save';
        else if (text === '保存修改') button.textContent = 'Save Changes';
        else if (text === '恢复记录') button.textContent = 'Restore Record';
        else if (text === '永久删除') button.textContent = 'Permanent Delete';
        else if (text === '查看详情') button.textContent = 'View Details';
        else if (text === '关闭') button.textContent = 'Close';
    });
    
    // 更新所有标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === '搜索记录') label.textContent = 'Search Records';
        else if (text === '状态筛选') label.textContent = 'Status Filter';
        else if (text === '日期范围') label.textContent = 'Date Range';
        else if (text === '学生姓名') label.textContent = 'Student Name';
        else if (text === '收款金额') label.textContent = 'Payment Amount';
        else if (text === '收款方式') label.textContent = 'Payment Method';
        else if (text === '备注说明') label.textContent = 'Notes';
    });
    
    // 更新所有选项
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === '全部状态') option.textContent = 'All Status';
        else if (text === '已发送') option.textContent = 'Sent';
        else if (text === '已复制') option.textContent = 'Copied';
        else if (text === '银行转账') option.textContent = 'Bank Transfer';
        else if (text === '现金') option.textContent = 'Cash';
        else if (text === '在线支付') option.textContent = 'Online Payment';
    });
    
    // 更新占位符
    const inputs = document.querySelectorAll('input[placeholder]');
    inputs.forEach(input => {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder === '🔍 搜索学生姓名') input.placeholder = '🔍 Search student name';
        else if (placeholder === '开始日期') input.placeholder = 'Start Date';
        else if (placeholder === '结束日期') input.placeholder = 'End Date';
    });
    
    // 更新其他文本
    const otherTexts = document.querySelectorAll('p, span, small, h2, h3, h4');
    otherTexts.forEach(element => {
        const text = element.textContent;
        if (text === '总计:') element.textContent = 'Total:';
        else if (text === '笔') element.textContent = 'records';
        else if (text === '金额:') element.textContent = 'Amount:';
        else if (text === '暂无记录') element.textContent = 'No records';
        else if (text === '暂无收款记录') element.textContent = 'No payment records';
        else if (text === '暂无催收记录') element.textContent = 'No collection records';
        else if (text === '暂无已删除记录') element.textContent = 'No deleted records';
        else if (text === '收款记录') element.textContent = 'Payment Records';
        else if (text === '催收记录') element.textContent = 'Collection Records';
        else if (text === '已删除记录') element.textContent = 'Deleted Records';
    });
    
    console.log('All text updated to English!');
}


