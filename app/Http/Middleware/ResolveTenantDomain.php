<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Request kis domain par aayi: main domain = pura system, client ka custom domain = sirf us organization ka form + admin panel.
 * Tenant organization app('tenant') me milta hai (main domain par null).
 */
class ResolveTenantDomain
{
    public function handle(Request $request, Closure $next): Response
    {
        $host = strtolower($request->getHost());

        if (in_array($host, config('app.main_domains'), true)) {
            app()->instance('tenant', null);

            return $next($request);
        }

        $tenant = Organization::where('custom_domain', $host)->first();

        if (! $tenant) {
            $message = "The domain {$host} is not connected to any organization.";

            return $request->is('api/*') || $request->expectsJson()
                ? response()->json(['success' => false, 'message' => $message], 404)
                : response()->view('domain-not-connected', ['host' => $host], 404);
        }

        app()->instance('tenant', $tenant);

        // Domain pehli baar sahi chala to connected maan lo
        if (! $tenant->domain_verified_at) {
            $tenant->forceFill(['domain_verified_at' => now()])->saveQuietly();
        }

        return $next($request);
    }
}
