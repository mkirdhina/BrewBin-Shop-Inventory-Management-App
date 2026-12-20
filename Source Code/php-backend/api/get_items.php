<?php
require __DIR__ . "/../config/helpers.php";
require_method('GET');
require_login();

$rows = db()->query('SELECT * FROM inventory ORDER BY item_id')->fetchAll();
respond(200, true, 'OK', array_map('format_item', $rows));
