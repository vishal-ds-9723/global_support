<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Route ka {organization} sirf Super Admin ya us organization se connected admin hi khol sakta hai.
 */
class EnsureOrganizationAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $organization = $request->route('organization');

        if ($organization instanceof Organization && ! $organization->isAccessibleBy($request->user())) {
            return response()->json(['success' => false, 'message' => 'You are not connected to this organization.'], 403);
        }

        return $next($request);
    }
}
