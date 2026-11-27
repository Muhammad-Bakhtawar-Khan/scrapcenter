import { mkdir, writeFile } from 'node:fs/promises'

// Hypotheses only. No search volume, locality verification, or buying capability is implied.
const materials = [
  'iron',
  'steel',
  'copper',
  'aluminium',
  'brass',
  'lead',
  'zinc',
  'stainless steel',
  'mixed metals',
  'copper wire',
  'electrical cables',
  'electric motors',
  'transformers',
  'radiators',
  'generators',
  'batteries',
  'UPS batteries',
  'car batteries',
  'computers',
  'laptops',
  'electronics',
  'air conditioners',
  'refrigerators',
  'washing machines',
  'plastic',
  'PET',
  'HDPE',
  'PVC',
  'paper',
  'cardboard',
  'newspapers',
  'wooden pallets',
  'machinery',
  'vehicles',
  'construction scrap',
  'industrial equipment',
]
const areas = [
  'Garden East',
  'Garden West',
  'Patel Para',
  'Saddar',
  'Jamshed Road',
  'PECHS',
  'Bahadurabad',
  'Tariq Road',
  'Gulshan-e-Iqbal',
  'Gulistan-e-Jauhar',
  'North Nazimabad',
  'Nazimabad',
  'Federal B Area',
  'Gulberg',
  'Liaquatabad',
  'North Karachi',
  'New Karachi',
  'Orangi Town',
  'Baldia Town',
  'Keamari',
  'Lyari',
  'Sher Shah',
  'SITE',
  'Korangi',
  'Landhi',
  'Port Qasim',
  'Malir',
  'Model Colony',
  'Shah Faisal Colony',
  'DHA',
  'Clifton',
  'Gizri',
  'Mehmoodabad',
  'Akhtar Colony',
  'Manzoor Colony',
  'Punjab Colony',
  'Kharadar',
  'Mithadar',
  'Jodia Bazaar',
  'West Wharf',
  'Buffer Zone',
  'Surjani Town',
  'Scheme 33',
  'Safoora Goth',
  'University Road',
  'KDA Scheme 1',
  'Paposh Nagar',
  'Gulbahar',
  'Jahangirabad',
  'Ayesha Manzil',
  'Ancholi',
  'Rizvia Society',
]
const industries = [
  'textile mill',
  'automotive workshop',
  'printing press',
  'food processing plant',
  'pharmaceutical factory',
  'garment factory',
  'plastic manufacturer',
  'steel fabrication workshop',
  'ship repair workshop',
  'electrical contractor',
  'construction company',
  'logistics warehouse',
  'packaging factory',
  'furniture workshop',
  'engineering workshop',
  'hotel',
  'hospital',
  'school',
  'shopping centre',
  'telecom operator',
]
const slug = (x) =>
  x
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const combinations = (a, b, make) => a.flatMap((x) => b.map((y) => make(x, y)))
const records = []
function allocate(category, count, candidates, hub, intent = 'informational') {
  if (candidates.length < count) throw new Error(`Insufficient candidates for ${category}`)
  for (const entry of candidates.slice(0, count)) {
    const [keyword, material = '', locality = '', language = 'en'] = Array.isArray(entry)
      ? entry
      : [entry]
    const proposedURL = `/research-candidate/${category}/${slug(language === 'ur' ? `${material}-${records.length}` : keyword)}/`
    records.push({
      keyword,
      proposedURL,
      category,
      intent,
      material,
      locality,
      language,
      reviewStatus: 'unresearched',
      plannedCanonical: hub,
      notes:
        'Unresearched hypothesis. Validate demand, locality, business fit, uniqueness, and consolidation before creating a page. Not a published URL.',
    })
  }
}
allocate(
  'core-services',
  40,
  combinations(
    [
      'household',
      'commercial',
      'industrial',
      'warehouse',
      'office',
      'workshop',
      'retail',
      'construction',
    ],
    [
      'scrap enquiry',
      'scrap assessment',
      'scrap quotation',
      'scrap handover',
      'scrap removal planning',
    ],
    (a, b) => `${a} ${b} Karachi`,
  ),
  '/services',
  'transactional',
)
allocate(
  'materials',
  160,
  combinations(
    materials,
    [
      'scrap identification',
      'scrap grades',
      'scrap selling checklist',
      'scrap sorting',
      'scrap assessment questions',
    ],
    (a, b) => [`${a} ${b}`, a],
  ),
  '/materials',
)
allocate(
  'educational-guides',
  180,
  combinations(
    materials,
    [
      'storage considerations',
      'contamination guide',
      'reuse versus recycling',
      'condition assessment',
      'documentation checklist',
    ],
    (a, b) => [`${a} ${b}`, a],
  ),
  '/guides',
)
allocate(
  'industrial',
  120,
  combinations(
    industries,
    [
      'scrap inventory',
      'scrap segregation plan',
      'scrap collection access',
      'scrap authorization',
      'scrap quotation brief',
      'end of life equipment review',
    ],
    (a, b) => `${a} ${b}`,
  ),
  '/industrial-scrap',
  'transactional',
)
allocate(
  'commercial-household',
  100,
  combinations(
    [
      'apartment',
      'bungalow',
      'shop',
      'office',
      'warehouse',
      'restaurant',
      'school',
      'clinic',
      'retail store',
      'workshop',
    ],
    [
      'scrap clear out checklist',
      'old furniture sorting',
      'appliance inventory',
      'metal storage planning',
      'paper clear out',
      'electrical asset inventory',
      'moving day material audit',
      'renovation waste separation',
      'confidential document handling',
      'scrap loading questions',
    ],
    (a, b) => `${a} ${b}`,
  ),
  '/commercial-scrap',
)
allocate(
  'location-candidates',
  350,
  combinations(
    areas,
    [
      'scrap dealer',
      'scrap buyer',
      'scrap collection',
      'scrap pickup',
      'factory scrap enquiry',
      'scrap quotation',
      'scrap centre access',
    ],
    (a, b) => [`${b} ${a}`, '', a],
  ),
  '/locations',
  'local',
)
allocate(
  'material-location',
  400,
  combinations(materials.slice(0, 8), areas, (a, b) => [`${a} scrap enquiry ${b}`, a, b]),
  '/materials',
  'local',
)
allocate(
  'price-education',
  100,
  combinations(
    materials,
    ['scrap price factors', 'scrap net weight and value', 'scrap quotation deductions'],
    (a, b) => [`${a} ${b}`, a],
  ),
  '/scrap-rates',
)
allocate(
  'questions',
  150,
  combinations(
    materials,
    [
      'what information is needed to assess',
      'what attachments affect',
      'what contamination matters for',
      'what questions should a seller ask about',
      'what records help describe',
    ],
    (a, b) => [`${b} ${a} scrap`, a],
  ),
  '/faq',
)
allocate(
  'industry-resources',
  100,
  combinations(
    industries,
    [
      'material recovery glossary',
      'scrap record template',
      'asset disposal responsibilities',
      'vendor comparison checklist',
      'material stream audit',
    ],
    (a, b) => `${a} ${b}`,
  ),
  '/resources',
)
allocate(
  'article-candidates',
  200,
  combinations(
    materials,
    [
      'common seller misconceptions',
      'questions before accepting an offer',
      'why source information matters',
      'how mixed lots complicate assessment',
      'when to request professional advice',
      'planning a repeat material review',
    ],
    (a, b) => [`${a} scrap ${b}`, a],
  ),
  '/blog',
)
const translations = [
  ['iron', 'لوہے'],
  ['copper', 'تانبے'],
  ['aluminium', 'ایلومینیم'],
  ['steel', 'اسٹیل'],
  ['paper', 'کاغذ'],
  ['plastic', 'پلاسٹک'],
  ['batteries', 'بیٹری'],
  ['electronics', 'الیکٹرانکس'],
  ['machinery', 'مشینری'],
  ['cardboard', 'گتے'],
]
allocate(
  'urdu-roman-urdu',
  100,
  [
    ...combinations(
      translations,
      [
        'کے سکریپ کی شناخت',
        'کے سکریپ کی تیاری',
        'کے سکریپ کا وزن',
        'کے سکریپ کی قیمت کے عوامل',
        'کے سکریپ کے بارے میں سوالات',
      ],
      (a, b) => [`${a[1]} ${b}`, a[0], '', 'ur'],
    ),
    ...combinations(
      translations,
      [
        'scrap ki pehchan',
        'scrap bechne ki tayari',
        'scrap ka wazan',
        'scrap ki qeemat ke asbab',
        'scrap ke bare mein sawalat',
      ],
      (a, b) => [`${a[0]} ${b}`, a[0], '', 'roman-ur'],
    ),
  ],
  '/resources',
)
allocate(
  'extended-opportunities',
  100,
  combinations(
    industries,
    [
      'scrap enquiry evidence checklist',
      'material ownership questions',
      'scrap collection responsibility matrix',
      'scrap quotation comparison worksheet',
      'end of life material reporting',
    ],
    (a, b) => `${a} ${b}`,
  ),
  '/resources',
)

