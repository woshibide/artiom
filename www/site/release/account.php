<?php

declare(strict_types=1);

// Accept private input over SSH or during the initial managed deployment.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$bootstrap = ($argv[1] ?? '') === '--bootstrap';
$input = $bootstrap ? getenv('ARTIOM_PANEL_BOOTSTRAP') : stream_get_contents(STDIN);
if ($bootstrap && !$input) {
    exit;
}
$root = dirname(__DIR__, 2);
require $root . '/kirby/bootstrap.php';
$kirby = new Kirby(['roots' => ['index' => $root]]);
$account = json_decode($bootstrap ? (base64_decode($input, true) ?: '') : $input, true);
if (!filter_var($account['email'] ?? '', FILTER_VALIDATE_EMAIL) || strlen($account['password'] ?? '') < 24) {
    throw new RuntimeException('Invalid account details.');
}
if ($existing = $kirby->users()->findBy('email', $account['email'])) {
    if ($bootstrap && $existing->role()->id() === 'admin') {
        exit;
    }
    throw new RuntimeException('Account already exists.');
}
$kirby->impersonate('kirby');
$kirby->users()->create([
    'name' => $kirby->site()->title()->value(),
    'email' => $account['email'],
    'password' => $account['password'],
    'role' => 'admin',
]);
echo "Administrator created.\n";
