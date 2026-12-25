<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Portal Access Updated</title>
</head>
<body style="margin:0; padding:16px; background-color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:1.6; color:#222222;">
    <div style="max-width:600px;">
        <p style="margin:0 0 12px;">
            Hello {{ $client->contact_person ?: $client->name }},
        </p>

        <p style="margin:0 0 12px;">
            Your Global Support portal password for <strong>{{ $client->name }}</strong> ({{ $client->email }}) was updated.
        </p>

        <p style="margin:0 0 12px; font-size:13.5px; color:#333333;">
            <strong>Updated By:</strong> {{ $changedByName }}<br />
            <strong>Time (IST):</strong> {{ $changedAtIst }} IST
        </p>

        <p style="margin:0 0 12px;">
            You can sign in here: <a href="{{ $loginUrl }}" style="color:#1155cc;">{{ $loginUrl }}</a>
        </p>

        <p style="margin:0 0 16px; font-size:13px; color:#555555;">
            Please do not share your password with anyone. If you did not expect this change, please contact support.
        </p>

        <p style="margin:0; color:#333333;">
            Regards,<br />
            <strong>Global Support</strong><br />
            <span style="font-size:12.5px; color:#666666;">Vapi, Gujarat &middot; {{ config('mail.from.address') }}</span>
        </p>
    </div>
</body>
</html>
