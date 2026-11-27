<?php

declare(strict_types=1);

use Kirby\Cms\App;
use Kirby\Cms\Media;
use Kirby\Filesystem\Dir;

if (PHP_SAPI !== 'cli') {
    exit(1);
}
$root = dirname(__DIR__) . '/www';
require $root . '/kirby/bootstrap.php';
$base = rtrim(getenv('SITE_URL') ?: '', '/');
if (!filter_var($base, FILTER_VALIDATE_URL) || parse_url($base, PHP_URL_SCHEME) !== 'https' ||
    array_intersect(['user', 'pass', 'query', 'fragment'], array_keys(parse_url($base)))) {
    throw new InvalidArgumentException('Set SITE_URL to the HTTPS address of the Pages site.');
}
$app = new App(['roots' => ['index' => $root], 'urls' => ['index' => $base]]);
$home = $app->site()->homePage();
$projects = $home->children()->listed()->filterBy('intendedTemplate', 'project');
$routes = ['index.html' => $home, '404.html' => $app->site()->errorPage()];
$directoryUrls = [$base];
foreach ($projects as $project) {
    $routes[$project->id() . '/index.html'] = $project;
    $directoryUrls[] = $project->url();
}
$out = dirname(__DIR__) . '/dist';
if (is_dir($out)) {
    throw new RuntimeException('Choose a clean checkout or move dist before exporting.');
}
Dir::make($out);
$assets = ['site.css', 'favicon.png', 'home-preview.jpg', 'js/navigation.js', 'js/viewer.js', 'js/gallery.js', 'js/vue.runtime.esm-browser.prod.js'];
$media = [];
foreach ($routes as $path => $page) {
    $html = $page->render();
    foreach ($directoryUrls as $url) {
        $link = 'href="' . $url;
        $html = str_replace([$link . '"', $link . '#'], [$link . '/"', $link . '/#'], $html);
    }
    $dom = new DOMDocument();
    $dom->loadHTML($html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    foreach ($dom->getElementsByTagName('img') as $img) {
        $urls = [$img->getAttribute('src')];
        foreach (explode(',', $img->getAttribute('srcset')) as $candidate) {
            $urls[] = explode(' ', trim($candidate))[0];
        }
        foreach ($urls as $url) {
            if (!str_starts_with($url, $base . '/media/')) continue;
            $relative = rawurldecode(substr($url, strlen($base) + 1));
            $media[$relative] = true;
        }
    }
    if (str_contains($html, '/assets/webfonts.css')) {
        $assets = array_unique([...$assets, 'webfonts.css', 'fonts/ABCAreal-Regular.woff2', 'fonts/ABCArealSemiMono-Regular.woff2']);
    }
    Dir::make(dirname($out . '/' . $path));
    file_put_contents($out . '/' . $path, $html);
}
foreach (array_keys($media) as $relative) {
    if (!preg_match('~^media/pages/(projects/[^/]+)/([^/]+)/([^/]+)$~', $relative, $match) ||
        !($project = $projects->find($match[1]))) {
        throw new RuntimeException('Unexpected project media: ' . $relative);
    }
    if (!is_file($root . '/' . $relative)) Media::link($project, $match[2], $match[3]);
    Dir::make(dirname($out . '/' . $relative));
    if (!copy($root . '/' . $relative, $out . '/' . $relative)) throw new RuntimeException('Missing image: ' . $relative);
}
foreach ($assets as $asset) {
    Dir::make(dirname($out . '/assets/' . $asset));
    if (!copy($root . '/assets/' . $asset, $out . '/assets/' . $asset)) throw new RuntimeException('Missing asset: ' . $asset);
}
touch($out . '/.nojekyll');
file_put_contents($out . '/robots.txt', "User-agent: *\nDisallow: /\n");
echo count($routes) . ' pages and ' . count($media) . " image variants exported.\n";
