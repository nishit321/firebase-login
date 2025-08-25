<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Kreait\Firebase\Contract\Auth as FirebaseAuth;
use Symfony\Component\HttpFoundation\Response;

class VerifyFirebaseToken
{
    public function __construct(private FirebaseAuth $auth) {}

    public function handle(Request $request, Closure $next): Response
    {
        $authorization = $request->header('Authorization');

        if (!$authorization || !str_starts_with($authorization, 'Bearer ')) {
            return response()->json(['message' => 'Missing Bearer token'], 401);
        }

        $jwt = substr($authorization, 7);

        try {
            $verifiedIdToken = $this->auth->verifyIdToken($jwt);
            $claims = $verifiedIdToken->claims();

            // Firebase ID token uses `sub` as UID; `email` and `name` may be present
            $request->attributes->set('firebase_uid', $claims->get('sub'));
            $request->attributes->set('firebase_email', $claims->get('email'));
            $request->attributes->set('firebase_name', $claims->get('name'));
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Invalid or expired token',
                'error'   => app()->hasDebugModeEnabled() ? $e->getMessage() : null,
            ], 401);
        }

        return $next($request);
    }
}
