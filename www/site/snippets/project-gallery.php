<figure<?= Html::attr(['data-ratio' => $block->ratio()->or('auto'), 'data-crop' => $block->crop()->isTrue()], null, ' ') ?>>
  <ul>
    <?php foreach ($block->images()->toFiles() as $image): $target = 'gallery-' . $block->id() . '-' . $image->uuid()->id(); ?>
      <li id="<?= esc($target, 'attr') ?>">
        <?php snippet('frame-aliases', ['numbers' => $aliases[$target] ?? []]) ?>
        <?php snippet('photo', ['image' => $image, 'sizes' => '(max-width: 550px) 100vw, 50vw']) ?>
      </li>
    <?php endforeach ?>
  </ul>
  <?php if ($block->caption()->isNotEmpty()): ?><figcaption><?= $block->caption() ?></figcaption><?php endif ?>
</figure>
