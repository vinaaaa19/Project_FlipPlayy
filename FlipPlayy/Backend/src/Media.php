<?php

namespace App;

abstract class Media
{
    protected string $title;
    protected string $genre;
    protected bool $isAvailable = true;

    public function __construct(string $title, string $genre)
    {
        $this->title = $title;
        $this->genre = $genre;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function isAvailable(): bool
    {
        return $this->isAvailable;
    }

    public function borrow(): void
    {
        $this->isAvailable = false;
    }

    public function returnMedia(): void
    {
        $this->isAvailable = true;
    }

    abstract public function getDetails(): string;
}