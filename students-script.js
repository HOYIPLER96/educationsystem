// Student Management Page Script
let currentStudents = [];
let currentStudent = null;
let isEditMode = false;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    
    // 确保系统启动时是干净的状态，只保留用户导入的数据
    // 不创建任何示例数据
    loadStudents();
    setupEventListeners();
});

// 清空所有学生数据
function clearAllStudentData() {
    console.log('Clearing all student data...');
    
    // 清空localStorage中的所有学生相关数据
    localStorage.removeItem('students');
    localStorage.removeItem('payments');
    localStorage.removeItem('collections');
    localStorage.removeItem('deletedStudents');
    localStorage.removeItem('deletedPayments');
    localStorage.removeItem('deletedCollections');
    
    // 重置当前学生数组
    currentStudents = [];
    currentStudent = null;
    
    console.log('All student data cleared successfully!');
}


// 加载学生数据
function loadStudents() {
    // 只加载用户导入的数据，不创建示例数据
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    
    // 过滤掉可能的示例数据（如果有的话）
    // 只保留用户导入的真实数据
    currentStudents = students.filter(student => {
        // 确保学生数据有有效的姓名和课程信息，并且是用户导入的
        return student.name && student.name.trim() !== '' && 
               student.course && student.course.trim() !== '' &&
               student.isUserImported === true;
    });
    
    // 如果过滤后的数据与原始数据不同，更新localStorage
    if (currentStudents.length !== students.length) {
        localStorage.setItem('students', JSON.stringify(currentStudents));
        console.log('Filtered out invalid student data');
    }
    
    renderStudents();
    
    // 如果没有任何学生数据，显示空状态
    if (currentStudents.length === 0) {
        console.log('No student data found - ready for import');
    } else {
        console.log(`Loaded ${currentStudents.length} student records`);
    }
}


// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    document.getElementById('searchInput').addEventListener('input', filterStudents);
    
    // 状态筛选
    document.getElementById('statusFilter').addEventListener('change', filterStudents);
    
    // 课程类型筛选
    document.getElementById('courseFilter').addEventListener('change', filterStudents);
}

// 筛选学生
function filterStudents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const courseFilter = document.getElementById('courseFilter').value;
    
    let filteredStudents = currentStudents.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm) || 
                            student.course.toLowerCase().includes(searchTerm);
        const matchesStatus = !statusFilter || student.status === statusFilter;
        const matchesCourse = !courseFilter || student.type === courseFilter;
        
        return matchesSearch && matchesStatus && matchesCourse;
    });
    
    renderStudents(filteredStudents);
}

