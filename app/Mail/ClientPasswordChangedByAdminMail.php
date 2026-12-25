<?php

namespace App\Mail;

use App\Models\Client;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ClientPasswordChangedByAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public Client $client;

    public string $changedByName;

    public string $changedAtIst;

    public string $loginUrl;

    public string $plainPassword;

    public function __construct(Client $client, string $changedByName, string $changedAtIst, ?string $loginUrl = null, string $plainPassword = '')
    {
        $this->client = $client;
        $this->changedByName = $changedByName;
        $this->changedAtIst = $changedAtIst;
        $this->loginUrl = $loginUrl ?: url('/login');
        $this->plainPassword = $plainPassword;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Global Support — Client Portal Access Updated',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.client_password_changed',
            text: 'emails.client_password_changed_plain',
        );
    }
}
