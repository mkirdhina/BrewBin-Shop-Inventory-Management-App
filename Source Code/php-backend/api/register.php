<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');

if (!ALLOW_REGISTER) respond(403, false, 'Registration is closed.');

$name     = trim(input('full_name'));
$username = trim(input('username'));
$email    = trim(input('email'));
$password = input('password');

if ($name === '' || mb_strlen($name) > 100)                respond(422, false, 'Enter your full name');
if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $username))      respond(422, false, 'Username: 3-20 letters, numbers or _');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 100) respond(422, false, 'Enter a valid email address');
if (strlen($password) < 8)                                 respond(422, false, 'Password must be at least 8 characters');

try {
    $stmt = db()->prepare('INSERT INTO users (full_name, username, email, password_hash) VALUES (?, ?, ?, ?)');
    $stmt->execute([$name, $username, $email, password_hash($password, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    // 1062 = duplicate value in a UNIQUE column
    if (($e->errorInfo[1] ?? 0) === 1062) respond(409, false, 'That username is already taken');
    throw $e;
}
respond(201, true, 'Account created. Please log in.', ['username' => $username]);