// 渲染学生卡片
function renderStudents(students = currentStudents) {
    const grid = document.getElementById('studentsGrid');
    
    if (students.length === 0) {
        grid.innerHTML = `
            <div class="no-students">
                <div class="no-students-icon">👥</div>
                <h3>No Student Data</h3>
                <p>No students have been added yet. Click "Add Student" to get started.</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = students.map(student => `
        <div class="student-card status-${student.status}" data-student-id="${student.id}">
            <div class="student-header">
                <div class="student-name">${student.name}</div>
                <div class="student-status">${getStatusText(student.status)}</div>
            </div>
            <div class="student-info">
                <div class="student-info-item">
                    <span>Course:</span>
                    <strong>${student.course}</strong>
                </div>
                <div class="student-info-item">
                    <span>Monthly Lessons:</span>
                    <strong>${student.lessons} lessons</strong>
                </div>
                <div class="student-info-item">
                    <span>Amount Due:</span>
                    <strong>RM${student.amount}</strong>
                </div>
                <div class="student-info-item">
                    <span>Last Contact:</span>
                    <strong>${student.lastContact}</strong>
                </div>
            </div>
            <div class="student-actions">
                <button class="btn btn-info" onclick="showStudentDetail(${student.id})">
                    📋 Details
                </button>
                <button class="btn btn-primary" onclick="sendMessage(${student.id})">
                    📱 Send Message
                </button>
                <button class="btn btn-success" onclick="recordPayment(${student.id})">
                    ✅ Record Payment
                </button>
            </div>
        </div>
    `).join('');
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        'completed': '✅ Completed',
        'pending': '⏰ Pending',
        'collecting': '🟡 Collecting',
        'overdue': '🔴 Overdue'
    };
    return statusMap[status] || status;
}

// 显示学生详情
function showStudentDetail(studentId) {
    currentStudent = currentStudents.find(s => s.id === studentId);
    if (!currentStudent) return;
    
    // 重置编辑模式
    isEditMode = false;
    document.getElementById('editToggleBtn').textContent = '✏️ Edit';
    
    document.getElementById('modalTitle').textContent = `${currentStudent.name} - Details`;
    renderStudentDetail();
    loadCollectionHistory(studentId);
    document.getElementById('studentDetailModal').style.display = 'block';
}

// 渲染学生详情（支持编辑模式）
function renderStudentDetail() {
    if (isEditMode) {
        // 编辑模式
        document.getElementById('studentDetailContent').innerHTML = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Name:</label>
                        <input type="text" id="editName" value="${currentStudent.name}" class="edit-input">
                    </div>
                    <div class="detail-item">
                        <label>Course:</label>
                        <input type="text" id="editCourse" value="${currentStudent.course}" class="edit-input">
                    </div>
                    <div class="detail-item">
                        <label>Course Type:</label>
                        <select id="editType" class="edit-select">
                            <option value="one-on-one" ${currentStudent.type === 'one-on-one' ? 'selected' : ''}>One-on-One</option>
                            <option value="small-class" ${currentStudent.type === 'small-class' ? 'selected' : ''}>Small Class</option>
                            <option value="large-class" ${currentStudent.type === 'large-class' ? 'selected' : ''}>Large Class</option>
                        </select>
                    </div>
                    <div class="detail-item">
                        <label>Phone Number:</label>
                        <input type="tel" id="editPhone" value="${currentStudent.phone}" class="edit-input">
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Fee Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Monthly Lessons:</label>
                        <input type="number" id="editLessons" value="${currentStudent.lessons}" min="1" class="edit-input">
                    </div>
                    <div class="detail-item">
                        <label>Amount Due (RM):</label>
                        <input type="number" id="editAmount" value="${currentStudent.amount}" min="0" step="0.01" class="edit-input">
                    </div>
                    <div class="detail-item">
                        <label>Payment Status:</label>
                        <select id="editStatus" class="edit-select">
                            <option value="pending" ${currentStudent.status === 'pending' ? 'selected' : ''}>⏰ Pending</option>
                            <option value="collecting" ${currentStudent.status === 'collecting' ? 'selected' : ''}>🟡 Collecting</option>
                            <option value="completed" ${currentStudent.status === 'completed' ? 'selected' : ''}>✅ Completed</option>
                            <option value="overdue" ${currentStudent.status === 'overdue' ? 'selected' : ''}>🔴 Overdue</option>
                        </select>
                    </div>
                    <div class="detail-item">
                        <label>Last Contact:</label>
                        <input type="date" id="editLastContact" value="${currentStudent.lastContact}" class="edit-input">
                    </div>
                </div>
            </div>
        `;
    } else {
        // View mode
        document.getElementById('studentDetailContent').innerHTML = `
            <div class="detail-section">
                <h4>Basic Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Name:</label>
                        <span>${currentStudent.name}</span>
                    </div>
                    <div class="detail-item">
                        <label>Course:</label>
                        <span>${currentStudent.course}</span>
                    </div>
                    <div class="detail-item">
                        <label>Course Type:</label>
                        <span>${getCourseTypeText(currentStudent.type)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Phone Number:</label>
                        <span>${currentStudent.phone}</span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Fee Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Monthly Lessons:</label>
                        <span>${currentStudent.lessons} lessons</span>
                    </div>
                    <div class="detail-item">
                        <label>Amount Due:</label>
                        <span>RM${currentStudent.amount}</span>
                    </div>
                    <div class="detail-item">
                        <label>Payment Status:</label>
                        <span class="status-badge status-${currentStudent.status}">${getStatusText(currentStudent.status)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Last Contact:</label>
                        <span>${currentStudent.lastContact}</span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Collection Records</h4>
                <div class="collection-history" id="collectionHistory">
                    <!-- Collection records will be generated by JavaScript -->
                </div>
            </div>
        `;
    }
}

// 切换编辑模式
function toggleEditMode() {
    isEditMode = !isEditMode;
    
    if (isEditMode) {
        document.getElementById('editToggleBtn').textContent = '💾 Save';
        renderStudentDetail();
    } else {
        // 保存编辑
        saveStudentEdit();
    }
}

