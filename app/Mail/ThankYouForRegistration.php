<?php

namespace App\Mail;

use App\Models\OrganizationSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ThankYouForRegistration extends Mailable
{
    use Queueable, SerializesModels;

    public $submission;
    public $organization;

    public function __construct(OrganizationSubmission $submission)
    {
        $this->submission = $submission;
        $this->organization = $submission->organization;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Thank You for Registration - ' . $this->organization->name,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.thank_you',
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromPath(public_path('assets/via.jpeg'))
                ->as('Invitation.jpeg')
                ->withMime('image/jpeg'),
        ];
    }
}
