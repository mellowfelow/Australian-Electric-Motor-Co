import { NextResponse } from 'next/server';
import { PRODUCTS } from '@/config/site';
import { SITE, CONTACT, SHOP } from '@/config/site';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function mapGoogleCategory(product: any): string {
  if (product.isBike) return 'Sporting Goods &gt; Outdoor Recreation &gt; Cycling &gt; Electric Bicycles';
  const cat = product.category || '';
  if (cat.includes('battery') || cat.includes('charger')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Power &amp; Electrical Systems &gt; Motor Vehicle Batteries';
  if (cat.includes('helmet')) return 'Sporting Goods &gt; Outdoor Recreation &gt; Cycling &gt; Bicycle Helmets';
  if (cat.includes('glove')) return 'Sporting Goods &gt; Outdoor Recreation &gt; Cycling &gt; Bicycle Gloves';
  if (cat.includes('goggle')) return 'Sporting Goods &gt; Outdoor Recreation &gt; Cycling &gt; Bicycle Accessories';
  if (cat.includes('jersey') || cat.includes('pants') || cat.includes('gear') || cat.includes('boot') || cat.includes('protection') || cat.includes('armor') || cat.includes('armour')) return 'Sporting Goods &gt; Outdoor Recreation &gt; Cycling &gt; Cycling Protective Gear';
  if (cat.includes('fork') || cat.includes('suspension') || cat.includes('shock')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Suspension Parts';
  if (cat.includes('brake') || cat.includes('rotor')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Braking';
  if (cat.includes('controller') || cat.includes('electronic')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Power &amp; Electrical Systems';
  if (cat.includes('tire') || cat.includes('tyre') || cat.includes('wheel') || cat.includes('rim')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Wheel Systems';
  if (cat.includes('chain') || cat.includes('sprocket') || cat.includes('drivetrain')) return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories &gt; Motor Vehicle Parts &gt; Motor Vehicle Transmission &amp; Drivetrain Parts';
  return 'Vehicles &amp; Parts &gt; Vehicle Parts &amp; Accessories';
}

export async function GET() {
  const domain = `https://${SITE.domain}`;

  const items = PRODUCTS.map((p: any) => {
    const categorySlug = p.isBike ? p.category : (p.parentCategory || p.category || 'shop');
    const link = `${domain}/shop/${categorySlug}/${p.slug}/`;
    const imageUrl = p.images?.[0]
      ? `${domain}${p.images[0]}`
      : '';
    const desc = escapeXml(
      (p.description || p.shortDescription || p.name).slice(0, 5000)
    );
    const title = escapeXml(p.name);
    const brand = escapeXml(p.brandName || p.brand || SITE.name);
    const price = `${(p.price || 0).toFixed(2)} AUD`;
    const condition = 'new';
    const availability = 'in_stock';
    const googleCategory = mapGoogleCategory(p);
    const shipping = p.isBike
      ? `<g:shipping><g:country>AU</g:country><g:service>Enclosed Crate Freight</g:service><g:price>${SHOP.bikeCrateFreight.toFixed(2)} AUD</g:price></g:shipping>`
      : Number(p.price) >= SHOP.freeShippingThreshold
        ? `<g:shipping><g:country>AU</g:country><g:service>Free Shipping</g:service><g:price>0.00 AUD</g:price></g:shipping>`
        : `<g:shipping><g:country>AU</g:country><g:service>Standard Shipping</g:service><g:price>${SHOP.shippingFee.toFixed(2)} AUD</g:price></g:shipping>`;

    return `  <item>
    <g:id>${escapeXml(p.slug.slice(0, 50))}</g:id>
    <g:title>${title}</g:title>
    <g:description>${desc}</g:description>
    <g:link>${link}</g:link>
    ${imageUrl ? `<g:image_link>${imageUrl}</g:image_link>` : ''}
    <g:condition>${condition}</g:condition>
    <g:availability>${availability}</g:availability>
    <g:price>${price}</g:price>
    <g:brand>${brand}</g:brand>
    <g:google_product_category>${googleCategory}</g:google_product_category>
    ${shipping}
    <g:identifier_exists>no</g:identifier_exists>
  </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>${escapeXml(SITE.name)}</title>
  <link>https://${SITE.domain}</link>
  <description>${escapeXml(SITE.tagline)}</description>
${items.join('\n')}
</channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
