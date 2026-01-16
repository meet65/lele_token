# Quick Start Guide - Smart Queue Token System

## 🚀 Fast Setup (5 Minutes)

### Step 1: Extract Files
Extract all files to your web server directory:
- **XAMPP**: `C:/xampp/htdocs/queue-system/`
- **WAMP**: `C:/wamp64/www/queue-system/`
- **MAMP**: `/Applications/MAMP/htdocs/queue-system/`

### Step 2: Create Database
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Click "New" → Enter name: `queue_system` → Click "Create"
3. Select the database → Click "Import" tab
4. Choose `database.sql` file → Click "Go"

### Step 3: Configure Database
1. Open `config/database.php`
2. Update if needed (default works for most):
```php
private $host = 'localhost';
private $db_name = 'queue_system';
private $username = 'root';
private $password = ''; // Your MySQL password
```

### Step 4: Access the System
✅ **Customer Portal**: `http://localhost/queue-system/`
✅ **Display Board**: `http://localhost/queue-system/display.html`
✅ **Admin Login**: `http://localhost/queue-system/admin/login.html`

**Admin Credentials**: `admin` / `admin123`

---

## 📱 How to Use

### For Customers
1. Go to customer portal
2. Select service type
3. Click "Generate Token"
4. Note your token number
5. Watch display board for your number

### For Admins
1. Login at `admin/login.html`
2. View dashboard statistics
3. Click "Queue Management" to manage tokens
4. Use "Call" button to call waiting tokens
5. Use "Complete" button when service is done

---

## ⚡ Features at a Glance

✅ Token generation with QR code
✅ Real-time queue display board
✅ Multiple service types
✅ Multiple service counters
✅ Priority queue support
✅ Token history & analytics
✅ Print token receipts
✅ Responsive design for all devices
✅ Auto-refresh displays
✅ Admin dashboard with statistics

---

## 🎯 Default Service Types

1. **General Inquiry** (GEN) - 5 min avg
2. **Account Services** (ACC) - 10 min avg
3. **Technical Support** (TEC) - 15 min avg
4. **Payment & Billing** (PAY) - 8 min avg
5. **Document Services** (DOC) - 12 min avg

---

## 🔧 Common Issues

**Can't connect to database?**
- Check MySQL is running
- Verify credentials in `config/database.php`

**Pages not loading?**
- Check Apache is running
- Verify files are in correct directory

**Display not updating?**
- Clear browser cache
- Check browser console for errors

---

## 📞 Support

Read the detailed **README.md** file for complete documentation.

---

**Version**: 1.0.0 | **License**: Open Source
