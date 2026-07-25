// Seeds every content table with the site's built-in default content so the
// admin panel starts with the data the frontend currently displays.
// Idempotent: a table is only seeded when it is empty.
const crypto = require('crypto');
const pool = require('./db');

const uuid = () => crypto.randomUUID();

async function seedIfEmpty(table, rows) {
  const [[{ cnt }]] = await pool.query(`SELECT COUNT(*) AS cnt FROM \`${table}\``);
  if (cnt > 0) {
    console.log(`skip ${table} (${cnt} rows)`);
    return;
  }
  for (const row of rows) {
    const cols = Object.keys(row);
    await pool.query(
      `INSERT INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => (Array.isArray(row[c]) || (row[c] !== null && typeof row[c] === 'object') ? JSON.stringify(row[c]) : row[c]))
    );
  }
  console.log(`seeded ${table} (${rows.length} rows)`);
}

async function main() {
  // ---- Hero slider (HeroSection.tsx defaultSlides) ----
  await seedIfEmpty('hero_slides', [
    { id: uuid(), country: 'singapore', title: 'OECL', description: 'Vital Link to Enhance Your Supply Chain.', image_url: '/h1.png', priority: 1, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'LOGISTICS SERVICES', description: 'Supported through own offices and network of key partners around the world.', image_url: '/h2.png', priority: 2, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'WAREHOUSE MANAGEMENT', description: 'A cutting edge solutions with advanced WMS .', image_url: '/h3.png', priority: 3, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'MULTIPLE CARRIER OPTION', description: 'Assured space with contracted rates to major trade routes .', image_url: '/h4.png', priority: 4, is_active: 1 },
  ]);

  // ---- Portal links (HeroSection.tsx portalLinks fallbacks) ----
  await seedIfEmpty('portal_links', [
    {
      country: 'singapore',
      customer_portal_title: 'Consolmate',
      customer_portal_url: 'https://consolmate.com/auth/login/2',
      partner_portal_title: 'Partner Portal',
      partner_portal_url: '',
      tracking_title: 'Tracking',
      tracking_url: 'http://ec2-13-229-38-56.ap-southeast-1.compute.amazonaws.com:8081/ords/f?p=107:102:::::P0_GROUP_RID:55',
      sailing_schedule_title: 'Sailing Schedule',
      sailing_schedule_url: 'http://ec2-13-229-38-56.ap-southeast-1.compute.amazonaws.com:8081/ords/f?p=107:104:::::P0_GROUP_RID:55',
    },
  ]);

  // ---- Services (ServicesSection.tsx allServices) ----
  await seedIfEmpty('services', [
    { id: uuid(), title: 'Air Freight', description: '', icon: 'Plane', image: '/airfreight.png', slug: 'air-freight', button_text: 'Learn More', is_enabled: 1, priority: 1 },
    { id: uuid(), title: 'Ocean Freight', description: '', icon: 'Ship', image: '/oceanfreight.png', slug: 'ocean-freight', button_text: 'Learn More', is_enabled: 1, priority: 2 },
    { id: uuid(), title: 'Warehousing', description: '', icon: 'Box', image: '/warehousing.png', slug: 'warehousing', button_text: 'Learn More', is_enabled: 1, priority: 3 },
    { id: uuid(), title: 'Customs Clearance', description: '', icon: 'UserCheck', image: '/customclearance.png', slug: 'customs-clearance', button_text: 'Learn More', is_enabled: 1, priority: 4 },
    { id: uuid(), title: 'Liner Agency', description: '', icon: 'Container', image: '/linearagency.png', slug: 'linear-agency', button_text: 'Learn More', is_enabled: 1, priority: 5 },
    { id: uuid(), title: 'Liquid Cargo Transportation', description: '', icon: 'Truck', image: '/liquidtransportation.png', slug: 'liquid-cargo', button_text: 'Learn More', is_enabled: 1, priority: 6 },
    { id: uuid(), title: 'Consolidation', description: '', icon: 'Cuboid', image: '/consolidation.png', slug: 'consolidation', button_text: 'Learn More', is_enabled: 1, priority: 7 },
    { id: uuid(), title: 'Project Cargo', description: '', icon: 'Container', image: '/projectcargo.png', slug: 'project-cargo', button_text: 'Learn More', is_enabled: 1, priority: 8 },
    { id: uuid(), title: '3PL', description: '', icon: 'Cuboid', image: '/3pl.png', slug: '3pl', button_text: 'Learn More', is_enabled: 1, priority: 9 },
  ]);

  // ---- Homepage stats (StatsSection.tsx defaultStats) ----
  await seedIfEmpty('homepage_stats', [
    { id: uuid(), country: 'singapore', value: '1M+', label: 'Deliveries Completed', icon: 'FileCheck', background_image: null, priority: 1, is_active: 1 },
    { id: uuid(), country: 'singapore', value: '10000+', label: 'Happy Clients', icon: 'Smile', background_image: null, priority: 2, is_active: 1 },
    { id: uuid(), country: 'singapore', value: '100+', label: 'Worldwide Offices', icon: 'Building2', background_image: null, priority: 3, is_active: 1 },
  ]);

  // ---- Homepage features (UpdatesSection.tsx defaultFeatures) ----
  await seedIfEmpty('homepage_features', [
    { id: uuid(), country: 'singapore', title: 'Bespoke Logistics Solutions', description: 'We provide efficient, cost-effective, and innovative global logistics solutions with end-to-end service packages.', icon: 'Truck', priority: 1, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Service Driven', description: 'We deliver the highest quality service and are known for being the most customer-focused logistics company.', icon: 'Handshake', priority: 2, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Overseas Network', description: 'With a strong network of international representatives, we offer comprehensive global freight solutions.', icon: 'Globe', priority: 3, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Built To Deliver', description: 'Our reliable and cost-effective logistics build lasting partnerships with our clients worldwide.', icon: 'PackageCheck', priority: 4, is_active: 1 },
  ]);

  // ---- Homepage workflow (WorkflowSection.tsx defaultSteps) ----
  await seedIfEmpty('homepage_workflow', [
    { id: uuid(), country: 'singapore', title: 'Order Processing', description: 'Recognize your logistic needs and professional consultation', icon: 'ClipboardCheck', priority: 1, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Warehousing', description: 'Secure warehousing for your products before shipping', icon: 'Package', priority: 2, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Order Tracking', description: 'Real-time tracking technology for complete visibility', icon: 'Truck', priority: 3, is_active: 1 },
    { id: uuid(), country: 'singapore', title: 'Product Delivery', description: 'Timely and secure delivery to your specified destination', icon: 'CheckCircle', priority: 4, is_active: 1 },
  ]);

  // ---- Homepage about block (AboutSection.tsx fallbacks) ----
  await seedIfEmpty('homepage_about', [
    {
      country: 'singapore',
      title: 'About Us',
      block1_title1: 'Established in 2008 and headquartered in Singapore',
      block1_title2: '',
      block1_desc: 'OECL is a premier global logistics and supply chain partner founded by experienced professionals. With over 30 years of service across various industries, the company is known for its passionate and efficient delivery of world-class logistics solutions.',
      block2_title1: 'Global Expansion Driven by Innovation and Excellence',
      block2_title2: '',
      block2_desc: 'OECL’s growth is driven by a dedicated team, simplified processes, and advanced technology, enabling global office expansion. The company is well-positioned to meet international market demands and has firm plans to expand further across Southeast Asia.',
      stats_number: '1M+',
      stats_label: 'Successful Deliveries',
      image_url: '/lovable-uploads/14af4f37-de1e-4e64-b5d7-b6a53ec592d7.png',
    },
  ]);

  // ---- Global presence (GlobalPresence.tsx fallbacks) ----
  await seedIfEmpty('homepage_global_presence', [
    {
      country: 'singapore',
      title: 'Global Presence',
      description: 'Our logistics network spans across continents, enabling seamless global shipping solutions.',
      button_text: 'Explore Our Global Network',
    },
  ]);

  // ---- About Us page (aboutus.tsx fallbacks) ----
  await seedIfEmpty('about_content', [
    {
      country: 'singapore',
      title: 'About OECL',
      mission: 'Your premier global logistics and supply chain partner, delivering excellence across Southeast Asia and beyond',
      vision: '',
      content:
        'Established in 2008 by a team of well-experienced professionals, OECL is headquartered in Singapore and stands as one of the premier global logistics and supply chain partners in the region.\n\n' +
        'With over 30 years of combined experience, we deliver world-class logistics services with passion and commitment across various industries, helping businesses optimize their supply chain operations.\n\n' +
        'Our outstanding performance in handling diverse products efficiently is backed by our dedicated team, streamlined processes, and cutting-edge technology that powers our expanding global office network.',
      image_url: '/customclearance.png',
      features: [
        'World-class logistics services',
        'Cutting-edge technology solutions',
        'Dedicated professional team',
        'Global office network',
        '24/7 customer support',
        'Competitive pricing',
      ],
      story_title: 'Our Story',
      vision_title: 'Our Vision',
      floating_stat_number: '1M+',
      floating_stat_label: 'Successful Deliveries',
    },
  ]);

  // ---- about_page_content singleton (components/AboutEditor.tsx) ----
  await seedIfEmpty('about_page_content', [
    {
      id: 1,
      hero_title: 'About OECL',
      hero_description: 'Your premier global logistics and supply chain partner, delivering excellence across Southeast Asia and beyond',
      hero_image_url: '',
      story_title: 'Our Story',
      story_content:
        'Established in 2008 by a team of well-experienced professionals, OECL is headquartered in Singapore and stands as one of the premier global logistics and supply chain partners in the region.',
      story_image_url: '',
      mission_statement: 'To deliver world-class logistics services with passion and commitment across various industries.',
      vision_statement: 'To be the most trusted global logistics and supply chain partner in the region.',
    },
  ]);

  // ---- Certification section (CertificationSg.tsx fallbacks) ----
  await seedIfEmpty('certification_content', [
    {
      country: 'singapore',
      title: 'SICCI Centennial Celebration & Entrepreneur Awards',
      description_1:
        'A century of excellence and a legacy of leadership — celebrating with the Singapore Indian Chamber of Commerce & Industry (SICCI). We are proud to share this moment as our <strong>Group Chairman, Mr. Jayaprakash</strong>, receives the award, honoring his remarkable leadership and contribution.',
      description_2:
        'The award was presented by His Excellency <strong>Mr. Tharman Shanmugaratnam</strong>, President of the Republic of Singapore.',
      bullet_1: 'Recognition at the SICCI Centennial Celebration & Entrepreneur Awards',
      bullet_2: 'Active engagement with the Singapore business community',
      bullet_3: 'Affiliations with SICCI, SBF, and the Singapore Logistics Association',
      main_image: '/certification.png',
      logo_1: '/logo1.jpeg',
      logo_2: '/logo2.jpeg',
      logo_3: '/logo3.jpeg',
      grid_title: 'Certifications',
      grid_image_1: '/certficate1.jpg',
      grid_image_2: '/certificate2.jpg',
      grid_image_3: '/certificate3.jpg',
      grid_image_4: '/certificate4.jpg',
      grid_image_5: '/certificate5.jpeg',
      grid_image_6: '/certificate6.jpeg',
    },
  ]);

  // ---- Footer (Footer.tsx fallbacks) ----
  await seedIfEmpty('footer_content', [
    {
      country: 'singapore',
      about_text:
        "At OECL, we are proud to be one of Singapore's leading logistics companies. We offer specialized divisions in warehousing, forwarding (air and ocean), and transportation—delivering end-to-end solutions via a trusted global network.",
      facebook_url: 'https://www.facebook.com/oeclsingapore/',
      linkedin_url: 'https://sg.linkedin.com/company/oecl',
      copyright_text: 'OECL. All Rights Reserved.',
      logo_url: '/oecl.png',
    },
  ]);

  // ---- Offices (Footer.tsx allAddresses; drives footer + contact + locations map) ----
  const offices = [
    { country: 'Singapore', city: 'OECL (Singapore) Pte Ltd.', address: 'Blk 511 Kampong Bahru Road\n#03-01 Keppel Distripark\nSingapore - 099447', phone: '+65 6224 1338', fax: '+65 6224 1336', email: 'info@oecl.sg' },
    { country: 'Malaysia', city: 'PORTKLANG MTBBT', address: '2, 3A-5 Jalan Batu Nilam 16\nThe Landmark (Behind AEON Mall)\nBandar Bukit Tinggi 2\n41200, Klang, Selangor D.E', phone: '+603 - 3319 2778 / 74 / 75', fax: '', email: 'info@oecl.sg' },
    { country: 'Malaysia', city: 'PASIRGUDANG', address: 'Unit 20-03A, Level 20\nMenara Zurich\n15 Jalan Dato Abdullah Tahir\n80300 Johor Bahru', phone: '+603-3319 2778 / 74 / 75, 79', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Chennai Office', address: 'Roma Building, Door No. 10, 3rd Floor\nG.S.T. Road, Alandur\nChennai-600 016', phone: '+91 44 4689 4646', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Chennai Warehouse', address: 'Survey No.209/6A(Part)209/6B(Part)\nMannur & Valarpuram Village\nPerambakkam Road, Sriperumbudur Taluk\nKanchipuram District-602105', phone: '+91 9994355523', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Delhi', address: 'Plot No. 15, 1st Floor, Block C\nPocket 8, Sector 17\nDwarka, New Delhi 110075', phone: '+91 11 41088871', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Kolkata', address: 'Imagine Techpark, Unit No. 10, 19th Floor\nBlock DN 6, Sector - V Salt Lake City\nKolkata, West Bengal, India - 700091', phone: '+91 33 4814 9162 / 63', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Bengaluru', address: '3C-964 IIIrd Cross Street\nHRBR LAYOUT 1st Block\nKalayan Nagar Bannaswadi\nBengaluru - 560043', phone: '+91 9841676259', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Cochin', address: 'CC 59/801A Elizabeth Memorial Building\nThevara Ferry Jn\nCochin 682013, Kerala', phone: '+91 484 4019192 / 93', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Hyderabad', address: 'H.No. 1-8-450/1/A-7 Indian Airlines colony\nOpp Police Lines, Begumpet\nHyderabad-500016, Telangana', phone: '+91 040-49559704', fax: '', email: 'info@oecl.sg' },
    { country: 'India', city: 'Mumbai', address: 'Town Center - 2, Office No.607, 6th Floor\nMarol, Andheri Kurla Road\nAndheri East, Mumbai - 400059', phone: '+91 8879756838, 022-35131688 / 35113475 / 35082586', fax: '', email: 'info@oecl.sg' },
    { country: 'Thailand', city: 'Bangkok', address: '109 CCT Building, 3rd Floor, Rm.3\nSurawong Road, Suriyawongse\nBangrak, Bangkok 10500', phone: '+662-634-3240, +662-634-3942', fax: '', email: 'info@oecl.sg' },
    { country: 'Indonesia', city: 'Jakarta', address: '408, Lina Building\nJL.HR Rasuna Said kav B7\nJakarta', phone: '+62 21 529 20292, 522 4887', fax: '', email: 'logistics.jkt@oecl.sg' },
    { country: 'Indonesia', city: 'Surabaya', address: 'Japfa Indoland Center, Japfa Tower 1\nLantai 4/401-A JL Jend\nBasuki Rahmat 129-137\nSurabaya 60271', phone: '+62 21 529 20292, 522 4887', fax: '', email: 'logistics.jkt@oecl.sg' },
    { country: 'Sri Lanka', city: 'Colombo', address: 'Ceylinco House, 9th Floor\nNo. 69, Janadhipathi Mawatha\nColombo 01, Sri Lanka', phone: '+94 114477494 / 98', fax: '+94 114477499', email: 'info@oecl.sg' },
    { country: 'Myanmar', city: 'Yangon', address: 'No.608, Room 8B, Bo Soon Pat Tower\nMerchant Street, Pabedan Township\nYangon, Myanmar', phone: '+951 377985, 243101', fax: '+951 243158', email: 'info@oecl.sg' },
    { country: 'Pakistan', city: 'Karachi', address: 'Suite No.301, 3rd Floor, Fortune Center\nShahrah-e-Faisal, Block 6, PECHS\nKarachi, Pakistan', phone: '+92-300-8282511, +92-21-34302281-5', fax: '', email: 'info@oecl.sg' },
    { country: 'Pakistan', city: 'Lahore', address: 'Office # 301, 3rd Floor\nGulberg Arcade Main Market\nGulberg 2, Lahore, Pakistan', phone: '+92 42-35782306/07/08', fax: '', email: 'info@oecl.sg' },
    { country: 'Bangladesh', city: 'Dhaka', address: 'ID #9-N (New), 9-M(Old-N), 9th floor\nTower 1, Police Plaza Concord No.2\nRoad # 144, Gulshan Model Town\nDhaka 1215, Bangladesh', phone: '+880 1716 620989', fax: '', email: 'info@oecl.sg' },
    { country: 'UK', city: 'London', address: '167-169 Great Portland Street\n5th Floor\nLondon W1W 5PF, United Kingdom', phone: '+44 (0) 203 393 9508', fax: '', email: 'info@oecl.sg' },
    { country: 'USA', city: 'New York', address: 'New Jersey Branch\n33 Wood Avenue South, Suite 600\nIselin, NJ 08830', phone: '+1 732 456 6780', fax: '', email: 'info@oecl.sg' },
    { country: 'USA', city: 'Los Angeles', address: '2250 South Central Avenue\nCompton, CA 90220', phone: '+1 310 928 3903', fax: '', email: 'info@oecl.sg' },
    { country: 'USA', city: 'Chicago', address: '939 W. North Avenue, Suite 750\nChicago, IL 60642', phone: '', fax: '', email: 'info@oecl.sg' },
  ].map((o, i) => ({ id: uuid(), country_code: '', map_url: '', priority: i + 1, is_active: 1, ...o }));

  await seedIfEmpty('office_locations_global', offices);
  await seedIfEmpty('office_locations', offices.map((o) => ({ ...o, id: uuid() })));

  // ---- Contact page (ContactForm.tsx / ContactMapContainer.tsx fallbacks) ----
  await seedIfEmpty('contact_page_content', [
    {
      country: 'singapore',
      title: 'Get In Touch',
      subtitle: 'Ready to streamline your logistics? Contact us today for a customized solution.',
      recipient_emails: ['info@oecl.sg', 'oecldm@gmail.com'],
      global_map_url: 'https://www.google.com/maps/d/u/0/embed?mid=1rF5337I7j7xk98at6ZPdMul4aglzrLg&ehbc&ehbc=2E312F&hl=en&output=embed',
    },
  ]);

  await seedIfEmpty('contact_form_settings', [
    {
      country: 'singapore',
      form_title: 'Send us a Message',
      form_subtitle: "Fill out the form below and we'll get back to you within 24 hours.",
      button_text: 'Send Message',
      success_message: "Your message has been sent successfully. We'll get back to you soon!",
    },
  ]);

  // ---- Country switcher (CountrySelector.tsx defaultCountries) ----
  await seedIfEmpty('countries', [
    { id: uuid(), name: 'SINGAPORE', company: 'OECL', website: 'https://www.oecl.sg/home', priority: 1, flag: '/sg.svg', slug: '', is_active: 1 },
    { id: uuid(), name: 'MALAYSIA', company: 'OECL', website: 'https://www.oecl.sg/malaysia/home', priority: 2, flag: '/my.svg', slug: 'malaysia', is_active: 1 },
    { id: uuid(), name: 'INDONESIA', company: 'OECL', website: 'https://www.oecl.sg/indonesia/home', priority: 3, flag: '/id.svg', slug: 'indonesia', is_active: 1 },
    { id: uuid(), name: 'THAILAND', company: 'OECL', website: 'https://www.oecl.sg/thailand/home', priority: 4, flag: '/th.svg', slug: 'thailand', is_active: 1 },
    { id: uuid(), name: 'MYANMAR', company: 'GC', website: 'https://www.globalconsol.com/myanmar/home', priority: 5, flag: '/mm.svg', slug: 'myanmar', is_active: 1 },
    { id: uuid(), name: 'CHINA', company: 'Haixun', website: 'https://www.haixun.co/', priority: 6, flag: '/cn.svg', slug: 'china', is_active: 1 },
    { id: uuid(), name: 'AUSTRALIA', company: 'GGL', website: 'https://www.gglaustralia.com/', priority: 7, flag: '/au.svg', slug: 'australia', is_active: 1 },
    { id: uuid(), name: 'INDIA', company: 'OECL', website: 'https://www.oecl.sg/india/home', priority: 8, flag: '/in.svg', slug: 'india', is_active: 1 },
    { id: uuid(), name: 'SRI LANKA', company: 'GC', website: 'https://www.globalconsol.com/sri-lanka/home', priority: 9, flag: '/lk.svg', slug: 'sri-lanka', is_active: 1 },
    { id: uuid(), name: 'PAKISTAN', company: 'GC', website: 'https://www.globalconsol.com/pakistan/home', priority: 10, flag: '/pk.svg', slug: 'pakistan', is_active: 1 },
    { id: uuid(), name: 'QATAR', company: 'ONE GLOBAL', website: 'https://oneglobalqatar.com/', priority: 11, flag: '/qa.svg', slug: 'qatar', is_active: 1 },
    { id: uuid(), name: 'SAUDI ARABIA', company: 'AMASS', website: 'https://amassmiddleeast.com/', priority: 12, flag: '/sa.svg', slug: 'saudi-arabia', is_active: 1 },
    { id: uuid(), name: 'UAE', company: 'FNL', website: 'https://www.futurenetlogistics.com/', priority: 13, flag: '/ae.svg', slug: 'uae', is_active: 1 },
    { id: uuid(), name: 'USA', company: 'GGL', website: 'https://gglusa.us/', priority: 14, flag: '/us.svg', slug: 'usa', is_active: 1 },
    { id: uuid(), name: 'UK', company: 'GGL', website: 'https://www.ggl.sg/uk', priority: 16, flag: '/gb.svg', slug: '', is_active: 1 },
  ]);

  // ---- Testimonials (TestimonialsSection.tsx defaultTestimonials) ----
  await seedIfEmpty('testimonials', [
    { id: uuid(), country: 'singapore', name: 'Robert Johnson', position: 'CEO, Express Solutions', quote: 'Working with Kargon has transformed our logistics operations. Their commitment to timely delivery and exceptional customer service has made a significant impact on our business efficiency.', avatar_url: 'https://randomuser.me/api/portraits/men/32.jpg', avatar_path: '', priority: 1, is_active: 1 },
    { id: uuid(), country: 'singapore', name: 'Sarah Williams', position: 'Operations Manager, Global Trade', quote: "Kargon's professional approach to logistics management has helped us streamline our supply chain. Their attention to detail and problem-solving abilities are truly commendable.", avatar_url: 'https://randomuser.me/api/portraits/women/44.jpg', avatar_path: '', priority: 2, is_active: 1 },
    { id: uuid(), country: 'singapore', name: 'Michael Chen', position: 'Founder, Tech Innovations', quote: "We've been working with Kargon for over 5 years now, and their service quality has been consistently excellent. They understand our needs and deliver beyond expectations.", avatar_url: 'https://randomuser.me/api/portraits/men/67.jpg', avatar_path: '', priority: 3, is_active: 1 },
  ]);

  // ---- Detailed service pages (ServicePagesEditor.tsx defaultContentMap) ----
  await seedIfEmpty('service_page_content', [
    {
      slug: 'air-freight',
      content_title: 'Why Choose Our Air Freight?',
      content_p1: 'As one of the leading independent airfreight company, we provide more flexibility, choice worldwide by working in partnership with an extensive range of specialist carriers who provide customized schedules and solutions. Our Directors and Managers are hands-on and work closely with our staff to provide an integrated highly professional service to our clients.',
      content_p2: 'The company through its extensive worldwide network have established a fast and efficient airfreight product which translates into a cost-efficient and fast movement of cargo to and from worldwide markets.',
      content_p3: 'OECL can provide customized sea-air & air-sea options to meet customer’s deadline/timeliness and achieve cost savings. The company handles the airfreight consolidation on many major routes through its efficient worldwide network',
      benefits_title: 'Our Service Benefits',
      benefit_1_icon: 'Clock', benefit_1_title: 'Speed & Efficiency', benefit_1_desc: 'Fastest transit times with priority handling for urgent shipments',
      benefit_2_icon: 'Globe', benefit_2_title: 'Global Network', benefit_2_desc: 'Worldwide coverage with reliable airline partnerships',
      benefit_3_icon: 'Shield', benefit_3_title: 'Secure & Insured', benefit_3_desc: 'Full cargo insurance and secure handling protocols',
    },
    {
      slug: 'ocean-freight',
      content_title: 'Comprehensive Ocean Freight',
      content_p1: "OECL has own fleet of containers including special equipment's to accommodate special requirements of customers and specializes in many trade lanes. Being sea freight professionals with vast experience in the field helps to match frequent sailing and flexible service options.",
      content_p2: 'Multiple carrier options on any trade route with contracted rates helps to secure the space, allocation, timing, pricing and frequency of your shipments.',
      content_p3: '',
      benefits_title: 'Our Service Benefits',
      benefit_1_icon: 'Clock', benefit_1_title: 'FCL Services', benefit_1_desc: 'FCL is the most optimized container shipping way regarding cost, volume and weight of the cargo.\nWe take special care at each step of the process which involves fixing contract pricing with carriers, reserving space, make booking, picking up empty container at the container depot,\nloading at shipper facility, transporting by truck / rail to the port and vessel loading, monitor vessel schedule till final delivery to consignee.\n\nFor import bookings we engage our overseas partners in the absence of our own network and monitor each step and keep our customers / consignees informed at all stages.',
      benefit_2_icon: 'Globe', benefit_2_title: 'LCL Services', benefit_2_desc: 'OECL operate own consolidation service on many trade routes.\nWith its vast network of consolidators, the company is able to provide competitive price with multiple options of sailing.\nWith regular consolidation boxes to important trade lanes, the company has the advantage of accommodating cargo which requires timely deliveries.',
      benefit_3_icon: '', benefit_3_title: '', benefit_3_desc: '',
    },
    {
      slug: 'warehousing',
      content_title: 'Warehousing',
      content_p1: 'Warehouse management is a key part of the supply chain and primarily aims to control the movement and storage of materials within a warehouse and process the associated transactions including shipping, receiving, put away and picking. With visibility in to processes that proceed and follow the supply chain link, your warehouse will become an accelerator and not a road block to drive greater profitability and customer satisfaction.',
      content_p2: 'The objective of WM is to handle the receipts of stock and manage supplies. WM today is part of supply chain management and also demand management. It also covers the container storage, loading and unloading.',
      content_p3: 'An efficient WM gives a cutting edge to retail chain distribution. The company identifies the customer needs and assist to handle in the best possible manner. The company has expertise in handling vanning and devanning of consolidation cargo and arranges to distribute/deliver to respective parties from the warehouse which delivers full satisfaction to its customers.',
      benefits_title: 'Warehouse Features',
      benefit_1_icon: 'Database', benefit_1_title: 'Advanced WMS', benefit_1_desc: 'Sophisticated warehouse management system for optimal efficiency',
      benefit_2_icon: 'Package', benefit_2_title: 'Flexible Storage', benefit_2_desc: 'Various storage options including temperature-controlled environments',
      benefit_3_icon: 'BarChart3', benefit_3_title: 'Real-time Analytics', benefit_3_desc: 'Live inventory tracking and comprehensive reporting dashboard',
    },
    {
      slug: 'customs-clearance',
      content_title: 'Customs Clearance',
      content_p1: 'As one of the leading custom clearing agents, we ensure that all clearance formalities are done in a smooth and easy manner so that all our customers receive their goods on time. Our customs brokers help ease import and export regulations and all paperwork related to trade compliances and procedures to ensure that your consignments via sea and air leave on time.',
      content_p2: 'OECL takes pride in being in business for more than a decade and have cleared all types of shipments of any sizes and for a plethora of goods from across the world taking care of each transportation with precision. It is our well-experienced team that makes us the best and leading customs clearing agents as our professionals carry out a complete study of all the local rules and regulations to help our clients overcome the complex matters of trade compliances.',
      content_p3: 'It is our ability in identifying demand and changing challenges in business that makes us the best to help you take care of all your paper works thereby ensuring the smooth flow of your business operations. With all the required documents in place, our professionals also ensure end-to-end solutions for both Import and Export Customs Clearance.',
      benefits_title: 'Why Choose Our Customs Service',
      benefit_1_icon: 'FileText', benefit_1_title: 'Expert Documentation', benefit_1_desc: 'Comprehensive handling of all import/export documentation requirements',
      benefit_2_icon: 'Shield', benefit_2_title: 'Compliance Assurance', benefit_2_desc: 'Ensuring full regulatory compliance across all jurisdictions',
      benefit_3_icon: 'Globe', benefit_3_title: 'Global Experience', benefit_3_desc: 'Extensive knowledge of international customs procedures and regulations',
    },
    {
      slug: 'liner-agency',
      content_title: 'Liner Agency',
      content_p1: 'OECL has liner division which is representing many medium to small carriers who use our local knowledge and expertise to handle and market their products. We provide first class liner and port agency services, together with an extensive range of related services to liners who trust our company knowing the potential and people in the management and their experience.',
      content_p2: "Highly dedicated, enthusiastic and professional employees, providing top quality service, have swiftly turned Overseas Express Container Lines into a well-established agency, with a remarkable reputation in all aspects. With dedicated trained personnel for each principals OECL ensures equal attention and care in order to protect every principal's interest.",
      content_p3: 'With shipping industry going through many changes, OECL helps shipping carriers to optimize their resources by providing local support to ensure a win-win formula. We provide full range of general agency to various elements of shipping support and our services are tailored to meet the exact needs of principals in this fast changing global liner shipping environment.',
      benefits_title: 'Our Agency Services',
      benefit_1_icon: 'Network', benefit_1_title: 'Line Representation', benefit_1_desc: 'Professional representation of major shipping lines in regional ports',
      benefit_2_icon: 'Anchor', benefit_2_title: 'Port Operations', benefit_2_desc: 'Complete port agency services including vessel clearance and support',
      benefit_3_icon: 'Calendar', benefit_3_title: 'Schedule Management', benefit_3_desc: 'Efficient vessel scheduling and booking coordination services',
    },
    {
      slug: 'liquid-cargo',
      content_title: 'Liquid Cargo Transportation',
      content_p1: 'OECL provides expertise and services for carriage of liquid cargoes in ISO Tanks, Flexi Tanks and IBCs (Inter Bulk Containers). OECL provide professional, cost effective and safe transportation of liquid cargo . A well experienced dedicated team provides complete logistics management for door to door movements with complete visibility.',
      content_p2: '', content_p3: '',
      benefits_title: 'Features',
      benefit_1_icon: 'Truck', benefit_1_title: 'Specialized tank transportation', benefit_1_desc: '',
      benefit_2_icon: 'Thermometer', benefit_2_title: 'Temperature-controlled transport', benefit_2_desc: '',
      benefit_3_icon: 'Shield', benefit_3_title: 'Hazardous material handling', benefit_3_desc: '',
    },
    {
      slug: 'consolidation',
      content_title: 'Cargo Consolidation',
      content_p1: "OECL's cargo consolidation allows multiple shippers to share space and reduce freight costs, with end-to-end tracking and full transparency.",
      content_p2: '', content_p3: '',
      benefits_title: 'Features',
      benefit_1_icon: 'CheckCircle', benefit_1_title: 'Cost Effective', benefit_1_desc: '',
      benefit_2_icon: 'CheckCircle', benefit_2_title: 'Tracking', benefit_2_desc: '',
      benefit_3_icon: 'CheckCircle', benefit_3_title: 'Transparency', benefit_3_desc: '',
    },
    {
      slug: 'project-cargo',
      content_title: 'Project Cargo',
      content_p1: 'We have a dedicated knowledge based project division having skilled experts in the field inherited from major project handlers. OECL are well equipped to handle all kinds of long lengths, over width, over height, heavy lift and complex project cargoes including those that needs floating cranes or tandem lifting.',
      content_p2: 'We create single solution packages, tailor made to meet our customers specific shipping and transport requirements, to most compass points across the globe, be it port to port or ex-works to door. Our project/heavy-lift breakbulk handling team guides our customers with the right strategy, after doing the feasibility and risk assessment study for every specific jobs.',
      content_p3: 'Over to this we also provide our customers the knowledge, efficiency and safety, along with the timely communications they need.',
      benefits_title: 'Warehouse Features',
      benefit_1_icon: 'Database', benefit_1_title: 'Advanced WMS', benefit_1_desc: 'Sophisticated warehouse management system for optimal efficiency',
      benefit_2_icon: 'Package', benefit_2_title: 'Flexible Storage', benefit_2_desc: 'Various storage options including temperature-controlled environments',
      benefit_3_icon: 'BarChart3', benefit_3_title: 'Real-time Analytics', benefit_3_desc: 'Live inventory tracking and comprehensive reporting dashboard',
    },
    {
      slug: '3pl',
      content_title: 'Third-Party Logistics (3PL)',
      content_p1: 'OECL offers 3PL services tailored to your supply chain. We manage storage, fulfillment, transportation, and reverse logistics so you can focus on your core business.',
      content_p2: '', content_p3: '',
      benefits_title: 'Features',
      benefit_1_icon: 'CheckCircle', benefit_1_title: 'Storage', benefit_1_desc: '',
      benefit_2_icon: 'CheckCircle', benefit_2_title: 'Fulfillment', benefit_2_desc: '',
      benefit_3_icon: 'CheckCircle', benefit_3_title: 'Transportation', benefit_3_desc: '',
    },
  ]);

  console.log('\nDone.');
  await pool.end();
}

main().catch((err) => {
  console.error('seed failed:', err.message);
  process.exit(1);
});