// 保存学生编辑
function saveStudentEdit() {
    const name = document.getElementById('editName').value.trim();
    const course = document.getElementById('editCourse').value.trim();
    const type = document.getElementById('editType').value;
    const lessons = parseInt(document.getElementById('editLessons').value);
    const amount = parseFloat(document.getElementById('editAmount').value);
    const phone = document.getElementById('editPhone').value.trim();
    const status = document.getElementById('editStatus').value;
    const lastContact = document.getElementById('editLastContact').value;

    // 验证必填字段
    if (!name || !course || !type || !lessons || !amount || !phone) {
        alert('Please fill in all required fields!');
        return;
    }

    // 验证金额
    if (amount <= 0) {
        alert('Amount must be greater than 0!');
        return;
    }

    // 验证课时数
    if (lessons <= 0) {
        alert('Number of lessons must be greater than 0!');
        return;
    }

    // 更新学生信息
    currentStudent.name = name;
    currentStudent.course = course;
    currentStudent.type = type;
    currentStudent.lessons = lessons;
    currentStudent.amount = amount;
    currentStudent.phone = phone;
    currentStudent.status = status;
    currentStudent.lastContact = lastContact;

    // 更新学生列表
    const studentIndex = currentStudents.findIndex(s => s.id === currentStudent.id);
    if (studentIndex !== -1) {
        currentStudents[studentIndex] = currentStudent;
        localStorage.setItem('students', JSON.stringify(currentStudents));
    }

    // 显示成功消息
    showNotification(`学生 ${name} 的信息已更新！`, 'success');

    // 退出编辑模式
    isEditMode = false;
    document.getElementById('editToggleBtn').textContent = '✏️ 编辑';
    
    // 重新渲染详情
    renderStudentDetail();
    
    // 刷新学生列表
    renderStudents();
    
    // 更新仪表板
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
}

// 确认删除学生
function confirmDeleteStudent() {
    if (!currentStudent) return;
    
    document.getElementById('deleteStudentName').textContent = currentStudent.name;
    document.getElementById('deleteStudentModal').style.display = 'block';
}

// 关闭删除学生弹窗
function closeDeleteStudentModal() {
    document.getElementById('deleteStudentModal').style.display = 'none';
    // 清空表单
    document.getElementById('deleteReason').value = 'Wrong Information';
}

// 删除学生
function deleteStudent() {
    if (!currentStudent) return;
    
    const deleteReason = document.getElementById('deleteReason').value;
    
    // 创建删除记录
    const deleteRecord = {
        id: Date.now(),
        type: 'student',
        studentId: currentStudent.id,
        studentName: currentStudent.name,
        deleteReason: deleteReason,
        deletedAt: new Date().toLocaleString('en-US'),
        timestamp: Date.now(),
        permanentlyDeleted: false
    };
    
    // 保存到已删除记录
    const deletedRecords = JSON.parse(localStorage.getItem('deletedRecords') || '[]');
    deletedRecords.push(deleteRecord);
    localStorage.setItem('deletedRecords', JSON.stringify(deletedRecords));
    
    // 从学生列表中删除
    currentStudents = currentStudents.filter(s => s.id !== currentStudent.id);
    localStorage.setItem('students', JSON.stringify(currentStudents));
    
    // 删除相关的缴费记录
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const updatedPayments = payments.filter(p => p.studentId !== currentStudent.id);
    localStorage.setItem('payments', JSON.stringify(updatedPayments));
    
    // 删除相关的催收记录
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const updatedCollections = collections.filter(c => c.studentId !== currentStudent.id);
    localStorage.setItem('collections', JSON.stringify(updatedCollections));
    
    // 显示成功消息
    showNotification(`学生 ${currentStudent.name} 的记录已删除！`, 'success');
    
    // 关闭所有弹窗
    closeDeleteStudentModal();
    closeStudentDetail();
    
    // 刷新学生列表
    renderStudents();
    
    // 更新仪表板
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
    
    // 更新最近活动
    if (typeof updateRecentActivities === 'function') {
        updateRecentActivities();
    }
}

