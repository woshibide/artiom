<?php

declare(strict_types=1);

// Run via SSH. The private password is supplied through stdin.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$root = dirname(__DIR__, 2);
require $root . '/kirby/bootstrap.php';
$kirby = new Kirby(['roots' => ['index' => $root]]);
$account = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);
if (!filter_var($account['email'] ?? '', FILTER_VALIDATE_EMAIL) || strlen($account['password'] ?? '') < 24) {
    throw new RuntimeException('Invalid account details.');
}
if ($kirby->users()->findBy('email', $account['email'])) {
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