const businessTopics = [
  ['scrap buyer', '/scrap-buying'],
  ['scrap dealer', '/scrap-buying'],
  ['kabaad wala', '/scrap-buying'],
  ['sell old scrap', '/scrap-buying'],
  ['scrap collection service', '/scrap-collection'],
  ['fast scrap pickup', '/scrap-pickup'],
  ['copper scrap buyer', '/copper-scrap'],
  ['iron scrap buyer', '/iron-scrap'],
  ['aluminium scrap buyer', '/aluminium-scrap'],
  ['office scrap buyer', '/office-scrap'],
  ['industrial scrap buyer', '/industrial-scrap'],
  ['factory scrap collection', '/industrial-scrap'],
  ['AC scrap buyer', '/ac-scrap-buyer'],
  ['fridge scrap buyer', '/refrigerator-scrap'],
  ['computer scrap buyer', '/computer-scrap'],
  ['battery scrap buyer', '/batteries'],
  ['bungalow clearance', '/bungalow-clearance'],
  ['restaurant equipment scrap', '/restaurant-equipment-scrap'],
  ['school scrap collection', '/school-scrap'],
  ['hospital equipment scrap', '/hospital-equipment-scrap'],
]
const expandedAreas = [
  'Garden East',
  'DHA Defence',
  'Clifton',
  'Gulshan-e-Iqbal',
  'North Nazimabad',
  'Korangi',
  'Landhi',
  'Saddar',
]
const enquiryIntents = [
  'photo quotation',
  'pickup availability questions',
  'material acceptance checklist',
  'estimated quantity guidance',
  'weighing questions',
  'payment terms explained',
  'collection access planning',
  'inspection requirements',
  'seller preparation guide',
  'bulk enquiry details',
  'appointment planning',
  'mixed lot assessment',
  'safe handling questions',
  'contact and directions',
  'quotation comparison',
]
const start = records.length
allocate(
  'expanded-english-keywords',
  2400,
  businessTopics.flatMap(([topic]) =>
    expandedAreas.flatMap((area) =>
      enquiryIntents.map((intent) => [`${topic} ${area} ${intent}`, topic, area]),
    ),
  ),
  '/services',
)
const localWords = [
  ['iron', 'لوہے', 'loha'],
  ['copper', 'تانبے', 'tamba'],
  ['aluminium', 'ایلومینیم', 'aluminium'],
  ['steel', 'اسٹیل', 'steel'],
  ['batteries', 'بیٹری', 'battery'],
  ['computers', 'کمپیوٹر', 'computer'],
  ['refrigerators', 'فریج', 'fridge'],
  ['air conditioners', 'اے سی', 'AC'],
  ['machinery', 'مشینری', 'machinery'],
  ['office furniture', 'دفتری فرنیچر', 'office furniture'],
]
const localAreas = [
  ['Garden East', 'گارڈن ایسٹ'],
  ['Garden West', 'گارڈن ویسٹ'],
  ['DHA', 'ڈی ایچ اے'],
  ['Clifton', 'کلفٹن'],
  ['PECHS', 'پی ای سی ایچ ایس'],
  ['Gulshan-e-Iqbal', 'گلشن اقبال'],
  ['Korangi', 'کورنگی'],
  ['Landhi', 'لانڈھی'],
  ['Malir', 'ملیر'],
  ['Saddar', 'صدر'],
]
allocate(
  'expanded-urdu-keywords',
  300,
  localWords.flatMap(([material, urdu]) =>
    localAreas.flatMap(([area, urduArea]) =>
      ['قیمت کی معلومات', 'فوٹو سے تخمینہ', 'اٹھانے کی دستیابی'].map((question) => [
        `${urdu} کا سکریپ ${urduArea} ${question}`,
        material,
        area,
        'ur',
      ]),
    ),
  ),
  '/resources',
)
allocate(
  'expanded-roman-urdu-keywords',
  300,
  localWords.flatMap(([material, , roman]) =>
    localAreas.flatMap(([area]) =>
      ['qeemat ki maloomat', 'tasveer se andaza', 'pickup ki dastiyabi'].map((question) => [
        `${roman} ka scrap ${area} ${question}`,
        material,
        area,
        'roman-ur',
      ]),
    ),
  ),
  '/resources',
)
for (const record of records.slice(start)) {
  const topic = businessTopics.find(([name]) => record.keyword.startsWith(name))
  if (topic) record.plannedCanonical = topic[1]
  record.notes =
    'Business relevance informed by the owner brief and supplied reference website. Search demand, competition, distinct intent, language quality, and pickup coverage remain unverified. Do not auto-publish.'
}
for (const [index, record] of records.entries()) {
  record.evidenceURL = index >= start ? 'https://scrapcenter.netlify.app/' : ''
  record.researchedAt = index >= start ? new Date().toISOString() : null
}

