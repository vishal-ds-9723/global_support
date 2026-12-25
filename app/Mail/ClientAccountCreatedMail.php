<?php

namespace App\Mail;

use App\Models\Client;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ClientAccountCreatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public Client $client;

    public string $setupUrl;

    public function __construct(Client $client, string $setupUrl)
    {
        $this->client = $client;
        $this->setupUrl = $setupUrl;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Welcome to Global Support — Set Up Your Account',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.client_account_created',
            text: 'emails.client_account_created_plain',
        );
    }
}
