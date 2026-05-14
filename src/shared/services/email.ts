import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

function createSesClient(): SESClient | null {
  if (!process.env.AWS_SES_ACCESS_KEY_ID || !process.env.AWS_SES_SECRET_ACCESS_KEY) {
    return null;
  }

  return new SESClient({
    region: process.env.AWS_SES_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_SES_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY,
    },
  });
}

const sesClient = createSesClient();
const fromAddress = process.env.SMTP_FROM || 'noreply@dermalyze.com';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!sesClient) {
    console.log(`[Email Dev] To: ${to}, Subject: ${subject}`);
    console.log(`[Email Dev] Body: ${html}`);
    return;
  }

  const command = new SendEmailCommand({
    Source: fromAddress,
    Destination: { ToAddresses: [to] },
    Message: {
      Subject: { Data: subject },
      Body: { Html: { Data: html } },
    },
  });

  await sesClient.send(command);
}

export async function sendOtpEmail(to: string, code: string): Promise<void> {
  const safeCode = escapeHtml(code);
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2>Dermalyze - Verification Code</h2>
      <p>Your verification code is:</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px;">${safeCode}</div>
      <p style="color: #666; margin-top: 16px;">This code expires in 5 minutes.</p>
    </div>
  `;

  await sendEmail(to, 'Dermalyze - Verification Code', html);
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const safeName = escapeHtml(name);
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2>Welcome to Dermalyze!</h2>
      <p>Hi ${safeName},</p>
      <p>Your account has been created successfully. You can now scan cosmetic products and get personalized ingredient analysis.</p>
      <p>Stay safe, stay beautiful!</p>
      <p style="color: #666;">The Dermalyze Team</p>
    </div>
  `;

  await sendEmail(to, 'Welcome to Dermalyze!', html);
}
