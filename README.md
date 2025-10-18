# 📚 Smart Collection Management System

> 智能学生费用管理系统 - 一个简单易用的PWA应用，用于管理学生学费收取，支持WhatsApp集成。

## 🌟 Features

- **📊 Real-time Dashboard** - Live statistics and collection progress tracking
- **👥 Student Management** - Complete CRUD operations with Excel import/export
- **💰 Payment Tracking** - Record and track payment collections with multiple methods
- **📱 WhatsApp Integration** - Automated message templates for collection reminders
- **📋 Record Management** - Comprehensive payment and collection history with recovery
- **🎨 Responsive Design** - Optimized for mobile, tablet, and desktop
- **📱 PWA Support** - Install as a native app on any device
- **🌐 Offline Capability** - Works without internet connection
- **🇲🇾 Malaysia Optimized** - Ringgit currency, +60 phone numbers, local templates

## 🚀 快速开始

### 直接使用
1. **下载所有文件**到您的电脑
2. **双击 `login.html`** 打开系统
3. **使用默认账号登录**：`admin` / `admin123`
4. **开始使用**学生费用管理功能

### 本地服务器（推荐）
```bash
# 使用Python
python -m http.server 8000

# 或使用Node.js
npx serve . -p 3000
```

然后访问：`http://localhost:8000`

## 📱 PWA Installation

### Android (Chrome)
1. Open the app URL in Chrome
2. Tap the menu (⋮) → "Add to Home screen"
3. Confirm installation

### iPhone (Safari)
1. Open the app URL in Safari
2. Tap Share button (📤) → "Add to Home Screen"
3. Tap "Add"

### Desktop (Chrome/Edge)
1. Open the app URL
2. Click the install icon in address bar
3. Confirm installation

## 🔧 Configuration

### Default Login Credentials
- **Username**: `admin`
- **Password**: `admin123`

### System Settings
- **Country Code**: +60 (Malaysia)
- **Phone Number**: +60-12-345-6789
- **Currency**: Malaysian Ringgit (RM)
- **Language**: English

## 🛠️ 开发说明

### 系统要求
- 现代浏览器（Chrome、Firefox、Safari、Edge）
- 无需安装任何软件
- 支持离线使用

### 本地开发
```bash
# 使用Python启动本地服务器
python -m http.server 8000

# 或使用Node.js
npx serve . -p 3000
```

### 可用脚本
```bash
npm run dev          # 启动开发服务器
npm run serve        # 启动生产服务器
npm run test         # 测试文件结构
```

## 📁 文件结构

```
智能费用管理系统/
├── 📄 核心页面
│   ├── login.html              # 登录页面
│   ├── dashboard.html          # 主控制台
│   ├── students.html           # 学生管理
│   ├── records.html            # 费用记录
│   ├── messages.html           # 消息模板
│   └── settings.html           # 系统设置
│
├── 🎨 样式文件
│   ├── style.css               # 主样式
│   ├── system-style.css        # 系统样式
│   └── login-style.css         # 登录样式
│
├── ⚡ 脚本文件
│   ├── script.js               # 主脚本
│   ├── system-script.js        # 系统功能
│   ├── login-script.js         # 登录功能
│   ├── students-script.js      # 学生管理
│   ├── records-script.js       # 记录管理
│   ├── messages-script.js      # 消息处理
│   ├── settings-script.js      # 设置管理
│   └── pwa-install.js          # PWA安装
│
├── 📱 PWA文件
│   ├── manifest.json           # PWA配置
│   ├── sw.js                   # 服务工作者
│   └── icon.svg                # 应用图标
│
└── 📚 文档
    ├── README.md               # 说明文档
    ├── IMPORT_GUIDE.md         # 导入指南
    └── package.json            # 项目配置
```

## 📊 Data Management

### Import Student Data
1. **Download Excel template** from student management page
2. **Fill in student information** (name, course, amount, phone, etc.)
3. **Upload the completed file** using the import feature
4. **Data will be automatically imported** and displayed

### Export Data
- **Student Records**: Export to Excel with multiple sheets
- **Payment Records**: Export payment and collection history
- **Backup**: All data is stored in browser localStorage

### Data Persistence
- **Local Storage**: All data stored in browser
- **No Server Required**: Works completely offline
- **Data Recovery**: Deleted records can be restored
- **Export/Import**: Full data portability

## 🔒 Security & Privacy

- **Login Protection**: Secure authentication system
- **Data Validation**: Input validation and sanitization
- **Local Storage**: Data stored locally in browser (no server)
- **HTTPS Required**: PWA features require secure connection
- **No Data Collection**: No personal data sent to external servers

## 📱 Mobile Optimization

- **Responsive Design**: Adapts to all screen sizes
- **Touch Friendly**: Optimized for touch interactions
- **Fast Loading**: Optimized assets and caching
- **Offline Support**: Works without internet connection
- **PWA Features**: Install as native app

## 🌐 Browser Support

| Browser | PWA Support | Offline | Install |
|---------|-------------|---------|---------|
| Chrome | ✅ Full | ✅ Yes | ✅ Yes |
| Safari | ✅ Full (iOS 11.3+) | ✅ Yes | ✅ Yes |
| Firefox | ⚠️ Basic | ✅ Yes | ⚠️ Limited |
| Edge | ✅ Full | ✅ Yes | ✅ Yes |

## 🎯 Use Cases

- **🏫 Tuition Centers**: Manage student fee collections
- **👨‍🏫 Private Tutors**: Track lesson payments
- **📚 Educational Services**: Automated collection reminders
- **💼 Small Businesses**: Customer payment management
- **🏢 Training Centers**: Course fee tracking

## 📞 Support & Documentation

### Quick Help
- **🔍 Test Paths**: Open `test-paths.html` to check file structure
- **✅ Verify Deployment**: Open `verify-deployment.html` for deployment check
- **📖 PWA Guide**: See `PWA-README.md` for PWA setup
- **🚀 Deployment Guide**: See `DEPLOYMENT.md` for detailed instructions

### Getting Help
1. **Check Documentation**: Review the guides in the repository
2. **Test Locally**: Use the test tools provided
3. **Check Console**: Look for error messages in browser console
4. **Create Issue**: Open an issue on GitHub for bugs or questions

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

## 🙏 致谢

- **SheetJS**: Excel导入/导出功能
- **PWA标准**: 渐进式Web应用指南
- **现代浏览器**: 提供优秀的Web技术支持

---

<div align="center">

**为高效的费用管理而制作** ❤️

</div>
