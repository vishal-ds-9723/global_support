<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Domain not connected</title>
        <style>
            body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; padding: 16px; box-sizing: border-box; }
            .box { max-width: 460px; text-align: center; }
            h1 { font-size: 1.4rem; margin: 0 0 .5rem; }
            p { color: #64748b; line-height: 1.5; }
            code { background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
        </style>
    </head>
    <body>
        <div class="box">
            <h1>This domain is not set up yet</h1>
            <p><code>{{ $host }}</code> is pointing to our server, but it is not connected to any organization.</p>
            <p>If this is your domain, please ask the administrator to add it in the organization's settings.</p>
        </div>
    </body>
</html>
