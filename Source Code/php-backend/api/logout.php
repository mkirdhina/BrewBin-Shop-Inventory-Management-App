<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');

$_SESSION = [];
$p = session_get_cookie_params();
setcookie(session_name(), '', [
    'expires' => time() - 3600, 'path' => $p['path'],
    'secure' => $p['secure'], 'httponly' => true, 'samesite' => $p['samesite'],
]);
session_destroy();
respond(200, true, 'Logged out');
