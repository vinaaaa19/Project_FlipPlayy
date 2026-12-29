<?php

use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

// Rute CRUD standar
Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->whereNumber('media');

// Rute Custom Action (Attach/Detach)
Route::middleware('auth:api')->group(function () {
    Route::post('/users/{user}/media/{media}', [MediaController::class, 'attachMedia']);
    Route::delete('/users/{user}/media/{media}', [MediaController::class, 'detachMedia']);
    Route::get('/users/{user}/collection', [MediaController::class, 'getUserCollection']);
});

// Authentication Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

// Creator Studio Routes
Route::middleware(['auth:api', 'role:creator'])->group(function () {
    Route::apiResource('creator/media', MediaController::class);

    Route::post('creator/upload', [MediaController::class, 'upload']);
});