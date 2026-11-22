<?php

namespace App;

class Anime extends Media
{
    private int $episodes;

    public function __construct(string $title, string $genre, int $episodes)
    {
        parent::__construct($title, $genre);
        $this->episodes = $episodes;
    }

    public function getDetails(): string
    {
        return "Anime: {$this->title} | Genre: {$this->genre} | Episodes: {$this->episodes}";
    }
}