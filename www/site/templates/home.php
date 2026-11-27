<?php snippet('header') ?>
<h1 class="sr-only"><?= $site->title()->esc() ?> / <?= $page->title()->esc() ?></h1>
<?php if ($projects->isEmpty()): ?>
  <p class="empty">Projects will appear here.</p>
<?php else: ?>
  <div class="sheet">
    <?php foreach ($projects as $project): $entries = $project->archiveEntries(); ?>
      <div class="series">
        <?php if (!$entries): ?>
          <a class="tile text-tile" data-route href="<?= $project->url() ?>"><?= $project->title()->esc() ?></a>
        <?php endif ?>
        <?php foreach ($entries as $i => $entry): $n = $i + 1; ?>
          <a class="tile" data-route href="<?= $project->url() ?><?= $i > 0 && $entry['target'] ? '#' . esc($entry['target'], 'attr') : '' ?>"
             aria-label="<?= $project->title()->esc('attr') ?><?php if ($project->year()->isNotEmpty()): ?>, <?= $project->year()->esc('attr') ?><?php endif ?>, image <?= $n ?> of <?= count($entries) ?>">
            <?php if ($entry['file']): ?>
              <?php snippet('photo', ['image' => $entry['file'], 'sizes' => '(max-width: 550px) 50vw, (max-width: 800px) 33vw, 210px']) ?>
            <?php else: ?>
              <img src="<?= esc($entry['url'], 'attr') ?>" alt="<?= esc($entry['alt'], 'attr') ?>" loading="lazy" decoding="async">
            <?php endif ?>
            <span class="overlay" aria-hidden="true">
              <span><?= $project->title()->esc() ?></span>
              <?php if ($project->year()->isNotEmpty()): ?><span class="project-year"><?= $project->year()->esc() ?></span><?php endif ?>
            </span>
          </a>
        <?php endforeach ?>
      </div>
    <?php endforeach ?>
  </div>
<?php endif ?>
<?php snippet('footer') ?>
