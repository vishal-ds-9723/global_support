<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Global Support</title>
</head>
<body style="margin:0; padding:16px; background-color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:1.6; color:#222222;">
    <div style="max-width:600px;">
        <p style="margin:0 0 12px;">
            Hello {{ $client->contact_person ?: $client->name }},
        </p>

        <p style="margin:0 0 12px;">
            Welcome to Global Support for <strong>{{ $client->name }}</strong> ({{ $client->email }}).
        </p>

        <p style="margin:0 0 12px;">
            Sign in at <a href="{{ $loginUrl }}" style="color:#1155cc;">{{ $loginUrl }}</a> using your temporary password: <strong>{{ $plainPassword }}</strong>
        </p>

        <p style="margin:0 0 16px; font-size:13px; color:#555555;">
            Please do not share your credentials with anyone and change your password after signing in.
        </p>

        <p style="margin:0; color:#333333;">
            Regards,<br />
            <strong>Global Support</strong><br />
            <span style="font-size:12.5px; color:#666666;">Vapi, Gujarat &middot; {{ config('mail.from.address') }}</span>
        </p>
    </div>
</body>
</html>
