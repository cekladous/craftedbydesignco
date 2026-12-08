import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { buildInquiryNotification } from '../../shared/inquiryEmail.ts';

// Admin-only notification resend. The inquiry is loaded server-side by id so the
// request body can never supply the email content or the recipient.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const inquiryId = body?.inquiryId;
    if (!inquiryId || typeof inquiryId !== 'string') {
      return Response.json({ error: 'inquiryId is required' }, { status: 400 });
    }

    const inquiry = await base44.asServiceRole.entities.Inquiry.get(inquiryId).catch((e) =>
      e.status === 404 ? null : Promise.reject(e)
    );
    if (!inquiry) {
      return Response.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      return Response.json({ error: 'RESEND_API_KEY not configured' }, { status: 500 });
    }

    const { subject, html } = buildInquiryNotification(inquiry);

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Crafted By Design Co. <noreply@craftedbydesign.co>',
        to: ['craftedxdesignco@gmail.com'],
        subject,
        html
      }),
      signal: AbortSignal.timeout(15000)
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to send email via Resend');
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Notify inquiry error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});