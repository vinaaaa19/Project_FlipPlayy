<?php

namespace App;

class User
{
    private string $name;
    private array $borrowedMedia = []; 
    private array $libraryData = [];  

    public function __construct(string $name)
    {
        $this->name = $name;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function addMedia(Media $media): void
    {
        $this->libraryData[] = $media;
    }

    public function showAllMedia(): void
    {
        echo "--- Daftar Media di FlipPlay ---" . PHP_EOL;
        foreach ($this->libraryData as $media) {
            $status = $media->isAvailable() ? "Available" : "Borrowed";
            echo $media->getDetails() . " | Status: $status" . PHP_EOL;
        }
    }

    public function searchMedia(string $keyword): void
    {
        echo "--- Hasil Pencarian: '$keyword' ---" . PHP_EOL;
        $found = false;
        foreach ($this->libraryData as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                echo "- " . $media->getDetails() . PHP_EOL;
                $found = true;
            }
        }
        if (!$found) echo "Media tidak ditemukan." . PHP_EOL;
    }

    public function borrowMedia(Media $media): void
    {
        if ($media->isAvailable()) {
            $media->borrow();
            $this->borrowedMedia[] = $media;
            echo "✅ Berhasil meminjam: " . $media->getTitle() . PHP_EOL;
        } else {
            echo "❌ Gagal meminjam: " . $media->getTitle() . " sedang tidak tersedia." . PHP_EOL;
        }
    }

    public function returnMedia(Media $media): void
    {
        $media->returnMedia();
        foreach ($this->borrowedMedia as $index => $item) {
            if ($item === $media) unset($this->borrowedMedia[$index]);
        }
        echo "🔄 Berhasil mengembalikan: " . $media->getTitle() . PHP_EOL;
    }

    public function showMyCollection(): void
    {
        echo "--- Koleksi Milik {$this->name} ---" . PHP_EOL;
        if (empty($this->borrowedMedia)) {
            echo "Belum ada media yang dipinjam." . PHP_EOL;
        } else {
            foreach ($this->borrowedMedia as $media) {
                echo "- " . $media->getTitle() . PHP_EOL;
            }
        }
    }
}