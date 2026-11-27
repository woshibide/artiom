<?php snippet('header') ?>
<div class="empty">
  <h1><?= $page->isErrorPage() ? 'Page not found' : $page->title()->esc() ?></h1>
  <a data-route href="<?= $site->url() ?>">← All projects</a>
</div>
<?php snippet('footer') ?>
