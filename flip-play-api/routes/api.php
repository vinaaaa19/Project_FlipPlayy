<?php

use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

// Rute CRUD standar
Route::apiResource('media', MediaController::class)->whereNumber('media');

// Rute Custom Action (Attach/Detach)
Route::post('/users/{user}/media/{media}', [MediaController::class, 'attachMedia']);
Route::delete('/users/{user}/media/{media}', [MediaController::class, 'detachMedia']);
Route::get('/users/{user}/collection', [MediaController::class, 'getUserCollection']);