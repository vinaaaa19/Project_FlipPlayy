<?php

require_once 'src/Media.php';
require_once 'src/Anime.php';
require_once 'src/User.php';

use App\Anime;
use App\User;

$user = new User("Avinaa");

echo "=== 1. MENAMBAHKAN MEDIA KE LIBRARY ===" . PHP_EOL;
$anime1 = new Anime("Jujutsu Kaisen", "Action", 24);
$anime2 = new Anime("Frieren", "Fantasy", 28);
$anime3 = new Anime("One Piece", "Adventure", 1100);

$user->addMedia($anime1);
$user->addMedia($anime2);
$user->addMedia($anime3);
echo "✅ 3 Media berhasil ditambahkan." . PHP_EOL . PHP_EOL;

echo "=== 2. MENAMPILKAN DAFTAR MEDIA ===" . PHP_EOL;
$user->showAllMedia();
echo PHP_EOL;

echo "=== 3. MENCARI MEDIA ===" . PHP_EOL;
$user->searchMedia("frieren");
echo PHP_EOL;

echo "=== 4. INFORMASI DETAIL MEDIA ===" . PHP_EOL;
echo $anime1->getDetails() . PHP_EOL; 
echo PHP_EOL;

echo "=== 5. KOLEKSI MEDIA PENGGUNA ===" . PHP_EOL;
$user->borrowMedia($anime1);
$user->borrowMedia($anime3);
echo PHP_EOL;
$user->showMyCollection();