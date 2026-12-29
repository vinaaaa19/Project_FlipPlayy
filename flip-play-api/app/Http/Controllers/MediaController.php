<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Http\Requests\UpdateMediaRequest;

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
        public function show($id) 
    {
        $media = Media::with('users')->findOrFail($id); 
        return new MediaResource($media);
    }

    // 4. UPDATE
        public function update(UpdateMediaRequest $request, $id)
{
    $media = Media::findOrFail($id);
    $media->update($request->validated());

    return new MediaResource($media);
}

    // 5. DELETE
    public function destroy($id) 
    {
        $media = Media::findOrFail($id); 
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus'], 200);
    }

    // 6. UPLOAD FILE
public function upload(Request $request)
{
    $request->validate([
        'file' => 'required|image|mimes:jpg,jpeg,png|max:5120',
    ]);

    $path = $request->file('file')->store('media', 'public');

    $url = asset('storage/' . $path);

    return response()->json([
        'message' => 'Cover berhasil diupload',
        'url' => $url,
    ], 201);
}

    // 6. CUSTOM ACTION: Attach Media ke User
        public function attachMedia(User $user, Media $media, Request $request)
{
    if ($request->user()->id !== $user->id) {
        return response()->json([
            'message' => 'Tidak memiliki akses ke koleksi pengguna lain'
        ], 403);
    }

    if ($user->media()->where('media_id', $media->id)->exists()) {
        return response()->json([
            'message' => 'Media sudah ada di koleksi'
        ], 400);
    }

    $user->media()->attach($media->id);

    return response()->json([
        'message' => 'Media berhasil ditambahkan ke koleksi'
    ], 200);
}

    // 7. CUSTOM ACTION: Detach Media dari User
    public function detachMedia(User $user, Media $media, Request $request)
{
    if ($request->user()->id !== $user->id) {
        return response()->json([
            'message' => 'Tidak memiliki akses ke koleksi pengguna lain'
        ], 403);
    }

    $user->media()->detach($media->id);

    return response()->json([
        'message' => 'Media berhasil dihapus dari koleksi'
    ], 200);
}


        // 8. CUSTOM ACTION: Menampilkan Koleksi Media Milik User
    public function getUserCollection(User $user, Request $request)
{
    if ($request->user()->id !== $user->id) {
        return response()->json([
            'message' => 'Tidak memiliki akses ke koleksi pengguna lain'
        ], 403);
    }

    $user->load('media');

    return response()->json([
        'message' => 'Koleksi media milik ' . $user->name,
        'data' => $user->media
    ], 200);
}

}