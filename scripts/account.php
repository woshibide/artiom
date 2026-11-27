<?php

if (PHP_SAPI !== 'cli') {
    exit(1);
}

use Kirby\Cms\App;

$root = dirname(__DIR__);
require $root . '/www/kirby/bootstrap.php';
$app = new App(['roots' => ['index' => $root . '/www']]);
$app->impersonate('kirby');
umask(0077);
$email = trim(file_get_contents($root . '/.local/account-email'));
$accounts = [[$email, 'admin', 'panel'], ['editor@artiom.test', 'editor', 'editor']];
foreach ($accounts as [$address, $role, $name]) {
    $path = $root . '/.local/' . $name . '.json';
    $user = $app->users()->findBy('email', $address);
    if ($user) {
        if ($user->role()->id() !== $role) {
            throw new RuntimeException('Existing local account has an unexpected role.');
        }
        continue;
    }
    $password = bin2hex(random_bytes(16));
    $user = $app->users()->create(['email' => $address, 'password' => $password, 'role' => $role]);
    file_put_contents($path, json_encode(['email' => $address, 'password' => $password], JSON_PRETTY_PRINT) . PHP_EOL, LOCK_EX);
}
