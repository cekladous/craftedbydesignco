import React, { useEffect } from 'react';

export default function SEOHead({ 
  title = 'Crafted By Design Co. | Custom Laser-Cut & Engraved Designs', 
  description = 'Custom laser-cut and engraved designs for weddings, gifts, home décor, and more. Handcrafted in New Jersey.',
  keywords = 'laser cutting, engraving, custom designs, wedding signage, personalized gifts',
  image = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695e909ad55eaa23d4ee9d9c/2e6c5f785_CraftedbyDesignCoLogo.png',
  url = 'https://craftedbydesign.co',
  product = null // { price, currency, availability, brand }
}) {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Update meta tags
    const updateMeta = (name, content) => {
      let element = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.name = name;
        document.head.appendChild(element);
      }
      element.content = content;
    };

    updateMeta('description', description);
    updateMeta('keywords', keywords);
    updateMeta('og:title', title);
    updateMeta('og:description', description);
    updateMeta('og:image', image);
    updateMeta('og:url', url);
    updateMeta('og:type', product ? 'product' : 'website');
    updateMeta('og:site_name', 'Crafted By Design Co.');

    if (product) {
      updateMeta('product:price:amount', product.price || '');
      updateMeta('product:price:currency', product.currency || 'USD');
      updateMeta('product:availability', product.availability || 'in stock');
      updateMeta('product:brand', product.brand || 'Crafted By Design Co.');
      updateMeta('product:condition', 'new');
    }

    updateMeta('twitter:title', title);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', image);

    // Update canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, keywords, image, url]);

  return null;
}