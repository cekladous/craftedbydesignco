const CATEGORY_LABELS = {
  wedding: 'Wedding Signage',
  baby: 'Baby & Milestones',
  corporate: 'Corporate & Branded',
  home: 'Home Décor',
  gifts: 'Personalized Gifts',
  specialty: 'Specialty Items',
  other: 'Other'
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.href;
  } catch {
    return null;
  }
}

export function singleLine(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

export function buildInquiryNotification(inquiry) {
  const name = escapeHtml(inquiry.name || 'Unknown');
  const email = escapeHtml(inquiry.email || '');
  const phone = inquiry.phone ? escapeHtml(inquiry.phone) : '';
  const categoryLabel = escapeHtml(
    CATEGORY_LABELS[inquiry.category] || inquiry.category || 'N/A'
  );
  const message = escapeHtml(inquiry.message || '');

  const images = Array.isArray(inquiry.vision_images) ? inquiry.vision_images : [];
  const imageLinks = images
    .map((img, idx) => ({ url: safeHttpUrl(img), label: idx + 1 }))
    .filter((entry) => entry.url)
    .map((entry) => `<li><a href="${escapeHtml(entry.url)}">Image ${entry.label}</a></li>`)
    .join('');
  const imagesHtml = imageLinks
    ? `<p><strong>Inspiration Photos (${images.length}):</strong></p><ul>${imageLinks}</ul>`
    : '';

  const eventDate = inquiry.event_date ? new Date(inquiry.event_date) : null;
  const eventDateHtml =
    eventDate && !isNaN(eventDate.getTime())
      ? `<p><strong>Event/Need-By Date:</strong> ${escapeHtml(eventDate.toLocaleDateString())}</p>`
      : '';

  const submitted = new Date(inquiry.created_date || Date.now());

  const html = `
      <h2>New Inquiry from ${name}</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
      ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
      <p><strong>Category:</strong> ${categoryLabel}</p>
      ${eventDateHtml}
      <p><strong>Message:</strong></p>
      <p style="white-space:pre-wrap">${message}</p>
      ${imagesHtml}
      <hr/>
      <p style="color:#888;font-size:12px">Submitted: ${escapeHtml(submitted.toLocaleString())}</p>
      <p style="color:#888;font-size:12px"><a href="https://craftedbydesign.co/Admin">View in Admin</a></p>
    `;

  return {
    subject: `New Inquiry from ${singleLine(inquiry.name) || 'Unknown'}`,
    html
  };
}