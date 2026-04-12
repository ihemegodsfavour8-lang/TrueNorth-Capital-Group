type OtpTemplateParams = {
    name?: string;
    code: string;
};

export function accountDisable2faOtpTemplate({ name, code }: OtpTemplateParams) {
    const subject = "Verify your 2FA disable request";
    const text = `Hello ${name || "Client"}, your 2FA disable verification code is ${code}.`;

    const html = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');</style>
</head>
<body style="margin:0;padding:24px 16px;background-color:#f4f6fa;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,0.05);overflow:hidden;">
  <div style="padding:32px 32px 24px;border-bottom:1px solid #eef2f6;">
    <div style="font-size:20px;font-weight:700;color:#0b2b3d;letter-spacing:-0.3px;">TrueNorth Capital Group</div>
    <div style="font-size:13px;color:#5b6e8c;margin-top:4px;">Secure investment platform</div>
  </div>
  <div style="padding:32px 32px 40px;">
    <h1 style="font-size:26px;font-weight:700;margin:0 0 8px;color:#0b2b3d;letter-spacing:-0.2px;">2FA Security Verification</h1>
    <p style="font-size:16px;color:#4a5b7a;margin:0 0 24px;line-height:1.4;">Confirm two-factor authentication disable request</p>
    <p style="font-size:16px;font-weight:500;color:#0b2b3d;margin:0 0 20px;">Hello ${name || "Client"},</p>
    <p style="font-size:15px;line-height:1.5;color:#2c3e50;margin:0 0 24px;">Use this code to verify your request to disable two-factor authentication.</p>
    <div style="text-align:center;margin:24px 0 32px;">
      <div style="display:inline-block;background:#f4f6fa;border-radius:20px;padding:16px 32px;border:1px solid #e2e8f0;">
        <span style="font-family:'SF Mono',Monaco,'Courier New',monospace;font-size:36px;font-weight:700;color:#0b2b3d;letter-spacing:8px;">${code}</span>
      </div>
    </div>
    <div style="background:#fff2e0;border-left:4px solid #ffe0b3;border-radius:12px;padding:16px 20px;margin:24px 0;font-size:14px;color:#b95b0d;line-height:1.45;">
      <strong>Security notice:</strong> If you did not request to disable 2FA, do not share this code and contact our support team immediately.
    </div>
    <p style="font-size:12px;color:#7e8c9e;margin:16px 0 0;line-height:1.4;">This code expires in 10 minutes. Never share it with anyone.</p>
  </div>
  <div style="padding:24px 32px;background-color:#fafcff;border-top:1px solid #eef2f6;text-align:center;font-size:13px;color:#6c7a91;">
    <p style="margin:0 0 8px;">© ${new Date().getFullYear()} TrueNorth Capital Group. All rights reserved.</p>
    <p style="margin:0;">Need help? <a href="#" style="color:#1e4b6e;text-decoration:none;">Contact support</a></p>
  </div>
</div>
</body>
</html>`;

    return { subject, text, html };
}