import sgMail from "@sendgrid/mail";

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

interface DeadlineReminderParams {
  to: string;
  programName: string;
  university: string;
  deadline: string;
  daysLeft: number;
}

interface ScholarshipAlertParams {
  to: string;
  scholarshipName: string;
  fundingBody: string;
  amount: number;
  deadline: string;
}

export async function sendDeadlineReminder(params: DeadlineReminderParams): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    console.warn("SendGrid not configured, skipping email");
    return;
  }

  const { to, programName, university, deadline, daysLeft } = params;

  await sgMail.send({
    to,
    from: process.env.SENDGRID_FROM_EMAIL || "noreply@gradmate.app",
    subject: `Reminder: ${programName} application deadline in ${daysLeft} days`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Application Deadline Reminder</h2>
        <p>Don't forget! Your application to <strong>${programName}</strong> at <strong>${university}</strong> is due in <strong>${daysLeft} days</strong>.</p>
        <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">View Dashboard</a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">You're receiving this email because you enabled reminders for this program in GradMate.</p>
      </div>
    `,
  });
}

export async function sendScholarshipAlert(params: ScholarshipAlertParams): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    console.warn("SendGrid not configured, skipping email");
    return;
  }

  const { to, scholarshipName, fundingBody, amount, deadline } = params;

  await sgMail.send({
    to,
    from: process.env.SENDGRID_FROM_EMAIL || "noreply@gradmate.app",
    subject: `New Scholarship Match: ${scholarshipName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">New Scholarship Match Found!</h2>
        <p>A new scholarship matching your profile has been added to GradMate.</p>
        <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <h3>${scholarshipName}</h3>
          <p><strong>Funding Body:</strong> ${fundingBody}</p>
          <p><strong>Amount:</strong> $${amount.toLocaleString()}/year</p>
          <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/scholarships" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none;">View Scholarships</a>
      </div>
    `,
  });
}
