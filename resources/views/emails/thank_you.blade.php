<x-mail::message>
# Thank You for Registering!

Dear {{ $submission->data['person_name'] ?? 'Participant' }},

Thank you for successfully registering for the seminar **{{ $organization->name }}**.

We have attached your invitation card to this email for your reference.

<x-mail::panel>
**Event Details:**
- **Topic:** The New Labour Codes
- **Date:** 15th October 2026 (Thursday)
- **Time:** 09:30 AM to 02:00 PM
- **Venue:** Vapi Industries Association (VIA) Vapi, Gujarat
</x-mail::panel>

We look forward to welcoming you!

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
