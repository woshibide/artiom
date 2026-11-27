<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$source = __DIR__ . '/initial-content';
$root = dirname(__DIR__, 2);
$content = $root . '/content';
if (is_dir($content) && array_diff(scandir($content), ['.', '..']) !== []) {
    echo "Existing content preserved.\n";
    exit;
}

if (!is_file($source . '/site.txt')) {
    throw new RuntimeException('Missing release content.');
}

require $root . '/kirby/bootstrap.php';

// Prepare the complete tree before exposing it to a request.
// A concurrent publish into the destination prevents the directory rename.
$staging = $root . '/.content-' . bin2hex(random_bytes(8));
try {
    Kirby\Filesystem\Dir::copy($source, $staging);
    if (!rename($staging, $content)) {
        throw new RuntimeException('Unable to install initial content.');
    }
} finally {
    if (is_dir($staging)) {
        Kirby\Filesystem\Dir::remove($staging);
    }
}
echo "Initial portfolio installed.\n";
