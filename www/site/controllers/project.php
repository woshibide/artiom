<?php

return function ($page) {
    $aliases = [];
    foreach ($page->archiveEntries() as $i => $entry) {
        if ($entry['target']) {
            $aliases[$entry['target']][] = $i + 1;
        }
    }

    return ['rows' => $page->canvasRows(), 'aliases' => $aliases];
};
