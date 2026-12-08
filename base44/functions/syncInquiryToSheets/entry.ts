import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Called by the public contact form right after an inquiry is created. The caller
// supplies only the record id; the row is built from the stored inquiry so
// anonymous callers cannot append arbitrary rows to the owner's spreadsheet.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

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

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');
    const spreadsheetId = Deno.env.get('GOOGLE_SHEET_ID');

    if (!spreadsheetId) {
      throw new Error('GOOGLE_SHEET_ID not configured');
    }

    const rowData = [
      new Date(inquiry.created_date).toLocaleString(),
      inquiry.name,
      inquiry.email,
      inquiry.phone || '',
      inquiry.category || '',
      inquiry.event_date ? new Date(inquiry.event_date).toLocaleDateString() : '',
      inquiry.message,
      inquiry.status || 'new',
      `${inquiry.vision_images?.length || 0} images`
    ];

    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1:append?valueInputOption=RAW`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          values: [rowData]
        }),
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('[Sheets Sync] API Error:', error);
      throw new Error(`Sheets API error: ${error}`);
    }

    const result = await response.json();

    return Response.json({
      success: true,
      updatedRange: result.updates.updatedRange
    });
  } catch (error) {
    console.error('[Sheets Sync] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});