<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Journal des actions, en lecture seule. */
class AuditLogController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'author' => ['nullable', 'string', 'max:120'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $page = AuditLog::query()
            ->when($filters['author'] ?? null, fn ($q, $author) => $q->where('author', $author))
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->whereAny(['action', 'object', 'before', 'after'], 'like', "%{$search}%"))
            ->latest('id')
            ->paginate(20);

        return response()->json([
            'data' => $page->getCollection()->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'at' => $log->created_at->toIso8601String(),
                'by' => $log->author,
                'action' => $log->action,
                'object' => $log->object,
                'before' => $log->before,
                'after' => $log->after,
            ]),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'per_page' => $page->perPage(), 'total' => $page->total()],
            'authors' => AuditLog::distinct()->orderBy('author')->pluck('author'),
        ]);
    }
}
