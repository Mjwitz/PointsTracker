import { PrismaClient, BenefitFrequency } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed...");
  
  // Create default user for dev
  await prisma.user.upsert({
    where: { id: "default-user" },
    update: {},
    create: {
      id: "default-user",
      name: "Default User",
      email: "default@example.com",
    },
  });

  // 1. Reward Programs
  const programsData = [
    { name: "American Express Membership Rewards", pointValuation: 0.02 },
    { name: "Chase Ultimate Rewards", pointValuation: 0.0205 },
    { name: "Citi ThankYou Points", pointValuation: 0.018 },
    { name: "Capital One Miles", pointValuation: 0.0185 },
    { name: "Bilt Rewards", pointValuation: 0.0205 },
    { name: "Wells Fargo Rewards", pointValuation: 0.016 },
  ];

  for (const p of programsData) {
    await prisma.rewardProgram.upsert({
      where: { name: p.name },
      update: { pointValuation: p.pointValuation },
      create: p,
    });
  }
  
  const amexProg = await prisma.rewardProgram.findUnique({ where: { name: "American Express Membership Rewards" } });
  const chaseProg = await prisma.rewardProgram.findUnique({ where: { name: "Chase Ultimate Rewards" } });
  const capOneProg = await prisma.rewardProgram.findUnique({ where: { name: "Capital One Miles" } });
  const biltProg = await prisma.rewardProgram.findUnique({ where: { name: "Bilt Rewards" } });
  const wellsProg = await prisma.rewardProgram.findUnique({ where: { name: "Wells Fargo Rewards" } });
  const citiProg = await prisma.rewardProgram.findUnique({ where: { name: "Citi ThankYou Points" } });

  // 2. Transfer Partners & Rules
  // Wipe existing ones first to ensure clean state
  await prisma.programTransferRule.deleteMany({});
  await prisma.transferPartner.deleteMany({});
  
  const partnersData = [
    // Airlines
    { name: "Aer Lingus", type: "AIRLINE" },
    { name: "Air Canada Aeroplan", type: "AIRLINE" },
    { name: "Air France-KLM Flying Blue", type: "AIRLINE" },
    { name: "ANA Mileage Club", type: "AIRLINE" },
    { name: "Avianca LifeMiles", type: "AIRLINE" },
    { name: "British Airways Executive Club", type: "AIRLINE" },
    { name: "Cathay Pacific Asia Miles", type: "AIRLINE" },
    { name: "Delta SkyMiles", type: "AIRLINE" },
    { name: "Emirates Skywards", type: "AIRLINE" },
    { name: "Etihad Guest", type: "AIRLINE" },
    { name: "Iberia Plus", type: "AIRLINE" },
    { name: "JetBlue TrueBlue", type: "AIRLINE" },
    { name: "Qantas Frequent Flyer", type: "AIRLINE" },
    { name: "Qatar Airways Privilege Club", type: "AIRLINE" },
    { name: "Singapore Airlines KrisFlyer", type: "AIRLINE" },
    { name: "Virgin Atlantic Flying Club", type: "AIRLINE" },
    { name: "United Airlines MileagePlus", type: "AIRLINE" },
    { name: "Southwest Airlines Rapid Rewards", type: "AIRLINE" },
    { name: "American Airlines AAdvantage", type: "AIRLINE" },
    { name: "Alaska Airlines Mileage Plan", type: "AIRLINE" },
    { name: "Turkish Airlines Miles&Smiles", type: "AIRLINE" },
    { name: "Finnair Plus", type: "AIRLINE" },
    { name: "TAP Air Portugal", type: "AIRLINE" },
    { name: "Hawaiian Airlines Miles", type: "AIRLINE" },
    { name: "Aeromexico Club Premier", type: "AIRLINE" },
    { name: "Japan Airlines Mileage Bank", type: "AIRLINE" },
    
    // Hotels
    { name: "World of Hyatt", type: "HOTEL" },
    { name: "Marriott Bonvoy", type: "HOTEL" },
    { name: "Hilton Honors", type: "HOTEL" },
    { name: "Choice Privileges", type: "HOTEL" },
    { name: "Wyndham Rewards", type: "HOTEL" },
    { name: "IHG One Rewards", type: "HOTEL" },
    { name: "Accor Live Limitless", type: "HOTEL" },
  ];

  for (const p of partnersData) {
    await prisma.transferPartner.upsert({
      where: { name: p.name },
      update: { type: p.type },
      create: p,
    });
  }

  const getPartnerId = async (name: string) => {
    const p = await prisma.transferPartner.findUnique({ where: { name } });
    return p?.id;
  };

  const addRule = async (progId: string | undefined, partnerName: string, ratio: number) => {
    if (!progId) return;
    const partnerId = await getPartnerId(partnerName);
    if (!partnerId) return;
    await prisma.programTransferRule.create({
      data: { rewardProgramId: progId, transferPartnerId: partnerId, ratio }
    });
  };

  // --- AMEX Rules ---
  const amexPartners = [
    "Aer Lingus", "Air Canada Aeroplan", "Air France-KLM Flying Blue", "ANA Mileage Club", 
    "Avianca LifeMiles", "British Airways Executive Club", "Cathay Pacific Asia Miles", 
    "Delta SkyMiles", "Etihad Guest", "Iberia Plus", "Qantas Frequent Flyer", 
    "Qatar Airways Privilege Club", "Singapore Airlines KrisFlyer", "Virgin Atlantic Flying Club",
    "Hawaiian Airlines Miles"
  ];
  for (const p of amexPartners) await addRule(amexProg?.id, p, 1.0);
  await addRule(amexProg?.id, "Emirates Skywards", 0.8);
  await addRule(amexProg?.id, "JetBlue TrueBlue", 0.8);
  await addRule(amexProg?.id, "Aeromexico Club Premier", 1.6);
  await addRule(amexProg?.id, "Choice Privileges", 1.0);
  await addRule(amexProg?.id, "Marriott Bonvoy", 1.0);
  await addRule(amexProg?.id, "Hilton Honors", 2.0);

  // --- CHASE Rules ---
  const chasePartners = [
    "Aer Lingus", "Air Canada Aeroplan", "Air France-KLM Flying Blue", "British Airways Executive Club", 
    "Iberia Plus", "JetBlue TrueBlue", "Singapore Airlines KrisFlyer", "Southwest Airlines Rapid Rewards", 
    "United Airlines MileagePlus", "Virgin Atlantic Flying Club", "World of Hyatt", "Marriott Bonvoy", "IHG One Rewards"
  ];
  for (const p of chasePartners) await addRule(chaseProg?.id, p, 1.0);

  // --- CAPITAL ONE Rules ---
  const capOnePartners = [
    "Air Canada Aeroplan", "Air France-KLM Flying Blue", "Avianca LifeMiles", "British Airways Executive Club", 
    "Cathay Pacific Asia Miles", "Emirates Skywards", "Etihad Guest", "Finnair Plus", "Qantas Frequent Flyer", 
    "Qatar Airways Privilege Club", "Singapore Airlines KrisFlyer", "TAP Air Portugal", "Turkish Airlines Miles&Smiles", 
    "Virgin Atlantic Flying Club", "Choice Privileges", "Wyndham Rewards", "Aeromexico Club Premier"
  ];
  for (const p of capOnePartners) await addRule(capOneProg?.id, p, 1.0);
  await addRule(capOneProg?.id, "Accor Live Limitless", 0.5);
  await addRule(capOneProg?.id, "Japan Airlines Mileage Bank", 0.75); // 4:3 rate

  // --- CITI Rules (Premium) ---
  const citiPartners = [
    "American Airlines AAdvantage", "Air France-KLM Flying Blue", "Avianca LifeMiles", "Cathay Pacific Asia Miles", 
    "Etihad Guest", "Qantas Frequent Flyer", "Qatar Airways Privilege Club", "Singapore Airlines KrisFlyer", 
    "Turkish Airlines Miles&Smiles", "Virgin Atlantic Flying Club", "Wyndham Rewards", "JetBlue TrueBlue", "Aeromexico Club Premier"
  ];
  for (const p of citiPartners) await addRule(citiProg?.id, p, 1.0);
  await addRule(citiProg?.id, "Choice Privileges", 2.0);

  // --- WELLS FARGO Rules ---
  const wellsPartners = [
    "Aer Lingus", "Air France-KLM Flying Blue", "Avianca LifeMiles", "British Airways Executive Club", 
    "Iberia Plus", "JetBlue TrueBlue", "Virgin Atlantic Flying Club"
  ];
  for (const p of wellsPartners) await addRule(wellsProg?.id, p, 1.0);
  await addRule(wellsProg?.id, "Choice Privileges", 2.0);
  await addRule(wellsProg?.id, "Wyndham Rewards", 2.0);

  // --- BILT Rules ---
  const biltPartners = [
    "Air Canada Aeroplan", "Air France-KLM Flying Blue", "Alaska Airlines Mileage Plan", "American Airlines AAdvantage",
    "Avianca LifeMiles", "British Airways Executive Club", "Cathay Pacific Asia Miles", "Emirates Skywards", 
    "Etihad Guest", "Hawaiian Airlines Miles", "Iberia Plus", "Qatar Airways Privilege Club", "Southwest Airlines Rapid Rewards", 
    "Turkish Airlines Miles&Smiles", "United Airlines MileagePlus", "Virgin Atlantic Flying Club",
    "World of Hyatt", "Marriott Bonvoy", "IHG One Rewards", "Hilton Honors", "Wyndham Rewards", "Japan Airlines Mileage Bank"
  ];
  for (const p of biltPartners) await addRule(biltProg?.id, p, 1.0); // 1:1 rate
  await addRule(biltProg?.id, "Accor Live Limitless", 0.66);

  // 3. Credit Cards (Maintain existing logic)
  const cards = [
    // ... all cards previously added ...
    {
      name: "The Platinum Card from American Express",
      bank: "American Express",
      annualFee: 895,
      rewardProgramId: amexProg?.id,
      benefits: [
        { name: "$300 Semi-Annual Hotel Credit", value: 600, frequency: BenefitFrequency.BI_YEARLY, description: "Two $300 credits for prepaid FHR/HC via Amex Travel." },
        { name: "$200 Airline Fee Credit", value: 200, frequency: BenefitFrequency.YEARLY, description: "Incidental fees on one selected airline." },
        { name: "$200 Uber Cash", value: 200, frequency: BenefitFrequency.MONTHLY, description: "$15/month + $20 in December." },
        { name: "$400 Resy Dining Credit", value: 400, frequency: BenefitFrequency.QUARTERLY, description: "$100 per quarter." },
        { name: "$300 Digital Entertainment Credit", value: 300, frequency: BenefitFrequency.MONTHLY, description: "$25/month for select services." },
        { name: "$120 Uber One Credit", value: 120, frequency: BenefitFrequency.YEARLY, description: "Annual Uber One membership." },
        { name: "$199 CLEAR Plus Credit", value: 199, frequency: BenefitFrequency.YEARLY, description: "CLEAR Plus membership." },
      ],
      earningRates: [
        { category: "Flights", multiplier: 5.0, description: "Booked direct or via Amex Travel" },
        { category: "Prepaid Hotels", multiplier: 5.0, description: "Booked via Amex Travel" },
        { category: "Other", multiplier: 1.0, description: "Base rate" },
      ]
    },
    {
      name: "American Express Gold Card",
      bank: "American Express",
      annualFee: 325,
      rewardProgramId: amexProg?.id,
      benefits: [
        { name: "$120 Uber Cash", value: 120, frequency: BenefitFrequency.MONTHLY, description: "$10/month." },
        { name: "$120 Dining Credit", value: 120, frequency: BenefitFrequency.MONTHLY, description: "$10/month at select partners." },
        { name: "$100 Resy Credit", value: 100, frequency: BenefitFrequency.BI_YEARLY, description: "$50 semi-annually." },
        { name: "$84 Dunkin' Credit", value: 84, frequency: BenefitFrequency.MONTHLY, description: "$7/month." },
      ],
      earningRates: [
        { category: "Dining", multiplier: 4.0, description: "Restaurants worldwide (up to $50k/yr)" },
        { category: "Groceries", multiplier: 4.0, description: "U.S. Supermarkets (up to $25k/yr)" },
        { category: "Prepaid Hotels", multiplier: 5.0, description: "Booked via Amex Travel" },
        { category: "Flights", multiplier: 3.0, description: "Booked direct or via Amex Travel" },
        { category: "Other", multiplier: 1.0, description: "Base rate" },
      ]
    },
    {
        name: "American Express Green Card",
        bank: "American Express",
        annualFee: 150,
        rewardProgramId: amexProg?.id,
        benefits: [
          { name: "$199 CLEAR Plus Credit", value: 199, frequency: BenefitFrequency.YEARLY, description: "Annual membership fee." },
        ],
        earningRates: [
          { category: "Travel", multiplier: 3.0, description: "Airfare, hotels, cruises, rentals, etc." },
          { category: "Transit", multiplier: 3.0, description: "Trains, subways, rideshares, etc." },
          { category: "Dining", multiplier: 3.0, description: "Worldwide" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
        name: "American Express Blue Business Plus",
        bank: "American Express",
        annualFee: 0,
        rewardProgramId: amexProg?.id,
        benefits: [],
        earningRates: [
          { category: "Everything", multiplier: 2.0, description: "On first $50,000 per year" },
          { category: "Other", multiplier: 1.0, description: "After $50k cap" },
        ]
    },
    {
      name: "Chase Sapphire Reserve",
      bank: "Chase",
      annualFee: 795,
      rewardProgramId: chaseProg?.id,
      benefits: [
        { name: "$300 Annual Travel Credit", value: 300, frequency: BenefitFrequency.YEARLY, description: "Reimburses any travel purchase." },
        { name: "$500 The Edit Hotel Credit", value: 500, frequency: BenefitFrequency.YEARLY, description: "For bookings at 'The Edit' properties." },
        { name: "$300 Dining Credit", value: 300, frequency: BenefitFrequency.BI_YEARLY, description: "$150 semi-annually." },
        { name: "$300 StubHub Credit", value: 300, frequency: BenefitFrequency.BI_YEARLY, description: "$150 semi-annually." },
        { name: "Priority Pass Select", value: 469, frequency: BenefitFrequency.YEARLY, description: "Airport lounge access." },
      ],
      earningRates: [
        { category: "Chase Travel", multiplier: 8.0, description: "Hotels, car rentals, and flights via Chase Travel" },
        { category: "Flights & Hotels Direct", multiplier: 4.0, description: "Booked directly with provider" },
        { category: "Dining", multiplier: 3.0, description: "Worldwide" },
        { category: "Lyft", multiplier: 5.0, description: "Through Sept 2027" },
        { category: "Other", multiplier: 1.0, description: "Base rate" },
      ]
    },
    {
        name: "Chase Sapphire Preferred Card",
        bank: "Chase",
        annualFee: 95,
        rewardProgramId: chaseProg?.id,
        benefits: [
          { name: "$50 Annual Chase Travel Hotel Credit", value: 50, frequency: BenefitFrequency.YEARLY, description: "For stays booked via Chase Travel." },
        ],
        earningRates: [
          { category: "Chase Travel", multiplier: 5.0, description: "Portal bookings" },
          { category: "Dining", multiplier: 3.0, description: "Worldwide" },
          { category: "Online Groceries", multiplier: 3.0, description: "Excludes superstores" },
          { category: "Streaming", multiplier: 3.0, description: "Select services" },
          { category: "Other Travel", multiplier: 2.0, description: "Direct bookings, transit, etc." },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
        name: "Chase Freedom Flex",
        bank: "Chase",
        annualFee: 0,
        rewardProgramId: chaseProg?.id,
        benefits: [
          { name: "Cell Phone Protection", value: 800, frequency: BenefitFrequency.YEARLY, description: "Up to $800 per claim." },
        ],
        earningRates: [
          { category: "Rotating Categories", multiplier: 5.0, description: "Up to $1,500/qtr" },
          { category: "Chase Travel", multiplier: 5.0, description: "Via portal" },
          { category: "Dining", multiplier: 3.0, description: "Worldwide" },
          { category: "Drugstores", multiplier: 3.0, description: "Permanent category" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
        name: "Chase Freedom Unlimited",
        bank: "Chase",
        annualFee: 0,
        rewardProgramId: chaseProg?.id,
        benefits: [],
        earningRates: [
          { category: "Everything", multiplier: 1.5, description: "Unlimited baseline" },
          { category: "Chase Travel", multiplier: 5.0, description: "Via portal" },
          { category: "Dining", multiplier: 3.0, description: "Worldwide" },
          { category: "Drugstores", multiplier: 3.0, description: "Permanent category" },
        ]
    },
    {
        name: "Chase Freedom (Legacy)",
        bank: "Chase",
        annualFee: 0,
        rewardProgramId: chaseProg?.id,
        benefits: [],
        earningRates: [
          { category: "Rotating Categories", multiplier: 5.0, description: "Up to $1,500/qtr (Activation required)" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
      name: "Capital One Venture X Rewards Credit Card",
      bank: "Capital One",
      annualFee: 395,
      rewardProgramId: capOneProg?.id,
      benefits: [
        { name: "$300 Annual Travel Credit", value: 300, frequency: BenefitFrequency.YEARLY, description: "For bookings via Capital One Travel." },
        { name: "10,000 Anniversary Miles", value: 100, frequency: BenefitFrequency.YEARLY, description: "Bonus miles on every anniversary." },
        { name: "Priority Pass / Capital One Lounge", value: 469, frequency: BenefitFrequency.YEARLY, description: "Unlimited lounge access." },
      ],
      earningRates: [
        { category: "Hotels & Rentals (Portal)", multiplier: 10.0, description: "Via Capital One Travel" },
        { category: "Flights (Portal)", multiplier: 5.0, description: "Via Capital One Travel" },
        { category: "Entertainment", multiplier: 5.0, description: "Via Capital One Entertainment" },
        { category: "Other", multiplier: 2.0, description: "Unlimited baseline" },
      ]
    },
    {
        name: "Capital One SavorOne Rewards",
        bank: "Capital One",
        annualFee: 0,
        rewardProgramId: capOneProg?.id,
        benefits: [],
        earningRates: [
          { category: "Dining", multiplier: 3.0, description: "Includes takeout and delivery" },
          { category: "Groceries", multiplier: 3.0, description: "Excludes superstores" },
          { category: "Entertainment", multiplier: 3.0, description: "Movies, plays, concerts, etc." },
          { category: "Streaming", multiplier: 3.0, description: "Popular services" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Hotels/Rentals via Capital One Travel" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
        name: "Capital One Quicksilver Cash Rewards",
        bank: "Capital One",
        annualFee: 0,
        rewardProgramId: capOneProg?.id,
        benefits: [],
        earningRates: [
          { category: "Everything", multiplier: 1.5, description: "Unlimited flat rate" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Hotels/Rentals via Capital One Travel" },
        ]
    },
    {
        name: "Capital One Venture Rewards",
        bank: "Capital One",
        annualFee: 95,
        rewardProgramId: capOneProg?.id,
        benefits: [
          { name: "Global Entry / TSA PreCheck Credit", value: 120, frequency: BenefitFrequency.EVERY_4_YEARS, description: "Every 4 years." },
        ],
        earningRates: [
          { category: "Everything", multiplier: 2.0, description: "Unlimited flat rate" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Hotels/Rentals via Capital One Travel" },
        ]
    },
    {
        name: "Capital One VentureOne Rewards",
        bank: "Capital One",
        annualFee: 0,
        rewardProgramId: capOneProg?.id,
        benefits: [],
        earningRates: [
          { category: "Everything", multiplier: 1.25, description: "Unlimited flat rate" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Hotels/Rentals via Capital One Travel" },
        ]
    },
    {
      name: "Citi Strata Elite",
      bank: "Citi",
      annualFee: 595,
      rewardProgramId: citiProg?.id,
      benefits: [
        { name: "$300 Annual Hotel Benefit", value: 300, frequency: BenefitFrequency.YEARLY, description: "Stays of 2+ nights via Citi Travel." },
        { name: "$200 Splurge Credit", value: 200, frequency: BenefitFrequency.YEARLY, description: "Partners like AA, Best Buy, Live Nation." },
        { name: "Priority Pass Select", value: 469, frequency: BenefitFrequency.YEARLY, description: "Airport lounge access." },
      ],
      earningRates: [
        { category: "Hotels/Cars (Portal)", multiplier: 12.0, description: "Via Citi Travel" },
        { category: "Air Travel (Portal)", multiplier: 6.0, description: "Via Citi Travel" },
        { category: "Weekend Dining", multiplier: 6.0, description: "Fri/Sat 6PM-6AM ET" },
        { category: "Dining (Regular)", multiplier: 3.0, description: "Other times" },
        { category: "Other", multiplier: 1.5, description: "Unlimited baseline" },
      ]
    },
    {
        name: "Citi Strata Premier",
        bank: "Citi",
        annualFee: 95,
        rewardProgramId: citiProg?.id,
        benefits: [
          { name: "$100 Annual Hotel Benefit", value: 100, frequency: BenefitFrequency.YEARLY, description: "Off single stay of $500+ via Citi Travel." },
        ],
        earningRates: [
          { category: "Hotels/Cars (Portal)", multiplier: 10.0, description: "Via Citi Travel" },
          { category: "Travel (Direct/Portal)", multiplier: 3.0, description: "Airfare and other hotels" },
          { category: "Dining", multiplier: 3.0, description: "Restaurants worldwide" },
          { category: "Supermarkets", multiplier: 3.0, description: "" },
          { category: "Gas / EV Charging", multiplier: 3.0, description: "" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
        name: "Citi Double Cash",
        bank: "Citi",
        annualFee: 0,
        rewardProgramId: citiProg?.id,
        benefits: [],
        earningRates: [
          { category: "Everything", multiplier: 2.0, description: "1% when you buy, 1% as you pay" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Via Citi Travel" },
        ]
    },
    {
        name: "Citi Custom Cash",
        bank: "Citi",
        annualFee: 0,
        rewardProgramId: citiProg?.id,
        benefits: [],
        earningRates: [
          { category: "Top Spend Category", multiplier: 5.0, description: "On first $500 spent per month" },
          { category: "Travel (Portal)", multiplier: 5.0, description: "Via Citi Travel" },
          { category: "Other", multiplier: 1.0, description: "Base rate" },
        ]
    },
    {
      name: "Bilt Blue Card",
      bank: "Column N.A.",
      annualFee: 0,
      rewardProgramId: biltProg?.id,
      benefits: [
        { name: "Cell Phone Protection", value: 800, frequency: BenefitFrequency.YEARLY, description: "Up to $800 per claim." },
      ],
      earningRates: [
        { category: "Everything", multiplier: 1.0, description: "1X Points + 4% Bilt Cash" },
        { category: "Rent/Mortgage", multiplier: 1.0, description: "Via Bilt Cash 'unlock' system" },
      ]
    },
    {
      name: "Bilt Obsidian Card",
      bank: "Column N.A.",
      annualFee: 95,
      rewardProgramId: biltProg?.id,
      benefits: [
        { name: "$100 Bilt Travel Credit", value: 100, frequency: BenefitFrequency.BI_YEARLY, description: "$50 semi-annually for 2+ night stays." },
      ],
      earningRates: [
        { category: "Dining OR Groceries", multiplier: 3.0, description: "User choice" },
        { category: "Travel", multiplier: 2.0, description: "Direct bookings" },
        { category: "Everything", multiplier: 1.0, description: "1X Points + 4% Bilt Cash" },
      ]
    },
    {
      name: "Bilt Palladium Card",
      bank: "Column N.A.",
      annualFee: 495,
      rewardProgramId: biltProg?.id,
      benefits: [
        { name: "$400 Bilt Travel Credit", value: 400, frequency: BenefitFrequency.BI_YEARLY, description: "$200 semi-annually for 2+ night stays." },
        { name: "$200 Bilt Cash Credit", value: 200, frequency: BenefitFrequency.YEARLY, description: "Annual Bilt Cash bonus." },
        { name: "Priority Pass Select", value: 469, frequency: BenefitFrequency.YEARLY, description: "Includes 2 guests." },
      ],
      earningRates: [
        { category: "Everything", multiplier: 2.0, description: "2X Points + 4% Bilt Cash" },
        { category: "Rent/Mortgage", multiplier: 1.0, description: "Via Bilt Cash 'unlock' system" },
      ]
    },
    {
      name: "Bilt Mastercard",
      bank: "Wells Fargo",
      annualFee: 0,
      rewardProgramId: biltProg?.id,
      benefits: [
        { name: "Rent Rewards (No Fees)", value: 0, frequency: BenefitFrequency.MONTHLY, description: "Earn 1x on rent without transaction fees." },
      ],
      earningRates: [
        { category: "Dining", multiplier: 3.0, description: "6x on Rent Day" },
        { category: "Travel", multiplier: 2.0, description: "4x on Rent Day" },
        { category: "Rent", multiplier: 1.0, description: "Up to 100k pts/yr" },
        { category: "Other", multiplier: 1.0, description: "2x on Rent Day" },
      ]
    },
    {
      name: "Wells Fargo Autograph Journey Card",
      bank: "Wells Fargo",
      annualFee: 95,
      rewardProgramId: wellsProg?.id,
      benefits: [
        { name: "$50 Annual Airline Credit", value: 50, frequency: BenefitFrequency.YEARLY, description: "Reimburses airline purchases." },
      ],
      earningRates: [
        { category: "Hotels", multiplier: 5.0, description: "Direct or portal" },
        { category: "Airlines", multiplier: 4.0, description: "Direct or portal" },
        { category: "Dining", multiplier: 3.0, description: "Worldwide" },
        { category: "Other Travel", multiplier: 3.0, description: "Car rentals, cruises, etc." },
        { category: "Other", multiplier: 1.0, description: "Base rate" },
      ]
    }
  ];

  for (const card of cards) {
    if (!card.rewardProgramId) continue;
    const cardId = `seed-${card.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const createdCard = await prisma.creditCard.upsert({
      where: { id: cardId },
      update: { annualFee: card.annualFee, bank: card.bank, rewardProgramId: card.rewardProgramId, name: card.name },
      create: { id: cardId, name: card.name, bank: card.bank, annualFee: card.annualFee, rewardProgramId: card.rewardProgramId },
    });

    for (const benefit of card.benefits) {
      const benefitId = `${cardId}-${benefit.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      await prisma.cardBenefit.upsert({
        where: { id: benefitId },
        update: { value: benefit.value, frequency: benefit.frequency, description: benefit.description, name: benefit.name },
        create: { id: benefitId, creditCardId: createdCard.id, name: benefit.name, value: benefit.value, frequency: benefit.frequency, description: benefit.description },
      });
    }

    for (const rate of card.earningRates) {
      const rateId = `${cardId}-${rate.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      await prisma.earningRate.upsert({
        where: { id: rateId },
        update: { multiplier: rate.multiplier, description: rate.description, category: rate.category },
        create: { id: rateId, creditCardId: createdCard.id, category: rate.category, multiplier: rate.multiplier, description: rate.description },
      });
    }
  }

  console.log("Seed data updated with comprehensive 2025 transfer partners and correct JAL ratios.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