if (records.length !== 5100 || new Set(records.map((x) => x.proposedURL)).size !== records.length)
  throw new Error('Registry count or URL uniqueness failed')
if (new Set(records.map((x) => x.keyword)).size !== records.length)
  throw new Error('Duplicate primary keyword candidate')
const quote = (x) => `"${String(x ?? '').replaceAll('"', '""')}"`
const columns = Object.keys(records[0])
await mkdir('public/downloads', { recursive: true })
await writeFile(
  'public/downloads/url-opportunities.csv',
  [columns.join(','), ...records.map((r) => columns.map((k) => quote(r[k])).join(','))].join('\n'),
)
await writeFile(
  'public/downloads/keyword-map.csv',
  [
    'keyword,intent,language,proposed_url,planned_canonical,review_status',
    ...records.map((r) =>
      [r.keyword, r.intent, r.language, r.proposedURL, r.plannedCanonical, r.reviewStatus]
        .map(quote)
        .join(','),
    ),
  ].join('\n'),
)
await writeFile(
  'public/downloads/planning-summary.json',
  JSON.stringify(
    {
      count: records.length,
      status: 'unresearched',
      note: '5,100 candidate research records, including English, Urdu and Roman Urdu. Business relevance is informed by the owner brief; search demand, competition and distinct intent are not validated. These are not 5,100 published or researched-to-completion pages.',
      categories: Object.fromEntries(
        [...new Set(records.map((x) => x.category))].map((c) => [
          c,
          records.filter((r) => r.category === c).length,
        ]),
      ),
    },
    null,
    2,
  ),
)
// This is CLI input preparation only; the script never connects to or mutates Payload.
const batchSize = Number(process.env.PLAN_BATCH_SIZE || 100)
await mkdir('/tmp/farooq-planning', { recursive: true })
for (let i = 0; i < records.length; i += batchSize) {
  await writeFile(
    `/tmp/farooq-planning/batch-${String(i / batchSize).padStart(2, '0')}.json`,
    JSON.stringify({
      slug: 'opportunities',
      documents: records.slice(i, i + batchSize).map(({ plannedCanonical, ...data }) => ({
        data: {
          ...data,
          notes: `${data.notes} Planned hub: ${plannedCanonical}.`,
        },
      })),
    }),
  )
}
console.log(
  `Prepared ${records.length} unresearched candidates; ${Math.ceil(records.length / batchSize)} CLI input batches.`,
)