// 获取课程类型文本
function getCourseTypeText(type) {
    const typeMap = {
        'one-on-one': 'One-on-One',
        'small-class': 'Small Class',
        'large-class': 'Large Class'
    };
    return typeMap[type] || type;
}

// 加载催收记录
function loadCollectionHistory(studentId) {
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    const studentCollections = collections.filter(c => c.studentId === studentId);
    
    const historyElement = document.getElementById('collectionHistory');
    if (studentCollections.length === 0) {
        historyElement.innerHTML = '<p class="no-data">暂无催收记录</p>';
    } else {
        historyElement.innerHTML = studentCollections.map(collection => `
            <div class="collection-item">
                <div class="collection-header">
                    <span class="collection-date">${collection.date}</span>
                    <span class="collection-type">${getTemplateText(collection.template)}</span>
                </div>
                <div class="collection-message">${collection.message}</div>
                <div class="collection-status">${collection.status === 'sent' ? '✅ 已发送' : '⏰ 待发送'}</div>
            </div>
        `).join('');
    }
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

// 关闭学生详情
function closeStudentDetail() {
    document.getElementById('studentDetailModal').style.display = 'none';
}

// 发送消息
function sendMessage(studentId) {
    currentStudent = currentStudents.find(s => s.id === studentId);
    if (!currentStudent) return;
    
    // 关闭详情弹窗
    closeStudentDetail();
    
    // 显示学生信息预览
    document.getElementById('studentInfoPreview').innerHTML = `
        <strong>${currentStudent.name}</strong> - ${currentStudent.course}<br>
        ${currentStudent.lessons} lessons this month, Amount due: RM${currentStudent.amount}
    `;
    
    // 生成消息预览
    generateMessagePreview('friendly');
    
    document.getElementById('messageModal').style.display = 'block';
}

// 生成消息预览
function generateMessagePreview(template) {
    const templates = {
        friendly: `Dear ${currentStudent.name}'s Parent,

Good day! 

${currentStudent.name} has attended ${currentStudent.lessons} lessons for ${currentStudent.course} this month. The total fee is RM${currentStudent.amount}.

Please complete the payment at your convenience. Thank you for your cooperation!

If you have any questions, please contact us at: +60-12-345-6789

Best regards,
Education Center`,
        
        formal: `Dear ${currentStudent.name}'s Parent,

We hope this message finds you well.

This is a reminder that the payment for ${currentStudent.name}'s ${currentStudent.course} course (RM${currentStudent.amount}) is still pending.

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

Dear ${currentStudent.name}'s Parent,

This is an urgent reminder that the payment for ${currentStudent.name}'s ${currentStudent.course} course (RM${currentStudent.amount}) is overdue.

Please complete the payment immediately to avoid any impact on future class arrangements.

Please contact us today at: +60-12-345-6789

Thank you for your immediate attention.

Best regards,
Education Center`
    };
    
    document.getElementById('messagePreview').value = templates[template];
}

// 复制消息
function copyMessage() {
    const messageText = document.getElementById('messagePreview').value;
    navigator.clipboard.writeText(messageText).then(() => {
        showNotification('Message copied to clipboard!', 'success');
        
        // 记录催收
        recordCollection('copied');
    });
}

// 打开WhatsApp
function openWhatsApp() {
    const messageText = document.getElementById('messagePreview').value;
    const phoneNumber = currentStudent.phone.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/60${phoneNumber}?text=${encodeURIComponent(messageText)}`;
    
    window.open(whatsappUrl, '_blank');
    
    // 记录催收
    recordCollection('sent');
    
    showNotification('WhatsApp opened!', 'success');
}

// 记录催收
function recordCollection(action) {
    const template = document.querySelector('input[name="messageTemplate"]:checked').value;
    const message = document.getElementById('messagePreview').value;
    
    const collection = {
        id: Date.now(),
        studentId: currentStudent.id,
        studentName: currentStudent.name,
        template: template,
        message: message,
        date: new Date().toLocaleString('en-US'),
        status: action,
        timestamp: Date.now()
    };
    
    let collections = JSON.parse(localStorage.getItem('collections') || '[]');
    collections.push(collection);
    localStorage.setItem('collections', JSON.stringify(collections));
    
    // 更新仪表板
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
    
    closeMessageModal();
}

// 关闭消息弹窗
function closeMessageModal() {
    document.getElementById('messageModal').style.display = 'none';
}

// 记录收款
function recordPayment(studentId) {
    currentStudent = currentStudents.find(s => s.id === studentId);
    if (!currentStudent) return;
    
    document.getElementById('paymentStudentInfo').innerHTML = `
        <strong>${currentStudent.name}</strong> - ${currentStudent.course}<br>
        ${currentStudent.lessons} lessons this month, Amount due: RM${currentStudent.amount}
    `;
    
    document.getElementById('expectedAmount').value = currentStudent.amount;
    document.getElementById('actualAmount').value = currentStudent.amount;
    
    document.getElementById('paymentModal').style.display = 'block';
}

// 确认收款
function confirmPayment() {
    const actualAmount = parseFloat(document.getElementById('actualAmount').value);
    const method = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (!actualAmount) {
        alert('Please enter payment amount');
        return;
    }
    
    // 记录收款
    const payment = {
        id: Date.now(),
        studentId: currentStudent.id,
        studentName: currentStudent.name,
        amount: actualAmount,
        method: method,
        date: new Date().toLocaleString('en-US'),
        timestamp: Date.now()
    };
    
    let payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    // 更新学生状态
    currentStudent.status = 'completed';
    localStorage.setItem('students', JSON.stringify(currentStudents));
    
    showNotification('Payment record saved!', 'success');
    closePaymentModal();
    renderStudents();
    
    // 更新仪表板
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
}

// 关闭收款弹窗
function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}


// 导出数据
function exportData() {
    if (currentStudents.length === 0) {
        showNotification('No student data to export!', 'warning');
        return;
    }
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    // 准备学生数据
    const studentData = currentStudents.map(student => ({
        'Student ID': student.id,
        'Name': student.name,
        'Course': student.course,
        'Course Type': getCourseTypeText(student.type),
        'Phone Number': student.phone,
        'Monthly Lessons': student.lessons,
        'Amount Due (RM)': student.amount,
        'Payment Status': getStatusText(student.status),
        'Last Contact': student.lastContact
    }));
    
    // 创建工作表
    const studentSheet = XLSX.utils.json_to_sheet(studentData);
    XLSX.utils.book_append_sheet(workbook, studentSheet, 'Students');
    
    // 如果有付款记录，添加付款记录表
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    if (payments.length > 0) {
        const paymentData = payments.map(payment => ({
            'Payment ID': payment.id,
            'Student ID': payment.studentId,
            'Student Name': payment.studentName,
            'Amount (RM)': payment.amount,
            'Payment Method': payment.method,
            'Payment Date': payment.date
        }));
        
        const paymentSheet = XLSX.utils.json_to_sheet(paymentData);
        XLSX.utils.book_append_sheet(workbook, paymentSheet, 'Payments');
    }
    
    // 如果有催收记录，添加催收记录表
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    if (collections.length > 0) {
        const collectionData = collections.map(collection => ({
            'Collection ID': collection.id,
            'Student ID': collection.studentId,
            'Student Name': collection.studentName,
            'Template Used': collection.template,
            'Message': collection.message,
            'Collection Date': collection.date,
            'Status': collection.status
        }));
        
        const collectionSheet = XLSX.utils.json_to_sheet(collectionData);
        XLSX.utils.book_append_sheet(workbook, collectionSheet, 'Collections');
    }
    
    // 导出Excel文件
    const fileName = `Student_Records_${new Date().toLocaleDateString('en-US').replace(/\//g, '-')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    showNotification('Student records exported to Excel successfully!', 'success');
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
    const isExcel = /\.xlsx$|\.xls$/i.test(file.name);
    if (isExcel) {
        // 读取Excel
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
                const parsed = convertExcelToStudents(json);
                showImportPreview({ students: parsed });
                document.getElementById('confirmImportBtn').disabled = false;
                // 临时存储在 window 以便确认时复用
                window.__excelParsedStudents = parsed;
            } catch (error) {
                alert('Excel parsing failed: ' + error.message);
            }
        };
        reader.readAsArrayBuffer(file);
    } else {
        // 读取JSON
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                let data = JSON.parse(e.target.result);
                // 兼容：如果顶层就是学生数组，则包装为 { students: [...] }
                if (Array.isArray(data)) {
                    data = { students: data };
                }
                showImportPreview(data);
                document.getElementById('confirmImportBtn').disabled = false;
                window.__jsonImportData = data;
            } catch (error) {
                alert('File format error, please select a valid JSON or Excel file');
            }
        };
        reader.readAsText(file);
    }
}

