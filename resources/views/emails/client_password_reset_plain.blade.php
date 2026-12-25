Hello {{ $client->contact_person ?: $client->name }},

We received a request to reset the Client Portal password for {{ $client->name }} ({{ $client->email }}).

Reset your password using the link below (valid for 60 minutes, single use):
{{ $resetUrl }}

Security Note: Do not share this password reset link with anyone. If you did not request a password reset, you can safely ignore this email.

Regards,
Global Support
Vapi, Gujarat | {{ config('mail.from.address') }}
