// 系统主脚本文件
// 检查登录状态
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = './login.html';
    }
}

// 应用语言设置到当前页面
function applyLanguageToPage() {
    const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    const language = settings.language || 'zh-CN';
    
    console.log('Applying language:', language); // 调试信息
    console.log('Current page:', window.location.pathname);
    console.log('Available functions:', {
        switchToEnglish: typeof switchToEnglish,
        switchToChinese: typeof switchToChinese
    });
    
    // 根据当前页面调用对应的语言切换函数
    const currentPage = window.location.pathname;
    
    if (language === 'en-US') {
        // 调用英文切换函数（如果存在）
        if (typeof switchToEnglish === 'function') {
            console.log('Calling switchToEnglish() for page:', currentPage);
            switchToEnglish();
        } else {
            console.log('switchToEnglish function not found for page:', currentPage);
            // 如果页面特定的函数不存在，使用通用函数
            applyGenericEnglish();
        }
    } else {
        // 调用中文切换函数（如果存在）
        if (typeof switchToChinese === 'function') {
            console.log('Calling switchToChinese() for page:', currentPage);
            switchToChinese();
        } else {
            console.log('switchToChinese function not found for page:', currentPage);
            // 如果页面特定的函数不存在，使用通用函数
            applyGenericChinese();
        }
    }
}

// 通用英文切换函数
function applyGenericEnglish() {
    console.log('Applying generic English translation');
    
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
    if (pageHeader) {
        const currentText = pageHeader.textContent;
        if (currentText.includes('仪表板')) pageHeader.textContent = '🏠 Dashboard';
        else if (currentText.includes('学生管理')) pageHeader.textContent = '👥 Student Management';
        else if (currentText.includes('催收记录')) pageHeader.textContent = '💬 Collection Records';
        else if (currentText.includes('收款记录')) pageHeader.textContent = '📋 Payment Records';
        else if (currentText.includes('系统设置')) pageHeader.textContent = '⚙️ Settings';
    }
}

// 通用中文切换函数
function applyGenericChinese() {
    console.log('Applying generic Chinese translation');
    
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
    if (pageHeader) {
        const currentText = pageHeader.textContent;
        if (currentText.includes('Dashboard')) pageHeader.textContent = '🏠 仪表板';
        else if (currentText.includes('Student Management')) pageHeader.textContent = '👥 学生管理';
        else if (currentText.includes('Collection Records')) pageHeader.textContent = '💬 催收记录';
        else if (currentText.includes('Payment Records')) pageHeader.textContent = '📋 收款记录';
        else if (currentText.includes('Settings')) pageHeader.textContent = '⚙️ 系统设置';
    }
}

// 全局语言切换函数
function switchGlobalLanguage(language) {
    // 保存语言设置
    const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    settings.language = language;
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    
    // 应用语言到当前页面
    applyLanguageToPage();
    
    // 显示通知
    if (language === 'en-US') {
        showNotification('Language switched to English. All pages will use English interface.', 'success');
    } else {
        showNotification('语言已切换到中文。所有页面将使用中文界面。', 'success');
    }
}

// 仪表板页面的英文切换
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
    if (pageHeader) pageHeader.textContent = 'Dashboard';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = 'Real-time collection management overview';
    
    // 更新统计卡片标题
    const statTitles = document.querySelectorAll('.stat-title');
    statTitles.forEach((title, index) => {
        const titles = ['Total Students', 'Total Amount', 'Collection Progress', 'Pending Collections'];
        if (titles[index]) title.textContent = titles[index];
    });
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === '快速收款') button.textContent = 'Quick Payment';
        else if (text === '取消') button.textContent = 'Cancel';
        else if (text === '确认收款') button.textContent = 'Confirm Payment';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === '选择学生') label.textContent = 'Select Student';
        else if (text === '收款金额') label.textContent = 'Payment Amount';
        else if (text === '收款方式') label.textContent = 'Payment Method';
        else if (text === '备注说明') label.textContent = 'Notes';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === '银行转账') option.textContent = 'Bank Transfer';
        else if (text === '现金') option.textContent = 'Cash';
        else if (text === '在线支付') option.textContent = 'Online Payment';
    });
    
    // 更新最近活动标题
    const activityTitle = document.querySelector('.recent-activities h2');
    if (activityTitle) activityTitle.textContent = '📈 Recent Activities';
    
    const noActivity = document.querySelector('.no-activity p');
    if (noActivity) noActivity.textContent = 'No recent activity records';
    
    const noActivitySub = document.querySelector('.no-activity small');
    if (noActivitySub) noActivitySub.textContent = 'System will automatically record your operations';
}

