<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');

$username = trim(input('username'));
$email    = trim(input('email'));
$password = input('new_password');

if (strlen($password) < 8) respond(422, false, 'Password must be at least 8 characters');

$stmt = db()->prepare('SELECT user_id, username FROM users WHERE username = ? AND LOWER(email) = LOWER(?)');
$stmt->execute([$username, $email]);
$user = $stmt->fetch();

if (!$user) respond(404, false, "That username and email don't match an account");
if (strcasecmp($user['username'], DEMO_USERNAME) === 0) respond(403, false, "The demo account's password can't be changed");

$stmt = db()->prepare('UPDATE users SET password_hash = ? WHERE user_id = ?');
$stmt->execute([password_hash($password, PASSWORD_DEFAULT), $user['user_id']]);
respond(200, true, 'Password updated. Please log in.');
