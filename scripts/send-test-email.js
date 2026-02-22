const { Resend } = require("resend");

const resend = new Resend("re_4JSr846Q_PgYJGXwLmonU5B2792FSqE4Z");

async function main() {
  const { data, error } = await resend.emails.send({
    from: "ClinAssist Health <onboarding@resend.dev>",
    to: ["pkbhopi132@gmail.com"],
    subject:
      "ClinAssist Follow-up: Your treatment is complete — How are you feeling?",
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:Segoe UI,Tahoma,Geneva,Verdana,sans-serif;background-color:#f8fafc;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
<div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">

<div style="background:linear-gradient(135deg,#059669,#10b981);padding:32px;text-align:center;">
<h1 style="margin:0;color:white;font-size:24px;font-weight:800;">ClinAssist</h1>
<p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;">Smart EMR &amp; Diagnostic Assistant</p>
</div>

<div style="padding:32px;">
<h2 style="margin:0 0 8px;color:#1e293b;font-size:20px;font-weight:800;">Hi Ranjeet,</h2>
<p style="color:#64748b;font-size:14px;line-height:1.6;">All your prescribed medications have been completed! We'd like to check in with you.</p>

<div style="background:#f8fafc;border-radius:12px;padding:20px;margin:24px 0;">
<p style="margin:0 0 8px;font-weight:700;color:#1e293b;font-size:14px;">📋 Quick questions:</p>
<ul style="margin:0;padding-left:20px;color:#64748b;font-size:14px;line-height:1.8;">
<li>Did you consume all your prescribed doses?</li>
<li>How are you feeling now?</li>
</ul>
</div>

<div style="text-align:center;margin:32px 0;">
<a href="http://localhost:3000/followup/respond?followupId=FU-TEST-001&response=feeling-better&token=test-token-abc" style="display:inline-block;padding:14px 32px;background:#059669;color:white;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;margin-bottom:12px;">✅ I'm Feeling Better</a>
<br/><br/>
<a href="http://localhost:3000/followup/respond?followupId=FU-TEST-001&response=need-revisit&token=test-token-abc" style="display:inline-block;padding:14px 32px;background:#3b82f6;color:white;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;">🔄 I Need to Revisit</a>
</div>

<p style="color:#94a3b8;font-size:12px;text-align:center;margin-bottom:24px;">If you need to revisit, we'll take you to the appointment booking page.</p>

<div style="border-top:2px solid #f1f5f9;padding-top:24px;margin-top:24px;">
<h3 style="margin:0 0 16px;color:#1e293b;font-size:16px;font-weight:700;">📊 Your Treatment Summary</h3>
<table style="width:100%;border-collapse:collapse;">
<tr><td style="padding:12px 0;border-bottom:1px solid #f1f5f9;">
<p style="margin:0;font-weight:700;color:#1e293b;font-size:14px;">1. Amoxicillin 250mg</p>
<p style="margin:4px 0 0;color:#64748b;font-size:12px;">Twice daily · Prescribed by Dr. Sakshi Deshmukh<br/>Jun 1, 2025 → Jun 14, 2025<br/>Doses taken: 26 of 28 (93%)</p>
</td></tr>
<tr><td style="padding:12px 0;border-bottom:1px solid #f1f5f9;">
<p style="margin:0;font-weight:700;color:#1e293b;font-size:14px;">2. Lisinopril 10mg</p>
<p style="margin:4px 0 0;color:#64748b;font-size:12px;">Once daily · Prescribed by Dr. Rishabh Rai<br/>May 15, 2025 → Aug 15, 2025<br/>Doses taken: 85 of 92 (92%)</p>
</td></tr>
<tr><td style="padding:12px 0;border-bottom:1px solid #f1f5f9;">
<p style="margin:0;font-weight:700;color:#1e293b;font-size:14px;">3. Ibuprofen 400mg</p>
<p style="margin:4px 0 0;color:#64748b;font-size:12px;">As needed · Prescribed by Dr. Pratik Bhopi<br/>May 1, 2025 → May 31, 2025<br/>Doses taken: 25 of 30 (83%)</p>
</td></tr>
</table>
<div style="background:#f0fdf4;border-radius:8px;padding:12px;margin-top:16px;text-align:center;">
<p style="margin:0;color:#059669;font-weight:700;font-size:14px;">Overall Adherence: 89%</p>
</div>
</div>
</div>

<div style="background:#f8fafc;padding:20px 32px;border-top:1px solid #f1f5f9;">
<p style="margin:0;color:#94a3b8;font-size:11px;text-align:center;line-height:1.6;">This is an automated follow-up from ClinAssist Smart EMR.<br/>If you have any concerns, please contact your healthcare provider directly.<br/><br/>© 2026 ClinAssist Health Team</p>
</div>

</div>
</div>
</body>
</html>`,
  });

  if (error) {
    console.error("Email Error:", JSON.stringify(error, null, 2));
    process.exit(1);
  }

  console.log("Email sent successfully!");
  console.log("Email ID:", data.id);
}

main().catch(console.error);
