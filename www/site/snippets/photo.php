<?php
$widths = array_values(array_filter([360, 720, 1080, 1600], fn ($width) => $width < $image->width()));
$widths[] = $image->width();
?>
<img src="<?= esc($image->resize(min($image->width(), 1080))->url(), 'attr') ?>"
     srcset="<?= esc($image->srcset($widths), 'attr') ?>"
     sizes="<?= esc($sizes, 'attr') ?>"
     width="<?= $image->width() ?>" height="<?= $image->height() ?>"
     alt="<?= ($alt ?? $image->alt())->esc('attr') ?>" loading="<?= ($eager ?? false) ? 'eager' : 'lazy' ?>" decoding="async">
