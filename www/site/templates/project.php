<?php snippet('header') ?>
<h1 class="sr-only"><?= $page->title()->esc() ?></h1>
<article class="project-canvas project-sequence" aria-label="<?= $page->title()->esc('attr') ?>">
  <?php foreach ($rows as $row): ?>
    <div class="layout" id="section-<?= $rows->indexOf($row) + 1 ?>">
      <span class="frame-anchor" id="section-<?= esc($row->id(), 'attr') ?>" aria-hidden="true"></span>
      <?php foreach ($row->columns() as $column): ?>
        <div class="column" style="--span: <?= $column->span() ?>">
          <?php foreach ($column->blocks() as $block): $target = 'block-' . $block->id(); ?>
            <div class="block" id="<?= esc($target, 'attr') ?>">
              <?php snippet('frame-aliases', ['numbers' => $aliases[$target] ?? []]) ?>
              <?php if ($block->type() === 'gallery'): ?>
                <?php snippet('project-gallery', ['block' => $block, 'aliases' => $aliases]) ?>
              <?php else: ?>
                <?= $block->toHtml() ?>
              <?php endif ?>
            </div>
          <?php endforeach ?>
        </div>
      <?php endforeach ?>
    </div>
  <?php endforeach ?>
</article>
<dialog class="gallery-view" aria-label="<?= $page->title()->esc('attr') ?> photo gallery" autofocus>
  <div class="gallery-image"></div>
  <button type="button" class="gallery-step" data-step="-1" aria-label="Previous photo"><span aria-hidden="true">←</span></button>
  <button type="button" class="gallery-step" data-step="1" aria-label="Next photo"><span aria-hidden="true">→</span></button>
  <a class="gallery-link" hidden>open link</a>
  <button type="button" class="gallery-close" aria-label="Close gallery">
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M2.5 2.5 17.5 17.5M17.5 2.5 2.5 17.5" fill="none" stroke="currentColor" stroke-width="2.3"/>
    </svg>
  </button>
  <span class="sr-only" role="status"></span>
</dialog>
<?php snippet('footer', ['project' => $page, 'rows' => $rows]) ?>
