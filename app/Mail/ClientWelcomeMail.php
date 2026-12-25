<?php

namespace App\Mail;

use App\Models\Client;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ClientWelcomeMail extends Mailable
{
    use Queueable, SerializesModels;

    public Client $client;

    public string $plainPassword;

    public string $loginUrl;

    public function __construct(Client $client, string $plainPassword, ?string $loginUrl = null)
    {
        $this->client = $client;
        $this->plainPassword = $plainPassword;
        $this->loginUrl = $loginUrl ?: url('/login');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Welcome to Global Support — Portal Account Ready',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.client_welcome',
            text: 'emails.client_welcome_plain',
        );
    }
}
