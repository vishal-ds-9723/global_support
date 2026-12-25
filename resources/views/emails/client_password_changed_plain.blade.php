Hello {{ $client->contact_person ?: $client->name }},

Your Global Support portal password for {{ $client->name }} ({{ $client->email }}) was updated by an administrator.

Updated By: {{ $changedByName }}
Time (IST): {{ $changedAtIst }} IST

You can sign in using your updated password or reset it anytime from Forgot Password. Please do not share your password with anyone.

Portal link: {{ $loginUrl }}

Regards,
Global Support
Vapi, Gujarat | {{ config('mail.from.address') }}
