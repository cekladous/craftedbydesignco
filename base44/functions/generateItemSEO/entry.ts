import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Admin-only: generates SEO metadata for one portfolio item. Kept server-side so
// the paid InvokeLLM call is never reachable from the browser.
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
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';

    if (!name || !description) {
      return Response.json({ error: 'name and description are required' }, { status: 400 });
    }

    const materials = Array.isArray(body?.materials) ? body.materials.join(', ') : '';
    const context = `
Product: ${name}
Category: ${body?.category || 'Uncategorized'}
Description: ${description}
Materials: ${materials}
Customization: ${body?.customization_options || 'None'}
    `.trim();

    const seoData = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an SEO expert for a custom laser-cutting and engraving business called "Crafted By Design Co."

Based on this product information:
${context}

Generate optimized SEO content with the following JSON schema:
- seo_title: An engaging, keyword-rich title (max 60 chars) that would rank well in search
- seo_description: A compelling meta description (max 160 chars) that describes the product and includes a call-to-action
- seo_keywords: Comma-separated keywords (10-15 keywords) relevant to laser cutting, custom design, and this specific product

Focus on keywords like: laser cutting, laser engraving, custom design, personalized gifts, and category-specific terms.`,
      response_json_schema: {
        type: 'object',
        properties: {
          seo_title: { type: 'string' },
          seo_description: { type: 'string' },
          seo_keywords: { type: 'string' }
        },
        required: ['seo_title', 'seo_description', 'seo_keywords']
      }
    });

    return Response.json({
      success: true,
      seo_title: seoData?.seo_title || '',
      seo_description: seoData?.seo_description || '',
      seo_keywords: seoData?.seo_keywords || ''
    });
  } catch (error) {
    console.error('[generateItemSEO] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});