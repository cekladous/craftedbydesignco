import React from 'react';
import { createPortal } from 'react-dom';

const SITE_URL = 'https://craftedbydesign.co';
const SHARE_IMAGE =
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695e909ad55eaa23d4ee9d9c/2e6c5f785_CraftedbyDesignCoLogo.png';

// JSON.stringify does not escape "<", so a value containing "</script>" would
// break out of the ld+json block and be parsed as HTML. Escape the characters
// that can terminate the script element.
function toJsonLd(schema) {
  return JSON.stringify(schema)
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/&/g, '\\u0026');
}

export function LocalBusinessSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/#localbusiness`,
    name: 'Crafted By Design Co.',
    url: SITE_URL,
    email: 'craftedxdesignco@gmail.com',
    description:
      'Custom laser-cut and engraved wedding signage, personalized gifts, and corporate pieces, handcrafted in New Jersey.',
    image: SHARE_IMAGE,
    logo: SHARE_IMAGE,
    areaServed: {
      '@type': 'State',
      name: 'New Jersey'
    },
    sameAs: [
      'https://craftedxdesignco.etsy.com',
      'https://www.instagram.com/craftedbydesignco',
      'https://www.facebook.com/CraftedbyDesignCo'
    ]
  };

  return createPortal(
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
    />,
    document.head
  );
}

export function ProductSchema({ item }) {
  if (!item) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': item.name,
    'description': item.seo_description || item.description,
    'image': item.images?.[0] || '',
    'url': `https://craftedbydesignco.vercel.app/portfolio?item=${item.id}`,
    'sku': item.sku || item.id,
    'category': item.category,
    'offers': {
      '@type': 'Offer',
      'url': item.etsy_url || `https://craftedbydesignco.vercel.app/portfolio?item=${item.id}`,
      'availability': 'https://schema.org/InStock',
      'priceCurrency': 'USD'
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
    />
  );
}