/** Sample content for demo mode. None of it describes a real company. */
const id = (group: string, n: number) => `${group}0000000-0000-4000-8000-00000000000${n}`
const day = '2026-01-01T00:00:00.000Z'

const films = [
  ['ship', 'We keep your cargo moving.', 'Bookings, documents and handovers, looked after from one port to the next.', 'A loaded container ship sailing past a port at dusk', 'Request a quotation', '/contact'],
  ['yard', 'Every container accounted for.', 'Loaded, sealed and recorded before it leaves the yard.', 'Containers passing beneath a gantry crane', 'See export services', '/services/export'],
  ['air', 'When it cannot wait, it flies.', 'Air freight for samples, urgent orders and goods that spoil.', 'A cargo aircraft above the clouds at sunset', 'See import services', '/services/import'],
  ['warehouse', 'Checked before it is packed.', 'Goods are counted, inspected and labelled ahead of dispatch.', 'Cartons moving along a conveyor in a warehouse', 'Browse products', '/products'],
  ['road', 'The last mile matters as much as the first.', 'From the port gate to the buyer’s door.', 'A container truck on a highway at dusk', 'See where we work', '/network'],
]

const products: [string, string, number, string, string, string, string, string, [string, string][]][] = [
  ['rice', 'Basmati rice', 1, 'Long-grain aged rice for retail packs and food service.', '100630', '1 × 20 ft container', '5, 10 and 25 kg bags', 'White grains of basmati rice', [['Grain length', '7.4 mm average'], ['Moisture', '12% maximum'], ['Broken grains', '2% maximum'], ['Crop', 'Latest harvest']]],
  ['pepper', 'Black pepper', 1, 'Whole sun-dried peppercorns, cleaned and graded.', '090411', '1 tonne', '25 kg paper bags', 'Whole black peppercorns', [['Density', '550 g/l'], ['Moisture', '11% maximum'], ['Foreign matter', '0.5% maximum']]],
  ['turmeric', 'Turmeric powder', 1, 'Finely ground turmeric for seasoning blends.', '091030', '500 kg', '25 kg lined cartons', 'Orange turmeric powder', [['Curcumin', '3% minimum'], ['Mesh', '60'], ['Moisture', '10% maximum']]],
  ['yarn', 'Cotton yarn', 2, 'Combed ring-spun yarn for knitting and weaving.', '520523', '5 tonnes', 'Cones in cartons', 'Cones of coloured cotton yarn seen from above', [['Count', 'Ne 30/1'], ['Type', 'Combed, ring-spun'], ['Cone weight', '1.89 kg']]],
  ['granite', 'Polished granite', 3, 'Calibrated slabs and cut-to-size tiles.', '680223', '1 × 20 ft container', 'Wooden bundles', 'Speckled grey polished granite', [['Thickness', '20 and 30 mm'], ['Finish', 'Polished, honed or flamed'], ['Slab size', '280 × 180 cm']]],
  ['tiles', 'Ceramic tiles', 3, 'Patterned wall and floor tiles for homes and hotels.', '690721', '1 × 20 ft container', 'Cartons on pallets', 'Blue and gold patterned ceramic tiles', [['Size', '20 × 20 cm'], ['Thickness', '8 mm'], ['Surface', 'Matt glaze']]],
]

