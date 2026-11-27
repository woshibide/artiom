<div class="project-controls">
  <?php if ($project): ?>
    <a class="back" data-route data-back href="<?= $site->url() ?>">back</a>
  <?php endif ?>
  <?php snippet('info-bar', ['project' => $project, 'open' => $project && $rows->isEmpty()]) ?>
  <?php if ($project && $rows->count() > 1): ?>
    <details class="counter">
      <summary aria-label="Choose page section"><span data-count>Sections</span></summary>
      <nav aria-label="Project sections">
        <?php foreach ($rows as $row): $n = $rows->indexOf($row) + 1; ?>
          <a href="#section-<?= esc($row->id(), 'attr') ?>" aria-label="Section <?= $n ?>"><span><?= $n ?></span></a>
        <?php endforeach ?>
      </nav>
    </details>
  <?php endif ?>
</div>