// 仪表板页面的中文切换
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
    if (pageHeader) pageHeader.textContent = '仪表板';
    
    const pageSubtitle = document.querySelector('.page-header p');
    if (pageSubtitle) pageSubtitle.textContent = '实时催款管理概览';
    
    // 更新统计卡片标题
    const statTitles = document.querySelectorAll('.stat-title');
    statTitles.forEach((title, index) => {
        const titles = ['总学生数', '总金额', '催收进度', '待催收'];
        if (titles[index]) title.textContent = titles[index];
    });
    
    // 更新按钮文本
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        const text = button.textContent;
        if (text === 'Quick Payment') button.textContent = '快速收款';
        else if (text === 'Cancel') button.textContent = '取消';
        else if (text === 'Confirm Payment') button.textContent = '确认收款';
    });
    
    // 更新表单标签
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const text = label.textContent;
        if (text === 'Select Student') label.textContent = '选择学生';
        else if (text === 'Payment Amount') label.textContent = '收款金额';
        else if (text === 'Payment Method') label.textContent = '收款方式';
        else if (text === 'Notes') label.textContent = '备注说明';
    });
    
    // 更新选项文本
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        const text = option.textContent;
        if (text === 'Bank Transfer') option.textContent = '银行转账';
        else if (text === 'Cash') option.textContent = '现金';
        else if (text === 'Online Payment') option.textContent = '在线支付';
    });
    
    // 更新最近活动标题
    const activityTitle = document.querySelector('.recent-activities h2');
    if (activityTitle) activityTitle.textContent = '📈 最近活动';
    
    const noActivity = document.querySelector('.no-activity p');
    if (noActivity) noActivity.textContent = '暂无最近活动记录';
    
    const noActivitySub = document.querySelector('.no-activity small');
    if (noActivitySub) noActivitySub.textContent = '系统将自动记录您的操作';
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        localStorage.removeItem('isLoggedIn');
        window.location.href = './login.html';
    }
}

// 显示收款弹窗
function showPaymentModal() {
    document.getElementById('paymentModal').style.display = 'block';
}

// 关闭收款弹窗
function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
    // 重置表单
    document.getElementById('studentSelect').value = '';
    document.getElementById('paymentAmount').value = '';
    document.getElementById('paymentNote').value = '';
    document.querySelector('input[name="paymentMethod"][value="bank"]').checked = true;
}

// 确认收款
function confirmPayment() {
    const student = document.getElementById('studentSelect').value;
    const amount = document.getElementById('paymentAmount').value;
    const method = document.querySelector('input[name="paymentMethod"]:checked').value;
    const note = document.getElementById('paymentNote').value;
    
    if (!student || !amount) {
        alert('请填写完整信息');
        return;
    }
    
    // 模拟收款记录
    const paymentRecord = {
        id: Date.now(),
        student: student,
        amount: parseFloat(amount),
        method: method,
        note: note,
        date: new Date().toLocaleString('zh-CN'),
        timestamp: Date.now()
    };
    
    // 保存到本地存储
    let payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push(paymentRecord);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    // 显示成功消息
    showNotification('收款记录已保存！', 'success');
    
    // 关闭弹窗并刷新数据
    closePaymentModal();
    updateDashboard();
}

// 更新仪表板数据
function updateDashboard() {
    // 获取所有数据
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    // 计算统计数据
    const totalStudents = students.length;
    const totalAmount = students.reduce((sum, student) => sum + (student.amount || 0), 0);
    const completedPayments = payments.length;
    const pendingCount = Math.max(0, totalStudents - completedPayments);
    
    // 计算催收进度
    const collectionProgress = calculateCollectionProgress(students, payments, collections);
    
    // 更新显示
    const totalStudentsEl = document.getElementById('totalStudents');
    const totalAmountEl = document.getElementById('totalAmount');
    const pendingCountEl = document.getElementById('pendingCount');
    const completedCountEl = document.getElementById('completedCount');
    
    if (totalStudentsEl) totalStudentsEl.textContent = totalStudents;
    if (totalAmountEl) totalAmountEl.textContent = `RM${totalAmount.toLocaleString()}`;
    if (pendingCountEl) pendingCountEl.textContent = pendingCount;
    if (completedCountEl) completedCountEl.textContent = completedPayments;
    
    // 更新Collection Progress
    updateCollectionProgress(collectionProgress);
    
    console.log('Dashboard updated:', {
        totalStudents,
        totalAmount,
        pendingCount,
        completedPayments,
        collectionProgress
    });
}

