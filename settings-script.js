// 设置页面脚本
let currentSettings = {};

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    loadSettings();
    setupEventListeners();
    loadSystemInfo();
    updateDataStats();
    
});

// 设置事件监听器
function setupEventListeners() {
    
    // 假期设置
    document.getElementById('autoDeductHolidays').addEventListener('change', saveHolidaySettings);
}

// 加载设置
function loadSettings() {
    // 从localStorage加载设置
    currentSettings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    
    
    // 应用假期设置
    const holidaySettings = currentSettings.holidaySettings || {
        autoDeduct: true,
        holidays: []
    };
    document.getElementById('autoDeductHolidays').checked = holidaySettings.autoDeduct;
    loadHolidays(holidaySettings.holidays);
    
    // 应用消息模板
    const templates = currentSettings.templates || {
        friendly: '',
        formal: '',
        urgent: ''
    };
    document.getElementById('friendlyTemplate').value = templates.friendly;
    document.getElementById('formalTemplate').value = templates.formal;
    document.getElementById('urgentTemplate').value = templates.urgent;
}






// 加载假期列表
function loadHolidays(holidays) {
    const holidayList = document.getElementById('holidayList');
    
    if (holidays.length === 0) {
        holidayList.innerHTML = '<p class="no-holidays">No holidays set</p>';
        return;
    }
    
    holidayList.innerHTML = holidays.map((holiday, index) => `
        <div class="holiday-item">
            <span class="holiday-date">${holiday.date}</span>
            <span class="holiday-name">${holiday.name}</span>
            <button class="btn-danger" onclick="removeHoliday(${index})">Delete</button>
        </div>
    `).join('');
}

// 添加假期
function addHoliday() {
    const date = document.getElementById('newHolidayDate').value;
    const name = document.getElementById('newHolidayName').value;
    
    if (!date || !name) {
        alert('Please fill in complete holiday information');
        return;
    }
    
    const holidays = currentSettings.holidaySettings?.holidays || [];
    holidays.push({ date, name });
    
    if (!currentSettings.holidaySettings) {
        currentSettings.holidaySettings = { autoDeduct: true, holidays: [] };
    }
    currentSettings.holidaySettings.holidays = holidays;
    
    saveSettings();
    loadHolidays(holidays);
    
    // 清空输入框
    document.getElementById('newHolidayDate').value = '';
    document.getElementById('newHolidayName').value = '';
    
    showNotification('Holiday added successfully!', 'success');
}

// 删除假期
function removeHoliday(index) {
    if (!confirm('Are you sure you want to delete this holiday?')) {
        return;
    }
    
    const holidays = currentSettings.holidaySettings?.holidays || [];
    holidays.splice(index, 1);
    
    currentSettings.holidaySettings.holidays = holidays;
    saveSettings();
    loadHolidays(holidays);
    
    showNotification('Holiday deleted successfully!', 'success');
}

// 保存假期设置
function saveHolidaySettings() {
    const autoDeduct = document.getElementById('autoDeductHolidays').checked;
    
    if (!currentSettings.holidaySettings) {
        currentSettings.holidaySettings = { autoDeduct, holidays: [] };
    } else {
        currentSettings.holidaySettings.autoDeduct = autoDeduct;
    }
    
    saveSettings();
    showNotification('Holiday settings saved!', 'success');
}


// 保存设置到localStorage
function saveSettings() {
    localStorage.setItem('systemSettings', JSON.stringify(currentSettings));
}

