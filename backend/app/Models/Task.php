<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    public const STATUSES = ['pending', 'in_progress', 'completed'];

    protected $fillable = ['category_id', 'title', 'description', 'status', 'due_date'];

    protected $casts = [
        'due_date' => 'date:Y-m-d',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
