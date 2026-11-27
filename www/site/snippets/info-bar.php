<details class="info-bar" <?= ($open ?? false) ? 'open' : '' ?>>
  <summary aria-label="<?= ($project ?? $site)->title()->esc('attr') ?> information">
    <span><?= ($project ?? $site)->title()->esc() ?></span>
    <span class="sign" aria-hidden="true"></span>
  </summary>
  <div class="info-scroll">
    <?php if (!$project && $site->descriptor()->isNotEmpty()): ?>
      <p class="statement"><?= $site->descriptor()->esc() ?></p>
    <?php endif ?>
    <?php if (!$project && ($links = $site->introLinks()->toStructure())->isNotEmpty()): ?>
      <nav class="intro-links" aria-label="Artist links">
        <?php foreach ($links as $link): ?>
          <?= Html::link($link->destination()->value(), $link->label()->esc()) ?>
        <?php endforeach ?>
      </nav>
    <?php endif ?>
    <dl class="facts">
      <?php if ($project): ?>
        <?php foreach (['Description' => $project->introduction(), 'Discipline' => $project->discipline(), 'Role' => $project->role(), 'Year' => $project->year()] as $label => $field): ?>
          <?php if ($field->isNotEmpty()): ?>
            <dt><?= $label ?></dt><dd><?= nl2br($field->esc()) ?></dd>
          <?php endif ?>
        <?php endforeach ?>
      <?php else: ?>
        <?php if ($site->publicEmail()->isNotEmpty()): ?>
          <dt>Contact</dt><dd><a href="mailto:<?= $site->publicEmail()->esc('attr') ?>"><?= $site->publicEmail()->esc() ?></a></dd>
        <?php endif ?>
        <?php if ($site->services()->isNotEmpty()): ?>
          <dt>Services</dt><dd><?= nl2br($site->services()->esc()) ?></dd>
        <?php endif ?>
      <?php endif ?>
    </dl>
    <?php if (!$project): ?>
      <small>Information was last updated on the <time datetime="2026-11-27">27th of November 2026</time>.</small>
    <?php endif ?>
  </div>
</details>
