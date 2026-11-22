<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;

class MediaController extends Controller
{
    // 1. READ ALL
            public function index(Request $request)
                {
                    $query = Media::with('users');

                    if ($request->has('search')) {
                        $search = $request->search;
                        $query->where('title', 'like', "%{$search}%");
                    }
                    
                    $media = $query->get(); 
                    
                    return MediaResource::collection($media);
                }

    // 2. CREATE
    public function store(StoreMediaRequest $request)
    {
        $media = Media::create($request->validated());
        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // 3. READ ONE
        public function show($id) // <-- Ganti Media $media menjadi $id
    {
        $media = Media::with('users')->findOrFail($id); // <-- Cari manual berdasarkan ID
        return new MediaResource($media);
    }

    // 4. UPDATE
        public function update(StoreMediaRequest $request, $id) // Ganti Media $media menjadi $id
    {
        $media = Media::findOrFail($id); // Cari manual
        $media->update($request->validated());
        return new MediaResource($media);
    }

    // 5. DELETE
    public function destroy($id) // <-- Ganti Media $media menjadi $id
    {
        $media = Media::findOrFail($id); 
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus'], 200);
    }

    // 6. CUSTOM ACTION: Attach Media ke User
        public function attachMedia(User $user, Media $media)
    {
        if ($user->media()->where('media_id', $media->id)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 400);
        }

        $user->media()->attach($media->id);
        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi'], 200);
    }

    // 7. CUSTOM ACTION: Detach Media dari User
    public function detachMedia(User $user, Media $media)
    {
        $user->media()->detach($media->id);
        return response()->json(['message' => 'Media berhasil dihapus dari koleksi'], 200);
    }

        // 8. CUSTOM ACTION: Menampilkan Koleksi Media Milik User
    public function getUserCollection(User $user)
    {
        $user->load('media');
        
        return response()->json([
            'message' => 'Koleksi media milik ' . $user->name,
            'data' => $user->media
        ], 200);
    }
}