<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Task;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = collect(['Work', 'Personal', 'Urgent', 'Health'])
            ->map(fn (string $name) => Category::create(['name' => $name]));

        $samples = [
            ['Work', 'Prepare sprint demo', 'pending', '+3 days'],
            ['Work', 'Review pull requests', 'in_progress', '+1 day'],
            ['Personal', 'Pay electricity bill', 'completed', '-2 days'],
            ['Urgent', 'Fix production login bug', 'in_progress', 'today'],
            ['Health', 'Book dentist appointment', 'pending', '+7 days'],
        ];

        foreach ($samples as [$categoryName, $title, $status, $due]) {
            Task::create([
                'category_id' => $categories->firstWhere('name', $categoryName)->id,
                'title' => $title,
                'description' => "Sample task: {$title}.",
                'status' => $status,
                'due_date' => date('Y-m-d', strtotime($due)),
            ]);
        }
    }
}
