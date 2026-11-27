<?php

if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}

$root = realpath(__DIR__ . '/../www');
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
$file = realpath($root . '/' . ltrim($path, '/'));
if ($file && is_file($file) && !str_contains($path, '/.') &&
    (str_starts_with($file, $root . '/assets/') || str_starts_with($file, $root . '/media/')) &&
    strtolower(pathinfo($file, PATHINFO_EXTENSION)) !== 'php') {
    return false;
}
$_SERVER['SCRIPT_NAME'] = '/index.php';
require $root . '/index.php';
