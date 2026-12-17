const nodemailer = require('nodemailer');

/* ── Transporter ── */
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT  || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/* Verify SMTP connection on startup */
transporter.verify((err) => {
  if (err) {
    console.error('❌ SMTP connection failed:', err.message);
    console.error('   Check SMTP_USER / SMTP_PASS in server/.env');
  } else {
    console.log('✅ SMTP connection verified —', process.env.SMTP_USER);
  }
});

/* ── Send sell-request rejection email ── */
exports.sendRejectionEmail = async ({ to, name, title, category, price, unit, city, adminNote }) => {
  const categoryLabel = category === 'ewaste' ? 'E-Waste' : (category || '').charAt(0).toUpperCase() + (category || '').slice(1);
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: `Update on your sell request — - ScrapConnect`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:#002F34;padding:28px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:26px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>

        <!-- Status banner -->
        <tr>
          <td style="background:#fef2f2;padding:18px 32px;text-align:center;border-bottom:1px solid #fecaca;">
            <p style="margin:0;font-size:20px;font-weight:900;color:#991b1b;letter-spacing:-.3px;">
              Listing Not Approved
            </p>
            <p style="margin:6px 0 0;color:#b91c1c;font-size:13px;">
              After review, we were unable to approve this listing at this time.
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 32px 24px;">
            <p style="margin:0 0 20px;color:#374151;font-size:15px;line-height:1.7;">
              Hi <strong>${name}</strong>,
            </p>
            <p style="margin:0 0 24px;color:#6b7280;font-size:14px;line-height:1.75;">
              Thank you for submitting your sell request on - ScrapConnect. After reviewing your listing,
              our team was <strong style="color:#dc2626;">unable to approve</strong> it at this time.
              Please review the details and reason below, then feel free to resubmit with the required changes.
            </p>

            <!-- Listing summary -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-bottom:24px;">
              <tr>
                <td style="background:#374151;padding:10px 16px;">
                  <p style="margin:0;color:#f9fafb;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Your Listing</p>
                </td>
              </tr>
              <tr>
                <td style="padding:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;width:110px;">Title</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:600;">${title}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Category</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${categoryLabel}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Asking Price</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:700;">&#8377;${price ? Number(price).toLocaleString('en-IN') : '—'} / ${unit || 'kg'}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Location</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${city || '—'}</td>
                    </tr>
                    ${adminNote ? `
                    <tr>
                      <td colspan="2" style="padding:10px 0 0;">
                        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:10px 12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#991b1b;text-transform:uppercase;letter-spacing:1px;">Reason / Admin Note</p>
                          <p style="margin:0;font-size:13px;color:#7f1d1d;line-height:1.6;">${adminNote}</p>
                        </div>
                      </td>
                    </tr>` : ''}
                  </table>
                </td>
              </tr>
            </table>

            <!-- What to do next -->
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#1e40af;text-transform:uppercase;letter-spacing:.8px;">What you can do</p>
              <ul style="margin:0;padding-left:18px;color:#3b82f6;font-size:13px;line-height:1.9;">
                <li>Review the admin note and correct any issues with your listing.</li>
                <li>Ensure your title and description are clear and accurate.</li>
                <li>Provide correct pricing, condition, and contact details.</li>
                <li>Resubmit your listing — we'd love to help you sell!</li>
              </ul>
            </div>

            <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.7;">
              If you believe this was a mistake or need more information, please contact our support team.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0 0 4px;color:#bbb;font-size:12px;">You're receiving this because you posted a sell request on - ScrapConnect.</p>
            <p style="margin:0;color:#bbb;font-size:11px;">&copy; ${new Date().getFullYear()} - ScrapConnect &mdash; India's trusted scrap marketplace</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Send password-reset email ── */
/* ── Send password-reset OTP email ── */
exports.sendOtpEmail = async ({ to, name, otp }) => {
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: `${otp} is your - ScrapConnect password reset OTP`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:#002F34;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:24px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 32px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#111;font-size:20px;">Hi ${name},</h2>
            <p style="margin:0 0 28px;color:#555;line-height:1.65;font-size:15px;">
              Use the OTP below to reset your - ScrapConnect password.<br/>
              It expires in <strong>10 minutes</strong>.
            </p>

            <!-- OTP box -->
            <div style="background:#f0fffe;border:2px dashed #23E5DB;border-radius:16px;padding:24px 40px;display:inline-block;margin-bottom:28px;">
              <p style="margin:0 0 6px;color:#888;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Your OTP</p>
              <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:12px;color:#002F34;">${otp}</p>
            </div>

            <p style="margin:0;color:#999;font-size:13px;">
              If you didn't request this, you can safely ignore this email.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0;color:#bbb;font-size:12px;">
              This OTP is valid for 10 minutes only. Do not share it with anyone.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Notify admin/staff about a new sell-request post ── */
exports.sendNewPostAdminEmail = async ({ to, sellerName, sellerPhone, sellerEmail, title, category, price, unit, city }) => {
  const categoryLabel = category === 'ewaste' ? 'E-Waste' : (category || '').charAt(0).toUpperCase() + (category || '').slice(1);
  const toList = Array.isArray(to) ? to : [to];
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to:      toList.join(', '),
    subject: `[New Post] ${title} — Action Required`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:#002F34;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:24px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">Admin Panel Notification</p>
          </td>
        </tr>

        <!-- Alert banner -->
        <tr>
          <td style="background:#eff6ff;padding:14px 32px;border-bottom:1px solid #bfdbfe;text-align:center;">
            <p style="margin:0;font-size:16px;font-weight:800;color:#1d4ed8;">New Sell Request Submitted</p>
            <p style="margin:4px 0 0;color:#3b82f6;font-size:13px;">Please review and approve or reject this listing.</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:28px 32px 20px;">

            <!-- Listing card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-bottom:20px;">
              <tr>
                <td style="background:#002F34;padding:10px 16px;">
                  <p style="margin:0;color:#FFCD1E;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Listing Details</p>
                </td>
              </tr>
              <tr>
                <td style="padding:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;width:110px;">Title</td>
                      <td style="padding:5px 0;color:#111827;font-size:14px;font-weight:700;">${title}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Category</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${categoryLabel}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Asking Price</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:700;">&#8377;${price ? Number(price).toLocaleString('en-IN') : '—'} / ${unit || 'kg'}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Location</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${city || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Seller card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-bottom:20px;">
              <tr>
                <td style="background:#374151;padding:10px 16px;">
                  <p style="margin:0;color:#f9fafb;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Seller Info</p>
                </td>
              </tr>
              <tr>
                <td style="padding:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;width:110px;">Name</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:600;">${sellerName}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Phone</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">+91 ${sellerPhone}</td>
                    </tr>
                    ${sellerEmail ? `<tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Email</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${sellerEmail}</td>
                    </tr>` : ''}
                  </table>
                </td>
              </tr>
            </table>

            <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.7;">
              Log in to the <strong>Admin Panel → Sell Requests</strong> to review, approve, or reject this listing.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:14px 32px 22px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0;color:#bbb;font-size:11px;">&copy; ${new Date().getFullYear()} - ScrapConnect &mdash; Admin Notification</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Send sell-request approval email ── */
exports.sendApprovalEmail = async ({ to, name, title, category, price, unit, city, adminNote }) => {
  const categoryLabel = category === 'ewaste' ? 'E-Waste' : (category || '').charAt(0).toUpperCase() + (category || '').slice(1);
  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: `Great news! Your sell request has been approved — - ScrapConnect`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:#002F34;padding:28px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:26px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>

        <!-- Approved banner -->
        <tr>
          <td style="background:#d1fae5;padding:18px 32px;text-align:center;border-bottom:1px solid #a7f3d0;">
            <p style="margin:0;font-size:22px;font-weight:900;color:#065f46;letter-spacing:-.3px;">
              Your Sell Request is Approved!
            </p>
            <p style="margin:6px 0 0;color:#047857;font-size:13px;">
              Congratulations — your listing is now live on - ScrapConnect.
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 32px 24px;">
            <p style="margin:0 0 20px;color:#374151;font-size:15px;line-height:1.7;">
              Hi <strong>${name}</strong>,
            </p>
            <p style="margin:0 0 24px;color:#6b7280;font-size:14px;line-height:1.75;">
              We're happy to let you know that your sell request has been reviewed and <strong style="color:#059669;">approved</strong> by our team.
              Buyers can now discover and contact you directly through the platform. Get ready to connect with genuine buyers!
            </p>

            <!-- Listing summary card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-bottom:24px;">
              <tr>
                <td style="background:#002F34;padding:10px 16px;">
                  <p style="margin:0;color:#FFCD1E;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Your Listing</p>
                </td>
              </tr>
              <tr>
                <td style="padding:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;width:110px;">Title</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:600;">${title}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Category</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${categoryLabel}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Asking Price</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;font-weight:700;">&#8377;${price ? Number(price).toLocaleString('en-IN') : '—'} / ${unit || 'kg'}</td>
                    </tr>
                    <tr>
                      <td style="padding:5px 0;color:#9ca3af;font-size:12px;">Location</td>
                      <td style="padding:5px 0;color:#111827;font-size:13px;">${city || '—'}</td>
                    </tr>
                    ${adminNote ? `
                    <tr>
                      <td colspan="2" style="padding:10px 0 0;">
                        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:10px 12px;">
                          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#92400e;text-transform:uppercase;letter-spacing:1px;">Admin Note</p>
                          <p style="margin:0;font-size:13px;color:#78350f;line-height:1.6;">${adminNote}</p>
                        </div>
                      </td>
                    </tr>` : ''}
                  </table>
                </td>
              </tr>
            </table>

            <!-- Tips -->
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#1e40af;text-transform:uppercase;letter-spacing:.8px;">Tips to close faster</p>
              <ul style="margin:0;padding-left:18px;color:#3b82f6;font-size:13px;line-height:1.9;">
                <li>Keep your phone available — buyers may call at any time.</li>
                <li>Respond quickly to inquiries to build trust.</li>
                <li>Keep the material ready for inspection or pickup.</li>
                <li>Negotiate fairly for a smooth transaction.</li>
              </ul>
            </div>

            <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.7;">
              If you have any questions or need to update your listing details, please contact our support team or log in to your - ScrapConnect account.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0 0 4px;color:#bbb;font-size:12px;">You're receiving this because you posted a sell request on - ScrapConnect.</p>
            <p style="margin:0;color:#bbb;font-size:11px;">&copy; ${new Date().getFullYear()} - ScrapConnect &mdash; India's trusted scrap marketplace</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Send login OTP email ── */
exports.sendLoginOtpEmail = async ({ to, name, otp }) => {
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: `${otp} — Your - ScrapConnect login OTP`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
        <tr>
          <td style="background:#002F34;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:24px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#111;font-size:20px;">Hi ${name},</h2>
            <p style="margin:0 0 28px;color:#555;line-height:1.65;font-size:15px;">
              Use the OTP below to complete your login.<br/>
              It expires in <strong>10 minutes</strong>.
            </p>
            <div style="background:#f0fffe;border:2px dashed #23E5DB;border-radius:16px;padding:24px 40px;display:inline-block;margin-bottom:28px;">
              <p style="margin:0 0 6px;color:#888;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Login OTP</p>
              <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:12px;color:#002F34;">${otp}</p>
            </div>
            <p style="margin:0;color:#999;font-size:13px;">
              If you didn't try to log in, please ignore this email or contact support.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0;color:#bbb;font-size:12px;">This OTP is valid for 10 minutes only. Do not share it with anyone.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Send registration email verification OTP ── */
exports.sendRegisterOtpEmail = async ({ to, otp }) => {
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: `${otp} — Verify your - ScrapConnect email`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
        <tr>
          <td style="background:#002F34;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:24px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#111;font-size:20px;">Verify your email address</h2>
            <p style="margin:0 0 28px;color:#555;line-height:1.65;font-size:15px;">
              Enter the code below to verify <strong>${to}</strong><br/>
              and complete your - ScrapConnect registration.<br/>
              It expires in <strong>10 minutes</strong>.
            </p>
            <div style="background:#f0fffe;border:2px dashed #23E5DB;border-radius:16px;padding:24px 40px;display:inline-block;margin-bottom:28px;">
              <p style="margin:0 0 6px;color:#888;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Verification Code</p>
              <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:12px;color:#002F34;">${otp}</p>
            </div>
            <p style="margin:0;color:#999;font-size:13px;">
              If you didn't create a - ScrapConnect account, you can safely ignore this email.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;text-align:center;">
            <p style="margin:0;color:#bbb;font-size:12px;">This code is valid for 10 minutes only. Do not share it with anyone.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};

/* ── Send password-reset email ── */
exports.sendResetEmail = async ({ to, name, resetUrl }) => {
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || `"- ScrapConnect" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Reset your - ScrapConnect password',
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:#002F34;padding:24px 32px;text-align:center;">
            <h1 style="margin:0;color:#FFCD1E;font-size:24px;letter-spacing:-.5px;">- ScrapConnect</h1>
            <p style="margin:4px 0 0;color:#ffffff80;font-size:12px;">India's trusted scrap marketplace</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 32px;">
            <h2 style="margin:0 0 12px;color:#111;font-size:20px;">Hi ${name},</h2>
            <p style="margin:0 0 20px;color:#555;line-height:1.65;font-size:15px;">
              We received a request to reset the password for your - ScrapConnect account.<br/>
              Click the button below to choose a new password.
            </p>

            <!-- CTA -->
            <table cellpadding="0" cellspacing="0" style="margin:28px auto;">
              <tr>
                <td align="center" style="background:#002F34;border-radius:10px;">
                  <a href="${resetUrl}"
                     style="display:inline-block;padding:14px 36px;color:#fff;font-weight:bold;
                            font-size:15px;text-decoration:none;letter-spacing:.3px;">
                    Reset My Password
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin:0 0 8px;color:#888;font-size:13px;line-height:1.6;">
              ⏱ This link expires in <strong>1 hour</strong>.<br/>
              If you didn't request a password reset, you can safely ignore this email.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #f0f0f0;">
            <p style="margin:0;color:#bbb;font-size:12px;line-height:1.7;">
              Can't click the button? Copy this link into your browser:<br/>
              <a href="${resetUrl}" style="color:#002F34;word-break:break-all;">${resetUrl}</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
};
