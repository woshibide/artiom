<?php
$external = $block->location()->value() === 'web';
$file = $external ? null : $block->image()->toFile();
if (!$file && (!$external || $block->src()->isEmpty())) {
    return;
}
?>
<figure<?= Html::attr(['data-ratio' => $block->ratio()->or('auto'), 'data-crop' => $block->crop()->isTrue()], null, ' ') ?>>
  <?php if ($block->link()->isNotEmpty()): ?><a href="<?= esc($block->link()->toUrl(), 'attr') ?>"><?php endif ?>
  <?php if ($file): ?>
    <?php snippet('photo', ['image' => $file, 'alt' => $block->alt()->or($file->alt()), 'sizes' => '(max-width: 550px) 100vw, (max-width: 1200px) 95vw, 1200px']) ?>
  <?php else: ?>
    <img src="<?= $block->src()->esc('attr') ?>" alt="<?= $block->alt()->esc('attr') ?>" loading="lazy">
  <?php endif ?>
  <?php if ($block->link()->isNotEmpty()): ?></a><?php endif ?>
  <?php if ($block->caption()->isNotEmpty()): ?><figcaption><?= $block->caption() ?></figcaption><?php endif ?>
</figure>