// 更新最近活动
function updateRecentActivities() {
    const activitiesList = document.getElementById('recentActivitiesList');
    if (!activitiesList) return;
    
    // 获取最近的活动数据
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const collections = JSON.parse(localStorage.getItem('collections') || '[]');
    
    // 合并并排序活动
    let activities = [];
    
    // 添加收款活动
    payments.forEach(payment => {
        activities.push({
            type: 'payment',
            icon: '✅',
            text: `${payment.studentName} 完成缴费 RM${payment.amount}`,
            time: payment.date,
            timestamp: payment.timestamp
        });
    });
    
    // 添加催收活动
    collections.forEach(collection => {
        activities.push({
            type: 'collection',
            icon: '💬',
            text: `向 ${collection.studentName} 发送催收消息`,
            time: collection.date,
            timestamp: collection.timestamp
        });
    });
    
    // 按时间倒序排列，取最近5条
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    activities = activities.slice(0, 5);
    
    if (activities.length === 0) {
        activitiesList.innerHTML = `
            <div class="no-activity">
                <p>暂无最近活动记录</p>
                <small>系统将自动记录您的操作</small>
            </div>
        `;
        return;
    }
    
    activitiesList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-content">
                <p>${activity.text}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        </div>
    `).join('');
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : '#0c5460'};
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    checkLoginStatus();
    
    // 初始化空的数据（如果不存在）
    if (!localStorage.getItem('students')) {
        localStorage.setItem('students', JSON.stringify([]));
    }
    if (!localStorage.getItem('payments')) {
        localStorage.setItem('payments', JSON.stringify([]));
    }
    if (!localStorage.getItem('collections')) {
        localStorage.setItem('collections', JSON.stringify([]));
    }
    
    // 应用语言
    try { applyLanguageToPage(); } catch (e) { /* noop */ }

    // 更新仪表板
    updateDashboard();
    updateRecentActivities();
    
    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(100%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100%);
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-icon {
            font-size: 18px;
        }
    `;
    document.head.appendChild(style);
});

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// ESC键关闭模态框
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
            }
        });
    }
});

// 多语言支持（简易版）
function getCurrentLanguage() {
    const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    return settings.language || 'zh-CN';
}

function applyLanguageToPage() {
    const lang = getCurrentLanguage();
    if (lang !== 'en-US') return; // 默认中文，无需替换

    // 导航栏
    const navMap = {
        '🏠 仪表板': '🏠 Dashboard',
        '👥 学生管理': '👥 Students',
        '💬 催收记录': '💬 Collections',
        '📋 收款记录': '📋 Payments',
        '⚙️ 设置': '⚙️ Settings',
        '🚪 退出': '🚪 Logout'
    };
    document.querySelectorAll('.nav-link, .logout-btn').forEach(el => {
        const txt = el.textContent.trim();
        if (navMap[txt]) el.textContent = navMap[txt];
    });

    // 页面标题与常见块标题（按选择器匹配）
    const replacements = [
        ['.page-header h1', {
            '📊 实时统计概览': '📊 Overview',
            '👥 学生管理': '👥 Students',
            '💬 催收记录': '💬 Collection Records',
            '📋 记录管理中心': '📋 Records Center',
            '⚙️ 系统设置': '⚙️ Settings'
        }],
        ['.page-header p', {
            '欢迎回来！这里是您的催款管理系统仪表板': 'Welcome! This is your collection dashboard',
            '管理所有学生的缴费状态和催收记录': 'Manage all students and collections',
            '查看和管理所有催收消息记录': 'View and manage all collection messages',
            '查看和管理所有催收及收款记录': 'View and manage all records',
            '配置系统参数和个性化设置': 'Configure system preferences'
        }],
        ['.quick-actions h2', { '🚀 快速操作': '🚀 Quick Actions' }],
        ['.recent-activities h2', { '📈 最近活动': '📈 Recent Activities' }],
        ['.collection-progress h2', { '📊 催收进度': '📊 Collection Progress' }]
    ];
    replacements.forEach(([sel, map]) => {
        const el = document.querySelector(sel);
        if (el && map[el.textContent.trim()]) el.textContent = map[el.textContent.trim()];
    });

    // 常见按钮文本
    const btnMap = {
        '查看学生列表': 'View Students',
        '发送催收消息': 'Send Collections',
        '查看收款记录': 'View Payments',
        '记录收款': 'Add Payment'
    };
    document.querySelectorAll('button').forEach(btn => {
        const pure = btn.innerText.replace(/[\s\n]+/g, ' ').trim();
        Object.keys(btnMap).forEach(k => {
            if (pure.includes(k)) btn.innerHTML = btn.innerHTML.replace(k, btnMap[k]);
        });
    });
}