const angles = [
  [
    'photo quotation checklist',
    'Explain exactly which views, labels, missing parts and condition details help describe this lot. Do not imply a guaranteed final price from photographs.',
  ],
  [
    'collection access guide',
    'Identify item-specific access, loading, ownership and safe preparation questions. Area coverage must be checked, not assumed.',
  ],
  [
    'inspection and weighing questions',
    'Explain gross versus net quantity, attachments, mixed material and the assumptions to confirm before accepting a quotation.',
  ],
  [
    'safe preparation and exclusions',
    'Document item-specific hazards and exclusions without inventing specialist certifications or capabilities. Obtain qualified review where appropriate.',
  ],
  [
    'payment and handover guide',
    'Describe the documents, inventory, inspection stage, agreed payment terms and clear handover record relevant to this seller type.',
  ],
]
const briefs = businessTopics.flatMap(([topic, canonical]) =>
  angles.map(([angle, contribution]) => ({
    title: `${topic}: ${angle}`,
    canonicalDestination: canonical,
    intent: /guide|checklist|questions/.test(angle) ? 'informational' : 'transactional',
    proposedURL: `/research-candidate/expanded-briefs/${slug(`${topic}-${angle}`)}/`,
    audience: `Karachi customers enquiring about ${topic}`,
    mainQuestion: `What should a customer know about ${angle} for ${topic}?`,
    distinctContribution: contribution,
    evidenceURL: 'https://scrapcenter.netlify.app/',
    evidenceScope:
      'First-party business topic only; not keyword volume, competition, customer evidence, or verified coverage.',
    editorialStatus: 'Research and consolidation required',
  })),
)
const briefColumns = Object.keys(briefs[0])
await writeFile(
  'public/downloads/additional-page-briefs.csv',
  [
    briefColumns.join(','),
    ...briefs.map((brief) => briefColumns.map((k) => quote(brief[k])).join(',')),
  ].join('\n'),
)
console.log(`Prepared ${briefs.length} additional topic briefs; none is automatically published.`)
