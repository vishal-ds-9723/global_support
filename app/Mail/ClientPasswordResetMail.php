<?php

namespace App\Mail;

use App\Models\Client;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ClientPasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    public Client $client;

    public string $resetUrl;

    public function __construct(Client $client, string $resetUrl)
    {
        $this->client = $client;
        $this->resetUrl = $resetUrl;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Global Support — Client Portal Password Reset',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.client_password_reset',
            text: 'emails.client_password_reset_plain',
        );
    }
}
