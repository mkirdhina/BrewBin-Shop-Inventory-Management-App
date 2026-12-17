<?php
require __DIR__ . "/../config/helpers.php";
require_method('GET');
require_login();

$start = input('start');
$end   = input('end');
if (!valid_date($start) || !valid_date($end)) respond(422, false, 'Choose both dates');
if ($end < $start) respond(422, false, 'End date must be on or after start date');

$stmt = db()->prepare('SELECT * FROM inventory WHERE date_received BETWEEN ? AND ? ORDER BY item_id');
$stmt->execute([$start, $end]);
respond(200, true, 'OK', array_map('format_item', $stmt->fetchAll()));
