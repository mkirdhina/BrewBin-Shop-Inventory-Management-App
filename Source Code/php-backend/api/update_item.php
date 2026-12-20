<?php
require __DIR__ . "/../config/helpers.php";
require_method('POST');
require_login();

$id  = (int) input('item_id');
$old = find_item($id);
$f   = item_fields();
$new = save_image(); // null = keep the current photo

try {
    $stmt = db()->prepare(
        'UPDATE inventory
         SET item_name = ?, category = ?, quantity = ?, unit = ?, unit_price = ?, date_received = ?, image_path = ?
         WHERE item_id = ?'
    );
    $stmt->execute([$f['item_name'], $f['category'], $f['quantity'], $f['unit'], $f['unit_price'], $f['date_received'], $new ?? $old['image_path'], $id]);
} catch (Throwable $e) {
    if ($new !== null) delete_image($new);
    throw $e;
}
if ($new !== null) delete_image($old['image_path']);
respond(200, true, 'Item saved', format_item(find_item($id)));
