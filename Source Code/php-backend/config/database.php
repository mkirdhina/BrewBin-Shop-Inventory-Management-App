<?php
// Database settings. These are the XAMPP defaults.
// Member 3: change these four to the values your online host gives you.
const DB_HOST = '127.0.0.1';
// XAMPP's MySQL is usually 3306. If you changed it (for example to 3307), put that number here.
const DB_PORT = 3306;
const DB_NAME = 'jbduesvi_brewbin';
const DB_USER = 'jbduesvi_brewbin';
const DB_PASS = 'GengHebat2026';

// Set to false to stop new people from registering (everyone who registers is an admin).
const ALLOW_REGISTER = true;

// The lecturer's account. Its password cannot be changed with Forgot password.
const DEMO_USERNAME = 'staff';

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    }
    return $pdo;
}
