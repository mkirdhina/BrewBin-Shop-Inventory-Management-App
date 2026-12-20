<?php
require __DIR__ . "/../config/helpers.php";
require_method('GET');
require_login();

// Escape % and _ so they are searched as normal characters.
$term = addcslashes(trim(input('q')), '%_\\');
$stmt = db()->prepare('SELECT * FROM inventory WHERE item_name LIKE ? ORDER BY item_id');
$stmt->execute(['%' . $term . '%']);
respond(200, true, 'OK', array_map('format_item', $stmt->fetchAll()));