// 显示导入预览
function showImportPreview(data) {
    const preview = document.getElementById('importPreview');
    const content = document.getElementById('previewContent');
    
    let previewHTML = '<div class="import-preview-content">';
    
    if (data.students) {
        previewHTML += `<div class="preview-item">
            <h4>Student Data: ${data.students.length} records</h4>
            <p>Will replace existing student data</p>
        </div>`;
    }
    
    if (data.payments) {
        previewHTML += `<div class="preview-item">
            <h4>Payment Records: ${data.payments.length} records</h4>
            <p>Will merge with existing payment records</p>
        </div>`;
    }
    
    if (data.collections) {
        previewHTML += `<div class="preview-item">
            <h4>Collection Records: ${data.collections.length} records</h4>
            <p>Will merge with existing collection records</p>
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
    
    if (/\.xlsx$|\.xls$/i.test(file.name)) {
        // 使用已解析的 Excel 数据
        const students = window.__excelParsedStudents || [];
        if (students.length === 0) {
            alert('No Excel data detected');
            return;
        }
        // 为导入的学生数据添加导入标识
        const importedStudents = students.map(student => ({
            ...student,
            importedAt: new Date().toISOString(),
            isUserImported: true
        }));
        
        currentStudents = importedStudents;
        localStorage.setItem('students', JSON.stringify(currentStudents));
        showNotification('Excel data imported successfully!', 'success');
        closeImportModal();
        renderStudents();
        return;
    }
    
    // 使用之前解析的 JSON 数据
    const data = window.__jsonImportData;
    if (!data) {
        alert('No import data detected');
        return;
    }
    // 统计导入数量
    let importedStudents = 0, importedPayments = 0, importedCollections = 0;
    // 导入学生数据
    if (data.students && Array.isArray(data.students)) {
        // 为导入的学生数据添加导入标识
        const importedStudentsData = data.students.map(student => ({
            ...student,
            importedAt: new Date().toISOString(),
            isUserImported: true
        }));
        
        currentStudents = importedStudentsData;
        localStorage.setItem('students', JSON.stringify(currentStudents));
        importedStudents = data.students.length;
    }
    // 合并收款记录
    if (data.payments && Array.isArray(data.payments)) {
        const existingPayments = JSON.parse(localStorage.getItem('payments') || '[]');
        const newPayments = [...existingPayments, ...data.payments];
        localStorage.setItem('payments', JSON.stringify(newPayments));
        importedPayments = data.payments.length;
    }
    // 合并催收记录
    if (data.collections && Array.isArray(data.collections)) {
        const existingCollections = JSON.parse(localStorage.getItem('collections') || '[]');
        const newCollections = [...existingCollections, ...data.collections];
        localStorage.setItem('collections', JSON.stringify(newCollections));
        importedCollections = data.collections.length;
    }
    showNotification(`Import completed: ${importedStudents} students, ${importedPayments} payments, ${importedCollections} collections.`, 'success');
    closeImportModal();
    renderStudents();
}

// Excel列 -> 学生对象转换
function convertExcelToStudents(rows) {
    // 支持中英文列名：姓名/Name、课程/Course、类型/Type、课时/Lessons、金额/Amount、状态/Status、最后联系/Last Contact、电话/Phone
    return rows.map((r, idx) => ({
        id: Date.now() + idx,
        name: r['姓名'] || r['Name'] || r['name'] || '',
        course: r['课程'] || r['Course'] || r['course'] || '',
        type: normalizeType(r['类型'] || r['Type'] || r['type'] || ''),
        lessons: Number(r['课时'] || r['Lessons'] || r['lessons'] || 0),
        amount: Number(r['金额'] || r['Amount'] || r['amount'] || 0),
        status: normalizeStatus(r['状态'] || r['Status'] || r['status'] || 'pending'),
        lastContact: r['最后联系'] || r['Last Contact'] || r['lastContact'] || '',
        phone: String(r['电话'] || r['Phone'] || r['phone'] || '')
    }));
}

function normalizeType(val) {
    if (/一对一|one/i.test(val)) return 'one-on-one';
    if (/小班|small/i.test(val)) return 'small-class';
    if (/大班|large/i.test(val)) return 'large-class';
    return 'one-on-one';
}

function normalizeStatus(val) {
    if (/完成|已收|completed/i.test(val)) return 'completed';
    if (/逾期|overdue/i.test(val)) return 'overdue';
    if (/催收|collect/i.test(val)) return 'collecting';
    return 'pending';
}

// 下载Excel模板
function downloadTemplate() {
    const headers = [
        ['Name','Course','Type(one-on-one/small-class/large-class)','Lessons','Amount','Status(completed/pending/collecting/overdue)','Last Contact','Phone']
    ];
    const ws = XLSX.utils.aoa_to_sheet(headers);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Student Template');
    XLSX.writeFile(wb, `Student_Template.xlsx`);
}

// 显示添加学生弹窗
function showAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'block';
    // 设置默认的最后联系日期为今天
    document.getElementById('newStudentLastContact').value = new Date().toISOString().split('T')[0];
}

// 关闭添加学生弹窗
function closeAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'none';
    // 清空表单
    document.getElementById('addStudentModal').querySelectorAll('input, select, textarea').forEach(element => {
        if (element.type === 'date') {
            element.value = '';
        } else if (element.type === 'checkbox' || element.type === 'radio') {
            element.checked = false;
        } else {
            element.value = '';
        }
    });
}

// 添加新学生
function addNewStudent() {
    const name = document.getElementById('newStudentName').value.trim();
    const course = document.getElementById('newStudentCourse').value.trim();
    const type = document.getElementById('newStudentType').value;
    const lessons = parseInt(document.getElementById('newStudentLessons').value);
    const amount = parseFloat(document.getElementById('newStudentAmount').value);
    const phone = document.getElementById('newStudentPhone').value.trim();
    const status = document.getElementById('newStudentStatus').value;
    const lastContact = document.getElementById('newStudentLastContact').value;

    // 验证必填字段
    if (!name || !course || !type || !lessons || !amount || !phone) {
        alert('Please fill in all required fields!');
        return;
    }

    // 验证金额
    if (amount <= 0) {
        alert('Amount must be greater than 0!');
        return;
    }

    // 验证课时数
    if (lessons <= 0) {
        alert('Number of lessons must be greater than 0!');
        return;
    }

    // 创建新学生对象
    const newStudent = {
        id: Date.now(), // 使用时间戳作为ID
        name: name,
        course: course,
        type: type,
        lessons: lessons,
        amount: amount,
        phone: phone,
        status: status,
        lastContact: lastContact || new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        isUserImported: true // 标记为用户创建的数据
    };

    // 添加到学生列表
    currentStudents.push(newStudent);
    localStorage.setItem('students', JSON.stringify(currentStudents));

    // 显示成功消息
    showNotification(`Student ${name} added successfully!`, 'success');

    // 关闭弹窗并刷新列表
    closeAddStudentModal();
    renderStudents();
    
    // 更新仪表板
    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
}

// 一键导入示例数据
function importSampleData() {
    const sample = {
        students: [
            { id: 101, name: '张小华', course: '一对一数学', type: 'one-on-one', lessons: 8, amount: 480, status: 'pending', lastContact: '2025-10-10', phone: '13800138001' },
            { id: 102, name: '李小明', course: '小班英语', type: 'small-class', lessons: 12, amount: 360, status: 'collecting', lastContact: '2025-10-12', phone: '13800138002' }
        ],
        payments: [
            { id: Date.now(), studentId: 101, studentName: '张小华', amount: 200, method: 'bank', note: '部分缴费', date: new Date().toLocaleString('zh-CN'), timestamp: Date.now() }
        ],
        collections: [
            { id: Date.now()+1, studentId: 102, studentName: '李小明', template: 'friendly', message: '测试催收消息', date: new Date().toLocaleString('zh-CN'), status: 'sent', timestamp: Date.now()+1 }
        ]
    };
    localStorage.setItem('students', JSON.stringify(sample.students));
    localStorage.setItem('payments', JSON.stringify(sample.payments));
    localStorage.setItem('collections', JSON.stringify(sample.collections));
    showNotification('已导入示例数据！', 'success');
    renderStudents();
}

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
    if (pageHeader) pageHeader.textContent = 'Student Management';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = 'Manage student information and collection status';
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '📊 导出数据') button.textContent = '📊 Export Data';
        else if (text === '📥 导入数据') button.textContent = '📥 Import Data';
        else if (text === '⬇️ 下载Excel模板') button.textContent = '⬇️ Download Excel Template';
        else if (text === '✨ 一键导入示例数据') button.textContent = '✨ Import Sample Data';
    });
    
    // 更新筛选器文本
    const filterLabels = document.querySelectorAll('label');
    filterLabels.forEach(label => {
        const text = label.textContent;
        if (text === '状态筛选') label.textContent = 'Status Filter';
        else if (text === '课程类型') label.textContent = 'Course Type';
        else if (text === '搜索学生') label.textContent = 'Search Students';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === '全部状态') option.textContent = 'All Status';
        else if (text === '已完成') option.textContent = 'Completed';
        else if (text === '待催收') option.textContent = 'Pending';
        else if (text === '催收中') option.textContent = 'Collecting';
        else if (text === '已逾期') option.textContent = 'Overdue';
        else if (text === '全部类型') option.textContent = 'All Types';
        else if (text === '一对一') option.textContent = 'One-on-One';
        else if (text === '小班') option.textContent = 'Small Class';
        else if (text === '大班') option.textContent = 'Large Class';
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
    if (pageHeader) pageHeader.textContent = '学生管理';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = '管理学生信息和催收状态';
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '📊 Export Data') button.textContent = '📊 导出数据';
        else if (text === '📥 Import Data') button.textContent = '📥 导入数据';
        else if (text === '⬇️ Download Excel Template') button.textContent = '⬇️ 下载Excel模板';
        else if (text === '✨ Import Sample Data') button.textContent = '✨ 一键导入示例数据';
    });
    
    // 更新筛选器文本
    const filterLabels = document.querySelectorAll('label');
    filterLabels.forEach(label => {
        const text = label.textContent;
        if (text === 'Status Filter') label.textContent = '状态筛选';
        else if (text === 'Course Type') label.textContent = '课程类型';
        else if (text === 'Search Students') label.textContent = '搜索学生';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === 'All Status') option.textContent = '全部状态';
        else if (text === 'Completed') option.textContent = '已完成';
        else if (text === 'Pending') option.textContent = '待催收';
        else if (text === 'Collecting') option.textContent = '催收中';
        else if (text === 'Overdue') option.textContent = '已逾期';
        else if (text === 'All Types') option.textContent = '全部类型';
        else if (text === 'One-on-One') option.textContent = '一对一';
        else if (text === 'Small Class') option.textContent = '小班';
        else if (text === 'Large Class') option.textContent = '大班';
    });
}

// 监听消息模板变化
document.addEventListener('change', function(e) {
    if (e.target.name === 'messageTemplate' && currentStudent) {
        generateMessagePreview(e.target.value);
    }
});

// 添加详情页面样式
const detailStyles = `
    .detail-section {
        margin-bottom: 25px;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 10px;
    }
    
    .detail-section h4 {
        margin-bottom: 15px;
        color: #333;
        border-bottom: 2px solid #667eea;
        padding-bottom: 5px;
    }
    
    .detail-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
    }
    
    .detail-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: white;
        border-radius: 8px;
        border-left: 4px solid #667eea;
    }
    
    .detail-item label {
        font-weight: 500;
        color: #666;
    }
    
    .status-badge {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .collection-history {
        max-height: 200px;
        overflow-y: auto;
    }
    
    .collection-item {
        padding: 15px;
        background: white;
        border-radius: 8px;
        margin-bottom: 10px;
        border-left: 4px solid #667eea;
    }
    
    .collection-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
    }
    
    .collection-date {
        color: #666;
        font-size: 12px;
    }
    
    .collection-type {
        background: #e9ecef;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 11px;
    }
    
    .collection-message {
        margin-bottom: 10px;
        white-space: pre-line;
        font-size: 14px;
        line-height: 1.5;
    }
    
    .collection-status {
        color: #666;
        font-size: 12px;
    }
    
    .no-data {
        text-align: center;
        color: #666;
        padding: 20px;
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
styleSheet.textContent = detailStyles;
document.head.appendChild(styleSheet);