const content = {
  company: {
    name: 'TradeSphere',
    headline: 'Goods from trusted growers and makers, delivered to buyers across borders.',
    intro: 'We buy from producers, check what they send, and handle the paperwork and freight that get it to you. One team stays with your order from the first sample to the final delivery.',
    story: 'This is sample text. Use this space to say how the company started, who runs it, and what it trades today.\n\nBuyers read this page to decide whether to trust you. Names, places and dates persuade more than adjectives.',
    mission: 'To make buying and selling across borders as clear as dealing with a neighbour.',
    vision: 'A trading house that producers recommend and buyers return to.',
    values: [
      { title: 'Say what we know', text: 'If a shipment is late, you hear it from us first.' },
      { title: 'Check, then ship', text: 'Goods are inspected before they are packed, not after they arrive.' },
      { title: 'Fair to both sides', text: 'A good price for the buyer has to work for the producer too.' },
    ],
    strengths: [
      { title: 'One contact', text: 'The person who quotes your order also follows it to delivery.' },
      { title: 'Samples first', text: 'See and test the goods before you commit to a container.' },
      { title: 'Clear terms', text: 'Every quotation states the price, delivery term, packing and lead time.' },
      { title: 'Papers in order', text: 'Invoices, packing lists and certificates are prepared before departure.' },
    ],
    certificates: [],
  },
  contact: { email: 'hello@example.com', phone: '', whatsapp: '', address: 'Sample address\nAdd your office here', hours: 'Monday to Saturday, 9:30 to 18:30', reply: '' },
  import: {
    intro: 'Tell us what you need and where it should arrive. We find the source, agree the terms and bring it in.',
    steps: [
      { title: 'Your requirement', text: 'Product, grade, quantity and destination.' },
      { title: 'Source and sample', text: 'We shortlist suppliers and send samples for your approval.' },
      { title: 'Order and inspection', text: 'Terms are agreed, and goods are checked before loading.' },
      { title: 'Freight and customs', text: 'We book space and prepare the documents for clearance.' },
      { title: 'Delivery', text: 'Goods arrive at your warehouse, with the full set of papers.' },
    ],
    documents: [{ title: 'Company registration', text: '' }, { title: 'Import licence, where the product needs one', text: '' }, { title: 'Delivery address and contact', text: '' }],
  },
  export: {
    intro: 'If you grow or make something worth selling abroad, we find the buyer and manage the shipment.',
    steps: [
      { title: 'Your product', text: 'Send us specifications, photos and capacity.' },
      { title: 'Buyer and price', text: 'We match it to demand and agree a price with you.' },
      { title: 'Packing and labels', text: 'We advise on what the destination country requires.' },
      { title: 'Documents', text: 'Invoice, packing list, certificate of origin and shipping bill.' },
      { title: 'Shipment', text: 'Loaded, sealed and tracked until the buyer receives it.' },
    ],
    documents: [{ title: 'Product specification', text: '' }, { title: 'Export registration', text: '' }, { title: 'Test or quality reports, if you have them', text: '' }],
  },
  network: { stops: [{ code: 'NSA', role: 'both' }, { code: 'MUN', role: 'from' }, { code: 'SGN', role: 'from' }, { code: 'DXB', role: 'to' }, { code: 'RTM', role: 'to' }, { code: 'SIN', role: 'both' }, { code: 'MBA', role: 'to' }] },
  privacy: { text: 'This is sample text and must be replaced before launch.\n\nWhen you send an inquiry we keep the details you enter so that we can reply. We do not sell them or use them for advertising.\n\nTo see, correct or delete your details, write to the email address on the Contact page.' },
}

export const sampleData = {
  videos: films.map(([, title, description, alt_text, cta_label, cta_href], i) => ({
    id: id('b', i + 1), title, description, alt_text, cta_label, cta_href, asset_id: id('a', i + 1),
    poster_public_id: null, display_order: i + 1, status: 'published', created_at: day,
  })),
  video_assets: films.map(([file], i) => ({ id: id('a', i + 1), public_id: `/media/${file}.mp4`, status: 'ready', created_at: day })),
  categories: ['Food and spices', 'Textiles', 'Building materials'].map((name, i) => ({ id: id('c', i + 1), name, display_order: i + 1 })),
  products: products.map(([file, name, category, summary, hs_code, min_order, packaging, image_alt, specs], i) => ({
    id: id('d', i + 1), slug: name.toLowerCase().replace(/ /g, '-'), name, category_id: id('c', category), summary, origin_country: 'India', hs_code, min_order, packaging,
    specifications: specs.map(([label, value]) => ({ label, value })), image_public_id: `/media/p-${file}.jpg`, image_alt, display_order: i + 1, status: 'published', created_at: day,
  })),
  gallery_items: ([
    ['film', '/media/ship.mp4', 'Leaving port at dusk', 'A container ship at dusk', 'Shipping'],
    ['photo', '/media/p-tiles.jpg', 'Glazed tiles, ready to pack', 'Blue and gold tiles', 'Products'],
    ['photo', '/media/warehouse.jpg', 'Outbound conveyor', 'Cartons on a conveyor', 'Warehouse'],
    ['photo', '/media/yard.jpg', 'Loading in the yard', 'Containers and a gantry crane', 'Shipping'],
    ['photo', '/media/p-yarn.jpg', 'Yarn cones after winding', 'Cones of cotton yarn', 'Products'],
    ['film', '/media/road.mp4', 'On the way to the port', 'A container truck on a highway', 'Shipping'],
    ['photo', '/media/p-turmeric.jpg', 'Ground turmeric', 'Orange turmeric powder', 'Products'],
  ] as const).map(([kind, public_id, caption, alt_text, category], i) => ({ id: id('e', i + 1), kind, public_id, caption, alt_text, category, display_order: i + 1, status: 'published', created_at: day })),
  site_content: Object.entries(content).map(([key, value]) => ({ key, value, status: 'published' })),
  inquiries: [],
}
