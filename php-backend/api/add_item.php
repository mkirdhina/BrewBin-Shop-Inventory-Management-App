<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');
require_login();

$f = item_fields();
$path = save_image();
if ($path === null) respond(422, false, 'Add a photo of the item');

try {
    $stmt = db()->prepare(
        'INSERT INTO inventory (item_name, category, quantity, unit, unit_price, date_received, image_path)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$f['item_name'], $f['category'], $f['quantity'], $f['unit'], $f['unit_price'], $f['date_received'], $path]);
} catch (Throwable $e) {
    delete_image($path);
    throw $e;
}
respond(201, true, 'Item saved', format_item(find_item((int) db()->lastInsertId())));
