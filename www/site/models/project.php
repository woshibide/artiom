<?php

use Kirby\Cms\Page;

class ProjectPage extends Page
{
    public function canvasRows()
    {
        return $this->story()->toLayouts()->filter(fn ($row) => $row->isNotEmpty());
    }

    public function archiveCover()
    {
        foreach ($this->archiveEntries() as $entry) {
            if ($entry['file']) return $entry['file'];
        }
        return null;
    }

    public function archiveEntries(): array
    {
        $entries = [];
        foreach ($this->canvasRows() as $row) {
            foreach ($row->columns() as $column) {
                foreach ($column->blocks() as $block) {
                    if ($block->type() === 'image') {
                        $target = 'block-' . $block->id();
                        if ($block->location()->value() === 'web') {
                            $url = trim($block->src()->value());
                            if (filter_var($url, FILTER_VALIDATE_URL) && in_array(parse_url($url, PHP_URL_SCHEME), ['https', 'http'], true)) {
                                $entries[$url] ??= ['file' => null, 'url' => $url, 'alt' => $block->alt()->value(), 'target' => $target];
                            }
                        } elseif ($file = $block->image()->toFile()) {
                            $entries[$file->id()] ??= ['file' => $file, 'target' => $target];
                        }
                    } elseif ($block->type() === 'gallery') {
                        foreach ($block->images()->toFiles() as $file) {
                            $entries[$file->id()] ??= ['file' => $file, 'target' => 'gallery-' . $block->id() . '-' . $file->uuid()->id()];
                        }
                    }
                }
            }
        }

        // Keep the editor's opening sequence, then include every remaining photo once.
        $ordered = [];
        foreach ($this->frames()->toFiles()->filterBy('type', 'image') as $file) {
            $ordered[$file->id()] = $entries[$file->id()] ?? ['file' => $file, 'target' => null];
        }
        $ordered += $entries;
        foreach ($this->images()->sortBy('sort', 'asc', 'filename', 'asc') as $file) {
            $ordered[$file->id()] ??= ['file' => $file, 'target' => null];
        }

        return array_values($ordered);
    }
}