// 导出所有数据
function exportAllData() {
    const data = {
        students: JSON.parse(localStorage.getItem('students') || '[]'),
        payments: JSON.parse(localStorage.getItem('payments') || '[]'),
        collections: JSON.parse(localStorage.getItem('collections') || '[]'),
        deletedRecords: JSON.parse(localStorage.getItem('deletedRecords') || '[]'),
        settings: currentSettings,
        exportDate: new Date().toLocaleString('zh-CN')
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `collection_system_data_${new Date().toLocaleDateString('en-US')}.json`;
    link.click();
    
    showNotification('Data exported successfully!', 'success');
}

// 导入数据
function importData() {
    document.getElementById('importModal').style.display = 'block';
}

// 关闭导入弹窗
function closeImportModal() {
    document.getElementById('importModal').style.display = 'none';
    document.getElementById('importFile').value = '';
    document.getElementById('importPreview').style.display = 'none';
    document.getElementById('confirmImportBtn').disabled = true;
}

// 处理文件导入
function handleFileImport() {
    const file = document.getElementById('importFile').files[0];
    
    if (!file) {
        alert('Please select a file');
        return;
    }
    
    if (file.type !== 'application/json') {
        alert('Please select a JSON format file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            showImportPreview(data);
            document.getElementById('confirmImportBtn').disabled = false;
        } catch (error) {
            alert('File format error, please select a valid JSON file');
        }
    };
    reader.readAsText(file);
}

// 显示导入预览
function showImportPreview(data) {
    const preview = document.getElementById('importPreview');
    const content = document.getElementById('previewContent');
    
    let previewHTML = '<div class="import-preview-content">';
    
    if (data.students) {
        previewHTML += `<div class="preview-item">
            <h4>Student Data: ${data.students.length} records</h4>
            <p>Contains student basic info and course info</p>
        </div>`;
    }
    
    if (data.payments) {
        previewHTML += `<div class="preview-item">
            <h4>Payment Records: ${data.payments.length} records</h4>
            <p>Contains all payment records</p>
        </div>`;
    }
    
    if (data.collections) {
        previewHTML += `<div class="preview-item">
            <h4>Collection Records: ${data.collections.length} records</h4>
            <p>Contains all collection message records</p>
        </div>`;
    }
    
    if (data.settings) {
        previewHTML += `<div class="preview-item">
            <h4>System Settings</h4>
            <p>Contains system configurations</p>
        </div>`;
    }
    
    previewHTML += '</div>';
    
    content.innerHTML = previewHTML;
    preview.style.display = 'block';
}

// 确认导入
function confirmImport() {
    const file = document.getElementById('importFile').files[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            // 导入数据
            if (data.students) {
                localStorage.setItem('students', JSON.stringify(data.students));
            }
            if (data.payments) {
                localStorage.setItem('payments', JSON.stringify(data.payments));
            }
            if (data.collections) {
                localStorage.setItem('collections', JSON.stringify(data.collections));
            }
            if (data.settings) {
                localStorage.setItem('systemSettings', JSON.stringify(data.settings));
            }
            
            showNotification('Data imported successfully!', 'success');
            closeImportModal();
            updateDataStats();
            loadSettings();
            
        } catch (error) {
            alert('Import failed: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// 备份数据
function backupData() {
    const backupData = {
        ...JSON.parse(localStorage.getItem('students') || '[]'),
        ...JSON.parse(localStorage.getItem('payments') || '[]'),
        ...JSON.parse(localStorage.getItem('collections') || '[]'),
        backupDate: new Date().toLocaleString('zh-CN')
    };
    
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `system_backup_${new Date().toLocaleDateString('en-US')}.json`;
    link.click();
    
    showNotification('Data backup successful!', 'success');
}

// 清空所有数据
function clearAllData() {
    if (!confirm('Are you sure you want to clear all data? This operation cannot be undone!')) {
        return;
    }
    
    if (!confirm('Confirm again: This will delete all students, payments, and collection records. Continue?')) {
        return;
    }
    
    localStorage.clear();
    
    showNotification('All data has been cleared!', 'success');
    updateDataStats();
}

// 更新数据统计
function updateDataStats() {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalPayments').textContent = payments.length;
    document.getElementById('totalCollections').textContent = collections.length;
}

// 加载系统信息
function loadSystemInfo() {
    // 浏览器信息
    const browserInfo = getBrowserInfo();
    document.getElementById('browserInfo').textContent = browserInfo;
    
    // 存储空间信息
    updateStorageInfo();
}

// 获取浏览器信息
function getBrowserInfo() {
    const userAgent = navigator.userAgent;
    
    if (userAgent.indexOf('Chrome') > -1) {
        return 'Chrome';
    } else if (userAgent.indexOf('Firefox') > -1) {
        return 'Firefox';
    } else if (userAgent.indexOf('Safari') > -1) {
        return 'Safari';
    } else if (userAgent.indexOf('Edge') > -1) {
        return 'Edge';
    } else {
        return 'Unknown Browser';
    }
}

// 更新存储空间信息
function updateStorageInfo() {
    try {
        const used = JSON.stringify(localStorage).length;
        const usedKB = Math.round(used / 1024);
        const usedMB = (usedKB / 1024).toFixed(2);
        
        document.getElementById('storageInfo').textContent = `${usedKB}KB (${usedMB}MB)`;
    } catch (error) {
        document.getElementById('storageInfo').textContent = 'Unable to calculate';
    }
}


// 清空所有仪表板数据
function clearAllDashboardData() {
    if (!confirm('Are you sure you want to clear all data? This will delete all students, payments, and collection records. This operation cannot be undone!')) {
        return;
    }
    
    if (!confirm('Confirm again: This will clear all data including student information, payment records, collection records, etc. Continue?')) {
        return;
    }
    
    // 清空所有数据
    localStorage.removeItem('students');
    localStorage.removeItem('payments');
    localStorage.removeItem('collections');
    localStorage.removeItem('deletedRecords');
    
    // 清空所有可能的系统数据
    localStorage.removeItem('systemSettings');
    localStorage.removeItem('courseFees');
    localStorage.removeItem('publicHolidays');
    localStorage.removeItem('messageTemplates');
    
    // 重新初始化空数据
    localStorage.setItem('students', JSON.stringify([]));
    localStorage.setItem('payments', JSON.stringify([]));
    localStorage.setItem('collections', JSON.stringify([]));
    localStorage.setItem('deletedRecords', JSON.stringify([]));
    
    // 更新仪表板（如果当前在仪表板页面）
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
    
    // 更新最近活动（如果当前在仪表板页面）
    if (typeof updateRecentActivities === 'function') {
        updateRecentActivities();
    }
    
    // 如果当前在学生管理页面，刷新学生列表
    if (typeof renderStudents === 'function') {
        renderStudents();
    }
    
    showNotification('All data has been cleared! Dashboard data has been reset to 0.', 'success');
    
    console.log('All dashboard data cleared');
}

// 添加设置页面样式
const settingsStyles = `
    .settings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 20px;
    }
    
    .settings-card {
        background: white;
        padding: 25px;
        border-radius: 15px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.1);
        transition: transform 0.3s ease;
    }
    
    .settings-card:hover {
        transform: translateY(-2px);
    }
    
    .settings-header {
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 2px solid #f8f9fa;
    }
    
    .settings-header h3 {
        margin: 0 0 8px 0;
        color: #333;
        font-size: 18px;
    }
    
    .settings-header p {
        margin: 0;
        color: #666;
        font-size: 14px;
    }
    
    .settings-content {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    
    .fee-config {
        display: flex;
        flex-direction: column;
        gap: 15px;
        margin-bottom: 15px;
    }
    
    .fee-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .fee-item label {
        font-weight: 500;
        color: #333;
    }
    
    .fee-item input {
        width: 80px;
        padding: 5px 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        text-align: center;
    }
    
    .holiday-settings {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    
    .holiday-list {
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 15px;
        background: #f8f9fa;
    }
    
    .holiday-list h4 {
        margin: 0 0 15px 0;
        color: #333;
        font-size: 16px;
    }
    
    .holiday-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 12px;
        background: white;
        border-radius: 6px;
        margin-bottom: 8px;
        border: 1px solid #e9ecef;
    }
    
    .holiday-date {
        font-weight: 500;
        color: #333;
    }
    
    .holiday-name {
        color: #666;
        flex: 1;
        margin: 0 10px;
    }
    
    .add-holiday {
        display: flex;
        gap: 10px;
        margin-top: 15px;
    }
    
    .add-holiday input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #ddd;
        border-radius: 6px;
    }
    
    .template-settings {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    
    .template-item {
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 15px;
        background: #f8f9fa;
    }
    
    .template-item h4 {
        margin: 0 0 10px 0;
        color: #333;
        font-size: 16px;
    }
    
    .template-item textarea {
        width: 100%;
        border: 1px solid #ddd;
        border-radius: 6px;
        padding: 10px;
        font-family: inherit;
        resize: vertical;
    }
    
    .data-management {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    
    .data-actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
    }
    
    .data-info {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    }
    
    .data-info p {
        margin: 0 0 10px 0;
        font-weight: 500;
        color: #333;
    }
    
    .data-info ul {
        margin: 0;
        padding-left: 20px;
        color: #666;
    }
    
    .data-info li {
        margin-bottom: 5px;
    }
    
    .system-info {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    
    .info-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #f8f9fa;
    }
    
    .info-item label {
        font-weight: 500;
        color: #333;
    }
    
    .info-item span {
        color: #666;
    }
    
    
    .no-holidays {
        text-align: center;
        color: #666;
        font-style: italic;
        margin: 20px 0;
    }
    
    .import-preview {
        background: #f8f9fa;
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 15px;
        margin-top: 15px;
    }
    
    .import-preview h4 {
        margin: 0 0 10px 0;
        color: #333;
    }
    
    .preview-item {
        padding: 10px;
        background: white;
        border-radius: 6px;
        margin-bottom: 10px;
        border: 1px solid #e9ecef;
    }
    
    .preview-item h4 {
        margin: 0 0 5px 0;
        color: #333;
        font-size: 14px;
    }
    
    .preview-item p {
        margin: 0;
        color: #666;
        font-size: 12px;
    }
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = settingsStyles;
document.head.appendChild(styleSheet);
