<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#000000">
  <link rel="icon" type="image/png" sizes="32x32" href="<?= esc(url('assets/favicon.png'), 'attr') ?>">
  <title><?= $page->title()->esc() ?> / <?= $site->title()->esc() ?></title>
  <meta property="og:image" content="<?= esc(url('assets/home-preview.jpg'), 'attr') ?>">
  <?php if (is_file(kirby()->root('assets') . '/fonts/ABCAreal-Regular.woff2') && is_file(kirby()->root('assets') . '/fonts/ABCArealSemiMono-Regular.woff2')): ?>
    <?= css('assets/webfonts.css') ?>
  <?php endif ?>
  <?= css('assets/site.css') ?>
  <script type="module" src="<?= url('assets/js/navigation.js') ?>"></script>
</head>
<body id="top">
  <a class="skip" href="#main">Skip to content</a>
  <div id="portfolio"><main id="main" tabindex="-1" data-page="<?= $page->intendedTemplate()->name() ?>">