// 计算催收进度
function calculateCollectionProgress(students, payments, collections) {
    if (students.length === 0) {
        return {
            monthlyCompletionRate: 0,
            averageCollectionDays: 0,
            totalCollections: 0,
            successfulCollections: 0
        };
    }
    
    // 计算月度完成率（已收款学生数 / 总学生数）
    const paidStudentIds = new Set(payments.map(p => p.studentId));
    const monthlyCompletionRate = Math.round((paidStudentIds.size / students.length) * 100);
    
    // 计算平均催收天数
    let totalCollectionDays = 0;
    let collectionCount = 0;
    let successfulCollections = 0;
    
    // 按学生分组催收记录
    const collectionsByStudent = {};
    collections.forEach(collection => {
        if (!collectionsByStudent[collection.studentId]) {
            collectionsByStudent[collection.studentId] = [];
        }
        collectionsByStudent[collection.studentId].push(collection);
    });
    
    // 计算每个学生的催收天数
    Object.keys(collectionsByStudent).forEach(studentId => {
        const studentCollections = collectionsByStudent[studentId];
        const student = students.find(s => s.id == studentId);
        
        if (student && studentCollections.length > 0) {
            // 按时间排序催收记录
            studentCollections.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            
            // 计算从第一次催收到收款的天数
            const firstCollectionDate = new Date(studentCollections[0].timestamp);
            const payment = payments.find(p => p.studentId == studentId);
            
            if (payment) {
                const paymentDate = new Date(payment.timestamp);
                const daysDiff = Math.ceil((paymentDate - firstCollectionDate) / (1000 * 60 * 60 * 24));
                totalCollectionDays += Math.max(0, daysDiff);
                collectionCount++;
                successfulCollections++;
            } else {
                // 如果还没有收款，计算从第一次催收到现在的天数
                const now = new Date();
                const daysDiff = Math.ceil((now - firstCollectionDate) / (1000 * 60 * 60 * 24));
                totalCollectionDays += Math.max(0, daysDiff);
                collectionCount++;
            }
        }
    });
    
    const averageCollectionDays = collectionCount > 0 ? Math.round(totalCollectionDays / collectionCount) : 0;
    
    return {
        monthlyCompletionRate,
        averageCollectionDays,
        totalCollections: collections.length,
        successfulCollections
    };
}

// 更新Collection Progress显示
function updateCollectionProgress(progress) {
    // 更新月度完成率
    const completionRateEl = document.querySelector('.progress-item:first-child .progress-value');
    const completionRateBar = document.querySelector('.progress-item:first-child .progress-fill');
    
    if (completionRateEl && completionRateBar) {
        completionRateEl.textContent = `${progress.monthlyCompletionRate}%`;
        completionRateBar.style.width = `${progress.monthlyCompletionRate}%`;
        
        // 根据完成率设置颜色
        if (progress.monthlyCompletionRate >= 80) {
            completionRateBar.style.backgroundColor = '#28a745'; // 绿色
        } else if (progress.monthlyCompletionRate >= 60) {
            completionRateBar.style.backgroundColor = '#ffc107'; // 黄色
        } else {
            completionRateBar.style.backgroundColor = '#dc3545'; // 红色
        }
    }
    
    // 更新平均催收天数
    const avgDaysEl = document.querySelector('.progress-item:last-child .progress-value');
    const avgDaysBar = document.querySelector('.progress-item:last-child .progress-fill');
    
    if (avgDaysEl && avgDaysBar) {
        avgDaysEl.textContent = `${progress.averageCollectionDays} days`;
        
        // 根据平均天数设置进度条（假设30天为100%）
        const progressPercentage = Math.min(100, (progress.averageCollectionDays / 30) * 100);
        avgDaysBar.style.width = `${progressPercentage}%`;
        
        // 根据天数设置颜色（天数越少越好）
        if (progress.averageCollectionDays <= 7) {
            avgDaysBar.style.backgroundColor = '#28a745'; // 绿色
        } else if (progress.averageCollectionDays <= 14) {
            avgDaysBar.style.backgroundColor = '#ffc107'; // 黄色
        } else {
            avgDaysBar.style.backgroundColor = '#dc3545'; // 红色
        }
    }
    
    console.log('Collection Progress updated:', progress);
}
