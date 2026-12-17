<?php
// Shared by every endpoint: JSON replies, session, CORS, validation, images.
require_once __DIR__ . '/database.php';

ini_set('display_errors', '0');

set_exception_handler(function (Throwable $e) {
    error_log($e);
    respond(500, false, 'Something went wrong on the server. Please try again.');
});

// Allow the Ionic app (dev server and Android APK) to call us with the session cookie.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, ['https://localhost', 'http://localhost:5173', 'capacitor://localhost'], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

session_name('BREWBINSESSID');
session_set_cookie_params([
    'path'     => '/',
    'httponly' => true,
    'secure'   => is_https(),
    'samesite' => is_https() ? 'None' : 'Lax',
]);
session_start();

function respond(int $status, bool $success, string $message, $data = null)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

function require_method(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        respond(405, false, "Use $method for this endpoint.");
    }
}

function require_login(): void
{
    if (empty($_SESSION['user_id'])) {
        respond(401, false, 'Your session has ended. Please log in again.');
    }
}

// Accepts form fields or a JSON body.
function input(string $key): string
{
    static $json = null;
    if ($json === null) {
        $json = [];
        if (str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
            $json = json_decode(file_get_contents('php://input'), true) ?: [];
        }
    }
    $value = $_POST[$key] ?? $_GET[$key] ?? $json[$key] ?? '';
    return is_scalar($value) ? (string) $value : '';
}

function valid_date(string $date): bool
{
    $d = DateTime::createFromFormat('!Y-m-d', $date);
    return $d && $d->format('Y-m-d') === $date;
}

function item_fields(): array
{
    $f = [];
    foreach (['item_name', 'category', 'quantity', 'unit', 'unit_price', 'date_received'] as $k) {
        $f[$k] = trim(input($k));
    }
    if ($f['item_name'] === '' || mb_strlen($f['item_name']) > 100) respond(422, false, 'Enter an item name (up to 100 characters).');
    if ($f['category'] === '' || mb_strlen($f['category']) > 50)    respond(422, false, 'Choose a category.');
    if ($f['unit'] === '' || mb_strlen($f['unit']) > 20)            respond(422, false, 'Choose a unit.');
    if (!preg_match('/^\d{1,9}$/', $f['quantity']))                 respond(422, false, 'Quantity must be a whole number, 0 or more.');
    if (!preg_match('/^\d{1,8}(\.\d{1,2})?$/', $f['unit_price']))   respond(422, false, 'Price must be a number, 0 or more (e.g. 12.50).');
    if (!valid_date($f['date_received']))                           respond(422, false, 'Choose a valid date received.');
    return $f;
}

// Saves the uploaded photo and returns its path, or null if no photo was sent.
function save_image(): ?string
{
    $file = $_FILES['image'] ?? null;
    if ($file === null || $file['error'] === UPLOAD_ERR_NO_FILE) return null;
    if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $file['size'] > 5 * 1024 * 1024) {
        respond(422, false, 'That photo is too large. Choose a smaller one.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK) respond(422, false, 'The photo did not upload. Please try again.');

    // Check what the file really is, not what its name says.
    $types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if (!isset($types[$mime]) || getimagesize($file['tmp_name']) === false) {
        respond(422, false, 'Please choose a JPG, PNG or WebP image.');
    }
    $path = 'uploads/item-' . bin2hex(random_bytes(8)) . '.' . $types[$mime];
    if (!move_uploaded_file($file['tmp_name'], __DIR__ . '/../' . $path)) {
        throw new RuntimeException('Could not write to the uploads folder');
    }
    return $path;
}

// Removes a photo we saved earlier. The 15 sample images are never deleted.
function delete_image(string $path): void
{
    if (preg_match('#^uploads/item-[a-f0-9]{16}\.(jpg|png|webp)$#', $path)) {
        $full = __DIR__ . '/../' . $path;
        if (is_file($full)) unlink($full);
    }
}

// Turns a database row into what the app expects, including image_url.
function format_item(array $row): array
{
    $root = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'], 2)), '/');
    $base = (is_https() ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . $root . '/';
    return [
        'item_id'       => (int) $row['item_id'],
        'item_name'     => $row['item_name'],
        'category'      => $row['category'],
        'quantity'      => (int) $row['quantity'],
        'unit'          => $row['unit'],
        'unit_price'    => (float) $row['unit_price'],
        'date_received' => $row['date_received'],
        'image_path'    => $row['image_path'],
        'image_url'     => $base . $row['image_path'],
    ];
}

function find_item(int $id): array
{
    $stmt = db()->prepare('SELECT * FROM inventory WHERE item_id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) respond(404, false, 'That item no longer exists. Refresh the list.');
    return $row;
}
