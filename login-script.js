// 登录页面脚本
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.querySelector('.login-btn');
    
    // 预定义的账号密码
    const validCredentials = {
        username: 'yipler1996',
        password: '960114'
    };
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        // 显示加载状态
        loginBtn.classList.add('loading');
        loginBtn.innerHTML = '<span class="btn-icon">⏳</span>登录中...';
        
        // 模拟登录延迟
        setTimeout(() => {
            console.log('输入的用户名:', username);
            console.log('输入的密码:', password);
            console.log('正确的用户名:', validCredentials.username);
            console.log('正确的密码:', validCredentials.password);
            
            if (username === validCredentials.username && password === validCredentials.password) {
                // 登录成功
                showSuccessMessage();
                
                // 设置登录状态
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('username', username);
                
                // 延迟跳转到主页面
                setTimeout(() => {
                    window.location.href = './dashboard.html';
                }, 1500);
                
            } else {
                // 登录失败
                showErrorMessage();
                resetLoginButton();
            }
        }, 1000);
    });
    
    function showSuccessMessage() {
        errorMessage.style.display = 'none';
        loginBtn.innerHTML = '<span class="btn-icon">✅</span>登录成功';
        loginBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    }
    
    function showErrorMessage() {
        errorMessage.style.display = 'block';
        loginBtn.style.background = 'linear-gradient(135deg, #dc3545, #fd7e14)';
        loginBtn.innerHTML = '<span class="btn-icon">❌</span>登录失败';
        
        // 清空密码框
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
        
        // 3秒后重置按钮
        setTimeout(() => {
            resetLoginButton();
        }, 3000);
    }
    
    function resetLoginButton() {
        loginBtn.classList.remove('loading');
        loginBtn.innerHTML = '<span class="btn-icon">🔐</span>登录系统';
        loginBtn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
    
    // 输入框回车键支持
    document.getElementById('password').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // 自动聚焦到用户名输入框
    document.getElementById('username').focus();
});
