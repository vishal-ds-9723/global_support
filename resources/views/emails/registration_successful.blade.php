<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registration Confirmation</title>
    <!--[if mso]>
    <style type="text/css">
        table {border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
        table td {border-collapse:collapse;}
    </style>
    <![endif]-->
    <style type="text/css">
        body, p, h1, h2, h3, h4, h5, h6 { margin: 0; padding: 0; }
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; background-color: #f4f7f6; color: #333333; }
        img { border: none; -ms-interpolation-mode: bicubic; max-width: 100%; }
        
        .email-wrapper { width: 100%; background-color: #f4f7f6; padding: 40px 0; }
        .email-container { max-width: 650px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); }
        
        /* Header */
        .header { background-color: #ffffff; padding: 30px; text-align: center; border-bottom: 3px solid #8CC63F; }
        .header img { max-height: 80px; }
        
        /* Hero Section */
        .hero { background: linear-gradient(135deg, #002B52, #004B8D); padding: 40px 30px; text-align: center; color: #ffffff; }
        .hero h1 { font-size: 28px; font-weight: 600; letter-spacing: 0.5px; margin-bottom: 10px; }
        .hero p { font-size: 16px; opacity: 0.9; }

        /* Content Body */
        .content-body { padding: 40px 40px 20px 40px; }
        .greeting { font-size: 20px; font-weight: 600; color: #003B70; margin-bottom: 20px; }
        
        .intro-text { font-size: 16px; line-height: 1.6; color: #4A5568; margin-bottom: 30px; }
        .event-title { font-size: 18px; font-weight: bold; color: #002B52; display: block; margin-top: 10px; margin-bottom: 5px; }
        
        /* Event Details Card */
        .details-card { background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 25px; margin-bottom: 30px; }
        .details-card h3 { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #718096; margin-bottom: 15px; border-bottom: 1px solid #E2E8F0; padding-bottom: 10px; }
        
        .detail-row { margin-bottom: 15px; display: table; width: 100%; }
        .detail-icon { display: table-cell; width: 30px; vertical-align: middle; text-align: left; }
        .detail-text { display: table-cell; vertical-align: middle; font-size: 15px; color: #2D3748; line-height: 1.5; }
        .detail-text strong { color: #1A202C; }

        /* Important Note Box */
        .note-box { background-color: #E8F2D5; border-left: 4px solid #8CC63F; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 30px; }
        .note-box h4 { color: #2F855A; font-size: 15px; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
        .note-box p { color: #3F602B; font-size: 14px; line-height: 1.5; }

        .closing { font-size: 16px; color: #4A5568; line-height: 1.6; padding-bottom: 40px; border-bottom: 1px solid #E2E8F0; }

        /* Footer */
        .footer { padding: 30px 40px; background-color: #F8FAFC; text-align: center; }
        .footer-logo { font-size: 18px; font-weight: bold; color: #003B70; margin-bottom: 5px; }
        .footer-tagline { font-size: 13px; color: #718096; font-style: italic; margin-bottom: 20px; }
        
        .footer-disclaimer { font-size: 12px; color: #A0AEC0; line-height: 1.5; }

        @media screen and (max-width: 600px) {
            .email-container { width: 100% !important; border-radius: 0 !important; }
            .content-body, .footer { padding: 30px 20px !important; }
        }
    </style>
</head>
<body>
    <table class="email-wrapper" width="100%" cellpadding="0" cellspacing="0" role="presentation">
        <tr>
            <td align="center">
                <table class="email-container" width="100%" cellpadding="0" cellspacing="0" role="presentation">
                    
                    <!-- Header with Logo -->
                    <tr>
                        <td class="header">
                            <h2 style="color: #003B70; margin: 0; font-size: 24px; letter-spacing: 1px;">VAPI INDUSTRIES ASSOCIATION</h2>
                        </td>
                    </tr>

                    <!-- Hero Banner -->
                    <tr>
                        <td class="hero">
                            <h1>Registration Confirmed</h1>
                            <p>Thank you for securing your spot at our upcoming seminar.</p>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td class="content-body">
                            <div class="greeting">Dear {{ $participant->full_name }},</div>
                            
                            <div class="intro-text">
                                We are thrilled to confirm your registration for the upcoming seminar:
                                <span class="event-title">"The New Code: The Occupational Safety, Health and Working Conditions Code, 2020"</span>
                                <span style="font-size: 13px; color: #718096;">Organized by Vapi Industries Association (VIA) in association with the Directorate of Industrial Safety & Health, Government of Gujarat.</span>
                            </div>

                            <!-- Beautiful Event Details Card -->
                            <div class="details-card">
                                <h3>Event Details</h3>
                                
                                <div class="detail-row">
                                    <div class="detail-icon"><img src="https://img.icons8.com/ios-filled/24/003B70/calendar.png" width="18" alt="Date"></div>
                                    <div class="detail-text"><strong>Date:</strong> 11th September 2026 (Friday)</div>
                                </div>
                                
                                <div class="detail-row">
                                    <div class="detail-icon"><img src="https://img.icons8.com/ios-filled/24/003B70/clock.png" width="18" alt="Time"></div>
                                    <div class="detail-text"><strong>Time:</strong> 09:30 AM to 02:00 PM</div>
                                </div>
                                
                                <div class="detail-row" style="margin-bottom: 0;">
                                    <div class="detail-icon"><img src="https://img.icons8.com/ios-filled/24/003B70/marker.png" width="18" alt="Location"></div>
                                    <div class="detail-text"><strong>Venue:</strong> Vapi Industries Association (VIA)<br><span style="font-size: 13px; color: #718096; margin-top: 4px; display: inline-block;">VIA House, Vapi, Gujarat, India</span></div>
                                </div>
                            </div>

                            <!-- Highlighted Note -->
                            <div class="note-box">
                                <h4>Important Information</h4>
                                <p>Following the conclusion of the seminar, all presentation materials (PPT), relevant documents, and useful resources discussed during the session will be sent directly to your registered email address (<strong>{{ $participant->email }}</strong>).</p>
                            </div>

                            <div class="closing">
                                We warmly welcome your participation and look forward to an insightful session with you.
                                <br><br>
                                Best Regards,<br>
                                <strong>Organizing Committee, VIA</strong>
                            </div>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td class="footer">
                            <div class="footer-logo">Vapi Industries Association</div>
                            <div class="footer-tagline">"Together for a Stronger Tomorrow"</div>
                            <div class="footer-disclaimer">
                                This is an automated message confirming your registration. Please do not reply directly to this email. For any queries, contact the VIA administrative desk.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
