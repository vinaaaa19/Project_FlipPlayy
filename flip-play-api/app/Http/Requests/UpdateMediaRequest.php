<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|string|in:anime,manga,drama,light_novel',
            'synopsis' => 'sometimes|nullable|string',
            'cover_url' => 'sometimes|nullable|string|max:2048',
        ];
    }
}
