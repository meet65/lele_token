<?php
// System Configuration

class Config {
    // System Settings
    const SYSTEM_NAME = 'Smart Queue System';
    const ORGANIZATION_NAME = 'Your Organization';
    
    // Token Settings
    const TOKEN_PREFIX = true; // Use service code as prefix
    const MAX_TOKENS_PER_DAY = 1000;
    const PRIORITY_TOKENS_ENABLED = true;
    
    // Display Settings
    const DISPLAY_REFRESH_INTERVAL = 5; // seconds
    const MAX_SERVING_DISPLAY = 10; // Maximum tokens to show on display board
    
    // Queue Settings
    const AUTO_CALL_NEXT = false; // Automatically call next token
    const ESTIMATE_WAIT_TIME = true; // Calculate estimated wait time
    const DEFAULT_SERVICE_TIME = 5; // minutes
    
    // Notification Settings (for future implementation)
    const SMS_NOTIFICATIONS = false;
    const EMAIL_NOTIFICATIONS = false;
    
    // Security Settings
    const SESSION_TIMEOUT = 3600; // 1 hour in seconds
    const MAX_LOGIN_ATTEMPTS = 5;
    
    // Date & Time Settings
    const TIMEZONE = 'Asia/Kolkata';
    const DATE_FORMAT = 'Y-m-d H:i:s';
    
    // Pagination
    const RECORDS_PER_PAGE = 50;
    
    // Token Number Format
    // Format: [SERVICE_CODE][DATE][SEQUENCE]
    // Example: GEN202401140001
    const TOKEN_DATE_FORMAT = 'Ymd';
    const TOKEN_SEQUENCE_LENGTH = 4;
    
    public static function get($key) {
        return constant("self::$key");
    }
}

// Set timezone
date_default_timezone_set(Config::TIMEZONE);
?>
