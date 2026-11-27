<?php

require __DIR__ . '/kirby/bootstrap.php';

echo (new Kirby(['roots' => ['index' => __DIR__]]))->render();
