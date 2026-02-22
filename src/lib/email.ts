// Resend Email Utility for ClinAssist Follow-up System
// Install: npm install resend @react-email/components

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "noreply@cavista.health";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

interface MedicationSummary {
  name: string;
  dosage: string;
  doctorName: string;
  startDate: string;
  endDate: string;
  dosesTaken: number;
  totalDoses: number;
  adherencePercent: number;
}

interface SendFollowUpEmailParams {
  patientEmail: string;
  patientFirstName: string;
  followupId: string;
  token: string;
  medications: MedicationSummary[];
  overallAdherence: number;
}

export async function sendFollowUpEmail({
  patientEmail,
  patientFirstName,
  followupId,
  token,
  medications,
  overallAdherence,
}: SendFollowUpEmailParams) {
  const feelingBetterUrl = `${APP_URL}/followup/respond?followupId=${followupId}&response=feeling-better&token=${token}`;
  const needRevisitUrl = `${APP_URL}/followup/respond?followupId=${followupId}&response=need-revisit&token=${token}`;

  // Build medication summary HTML
  const medSummaryHtml = medications
    .map(
      (med, i) => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
        <p style="margin: 0; font-weight: 700; color: #1e293b; font-size: 14px;">${i + 1}. ${med.name}</p>
        <p style="margin: 4px 0 0; color: #64748b; font-size: 12px;">
          ${med.dosage} · Prescribed by ${med.doctorName}<br/>
          ${med.startDate} → ${med.endDate}<br/>
          Doses taken: ${med.dosesTaken} of ${med.totalDoses} (${med.adherencePercent}%)
        </p>
      </td>
    </tr>
  `,
    )
    .join("");

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #059669, #10b981); padding: 32px; text-align: center;">
        <h1 style="margin: 0; color: white; font-size: 24px; font-weight: 800;">ClinAssist</h1>
        <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Smart EMR & Diagnostic Assistant</p>
      </div>

      <!-- Main Content -->
      <div style="padding: 32px;">
        <h2 style="margin: 0 0 8px; color: #1e293b; font-size: 20px; font-weight: 800;">
          Hi ${patientFirstName},
        </h2>
        <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
          All your prescribed medications have been completed! We'd like to check in with you.
        </p>

        <!-- Questions -->
        <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px; font-weight: 700; color: #1e293b; font-size: 14px;">📋 Quick questions:</p>
          <ul style="margin: 0; padding-left: 20px; color: #64748b; font-size: 14px; line-height: 1.8;">
            <li>Did you consume all your prescribed doses?</li>
            <li>How are you feeling now?</li>
          </ul>
        </div>

        <!-- CTA Buttons -->
        <div style="text-align: center; margin: 32px 0;">
          <a href="${feelingBetterUrl}" style="display: inline-block; padding: 14px 32px; background: #059669; color: white; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 14px; margin-bottom: 12px;">
            ✅ I'm Feeling Better
          </a>
          <br/><br/>
          <a href="${needRevisitUrl}" style="display: inline-block; padding: 14px 32px; background: #3b82f6; color: white; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 14px;">
            🔄 I Need to Revisit
          </a>
        </div>

        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 24px;">
          If you need to revisit, we'll take you to the appointment booking page.
        </p>

        <!-- Treatment Summary -->
        <div style="border-top: 2px solid #f1f5f9; padding-top: 24px; margin-top: 24px;">
          <h3 style="margin: 0 0 16px; color: #1e293b; font-size: 16px; font-weight: 700;">
            📊 Your Treatment Summary
          </h3>
          <table style="width: 100%; border-collapse: collapse;">
            ${medSummaryHtml}
          </table>
          <div style="background: #f0fdf4; border-radius: 8px; padding: 12px; margin-top: 16px; text-align: center;">
            <p style="margin: 0; color: #059669; font-weight: 700; font-size: 14px;">
              Overall Adherence: ${overallAdherence}%
            </p>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="background: #f8fafc; padding: 20px 32px; border-top: 1px solid #f1f5f9;">
        <p style="margin: 0; color: #94a3b8; font-size: 11px; text-align: center; line-height: 1.6;">
          This is an automated follow-up from ClinAssist Smart EMR.<br/>
          If you have any concerns, please contact your healthcare provider directly.<br/><br/>
          © ${new Date().getFullYear()} ClinAssist Health Team
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: `ClinAssist Health <${FROM_EMAIL}>`,
      to: [patientEmail],
      subject: "Follow-up: Your treatment is complete — How are you feeling?",
      html: htmlBody,
    });

    if (error) {
      console.error("[ClinAssist Email] Failed to send follow-up:", error);
      return { success: false, error };
    }

    console.log("[ClinAssist Email] Follow-up sent successfully:", data?.id);
    return { success: true, emailId: data?.id };
  } catch (err) {
    console.error("[ClinAssist Email] Exception sending follow-up:", err);
    return { success: false, error: err };
  }
}

export async function sendReminderEmail(
  params: SendFollowUpEmailParams,
) {
  // Same email with different subject line
  // In production, this would modify the subject and add a "This is a reminder" note
  return sendFollowUpEmail(params);
}
