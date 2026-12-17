<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');
require_login();

$item = find_item((int) input('item_id'));
$stmt = db()->prepare('DELETE FROM inventory WHERE item_id = ?');
$stmt->execute([$item['item_id']]);
delete_image($item['image_path']);
respond(200, true, 'Item deleted');
