<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $fillable = ['title', 'type', 'synopsis', 'cover_url'];
    // Relasi Many-to-Many ke User
    public function users()
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }
}