Hello {{ $client->contact_person ?: $client->name }},

Your client account for {{ $client->name }} ({{ $client->email }}) has been created on Global Support.

Please set your own password using the setup link below (valid for 60 minutes):
{{ $setupUrl }}

For your security, please do not share this setup link with anyone. If it expires, you can request a fresh link from Forgot Password on the login page.

Regards,
Global Support
Vapi, Gujarat | {{ config('mail.from.address') }}
