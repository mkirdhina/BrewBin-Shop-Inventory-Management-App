<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');

$stmt = db()->prepare('SELECT * FROM users WHERE username = ?');
$stmt->execute([trim(input('username'))]);
$user = $stmt->fetch();

if (!$user || !password_verify(input('password'), $user['password_hash'])) {
    respond(401, false, 'Wrong username or password');
}

session_regenerate_id(true);
$_SESSION['user_id']  = (int) $user['user_id'];
$_SESSION['username'] = $user['username'];
respond(200, true, 'Logged in', ['username' => $user['username']]);
