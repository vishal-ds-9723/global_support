Hello {{ $client->contact_person ?: $client->name }},

Welcome to the Global Support Client Portal for {{ $client->name }}.

YOUR CREDENTIALS
Company: {{ $client->name }}
Login Email: {{ $client->email }}
Password: {{ $plainPassword }}

Security Note: Do not share your credentials with anyone. Keep your email and password private.

Sign in at: {{ $loginUrl }}

You can keep using this password or change it anytime after logging in.

Regards,
Global Support
Vapi, Gujarat | {{ config('mail.from.address') }}
