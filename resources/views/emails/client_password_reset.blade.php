<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Portal Password</title>
</head>
<body style="margin:0; padding:16px; background-color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:1.6; color:#222222;">
    <div style="max-width:600px;">
        <p style="margin:0 0 12px;">
            Hello {{ $client->contact_person ?: $client->name }},
        </p>

        <p style="margin:0 0 12px;">
            We received a request to reset the Global Support portal password for <strong>{{ $client->name }}</strong> ({{ $client->email }}).
        </p>

        <p style="margin:0 0 12px;">
            Use this link to choose a new password (valid for 60 minutes, single use):
            <br />
            <a href="{{ $resetUrl }}" style="color:#1155cc;">Reset Password</a>
        </p>

        <p style="margin:0 0 12px; font-size:13px; color:#555555; word-break:break-all;">
            Or open this link in your browser:<br />
            <a href="{{ $resetUrl }}" style="color:#1155cc;">{{ $resetUrl }}</a>
        </p>

        <p style="margin:0 0 16px; font-size:13px; color:#555555;">
            Do not share this password reset link with anyone. If you did not request a reset, you can safely ignore this email.
        </p>

        <p style="margin:0; color:#333333;">
            Regards,<br />
            <strong>Global Support</strong><br />
            <span style="font-size:12.5px; color:#666666;">Vapi, Gujarat &middot; {{ config('mail.from.address') }}</span>
        </p>
    </div>
</body>
</html>
