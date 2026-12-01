/* TRPL Giving Tools v1.10.0 — https://givingtools.labs.trlibrary.com — built 2026-12-01 */
/* ============================================================================
 * TRPL Giving Tools — TAX DATA (single source of truth)
 * ----------------------------------------------------------------------------
 * EVERY dollar figure, rate, threshold and table that the calculators use
 * lives in this one file. Nothing else in the codebase hard-codes a tax number.
 *
 * ANNUAL REVIEW: see docs/TAX-REVIEW.md. The IRS publishes next year's
 * inflation adjustments in a Revenue Procedure each October/November.
 *
 * TWO YEARS AT ONCE. `window.TRPL_TAX` is the full current tax year.
 * `window.TRPL_TAX_NEXT` (bottom of this file) holds ONLY the figures that
 * differ next year; core.js lays it over the current year. While both years
 * are current or future, every tool shows a "Planning for" year switch that
 * opens on the current year. From January 1 (by the visitor's own clock) the
 * past year is hidden and the tools open on the new year automatically, with
 * no deploy. During the January rollover, fold TRPL_TAX_NEXT into TRPL_TAX
 * and set TRPL_TAX_NEXT = null; add the following year's block in the fall.
 *
 * Sources used for the 2026 figures are listed next to each block.
 * ========================================================================== */
window.TRPL_TAX = {
  taxYear: 2026,
  lastReviewed: '2026-09-16',
  reviewDue: '2026-12-01',           // when the next-year figures should be in (2027 added below 2026-12-01)
  lawNote: 'Reflects federal law after the July 2025 One Big Beautiful Bill Act (OBBBA), as adjusted by IRS Rev. Proc. 2025-32 for tax year 2026.',

  /* --- Standard deduction (Rev. Proc. 2025-32) ---------------------------- */
  standardDeduction: { single: 16100, mfj: 32200, hoh: 24150, mfs: 16100 },
  // additional standard deduction, per qualifying person, age 65+ (or blind)
  additional65: { single: 2050, hoh: 2050, mfj: 1650, mfs: 1650 },
  // OBBBA temporary "senior bonus" deduction, 2025–2028, available whether or
  // not you itemize; reduced by 6% of MAGI above the threshold.
  seniorBonus: { amount: 6000, phaseStart: { single: 75000, hoh: 75000, mfj: 150000, mfs: 75000 }, phaseRate: 0.06, firstYear: 2025, lastYear: 2028 },

  /* --- Ordinary income brackets (upper bound of each bracket) ------------- */
  brackets: {
    single: [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [Infinity, .37]],
    mfj:    [[24800, .10], [100800, .12], [211400, .22], [403550, .24], [512450, .32], [768700, .35], [Infinity, .37]],
    hoh:    [[17700, .10], [67450, .12], [105700, .22], [201775, .24], [256200, .32], [640600, .35], [Infinity, .37]],
    mfs:    [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [384350, .35], [Infinity, .37]]
  },
  marginalRates: [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37],

  /* --- Long-term capital gains: taxable income where 15% / 20% begin ------ */
  ltcg: { single: [49450, 545500], mfj: [98900, 613700], hoh: [66200, 579600], mfs: [49450, 306850] },
  niit: { rate: 0.038, threshold: { single: 200000, mfj: 250000, hoh: 200000, mfs: 125000 } },

  /* --- Charitable deduction rules (OBBBA, effective tax year 2026) -------- */
  charitable: {
    nonItemizer: { single: 1000, hoh: 1000, mfs: 1000, mfj: 2000 }, // cash gifts to public charities only; no DAFs
    itemizerFloorPct: 0.005,   // only gifts above 0.5% of AGI are deductible
    topBracketCap: 0.35,       // deduction value capped at 35¢ per $1 for 37%-bracket filers
    agiLimitCash: 0.60,
    agiLimitAppreciated: 0.30,
    carryoverYears: 5
  },

  /* --- SALT cap (OBBBA) --------------------------------------------------- */
  salt: { cap: { single: 40400, mfj: 40400, hoh: 40400, mfs: 20200 }, phaseStart: { single: 505000, mfj: 505000, hoh: 505000, mfs: 252500 }, phaseRate: 0.30, floor: { single: 10000, mfj: 10000, hoh: 10000, mfs: 5000 } },

  /* --- IRA qualified charitable distributions (SECURE 2.0, indexed) ------- */
  qcd: { annualLimit: 111000, splitInterestLimit: 55000, minAge: 70.5, rmdAge: 73, rmdAgeBornAfter1959: 75 },

  /* --- Estate & gift (OBBBA made the higher exemption permanent) ---------- */
  estate: { exemption: 15000000, topRate: 0.40, annualExclusion: 19000 },

  /* --- IRS §7520 rate (changes monthly; Rev. Rul. 2026-24) ---------------- */
  sec7520: { rate: 0.060, month: 'December 2026', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/section-7520-interest-rates' },

  /* --- ACGA suggested maximum single-life gift annuity rates -------------- */
  // Effective 2024-01-01, reconfirmed by ACGA 2025-11-07 for 2026.
  acga: {
    effective: '2024-01-01', reconfirmed: '2025-11-07',
    singleLife: { 60: .052, 61: .053, 62: .054, 63: .055, 64: .056, 65: .057, 66: .058, 67: .059, 68: .061, 69: .062, 70: .063, 71: .064, 72: .066, 73: .067, 74: .068, 75: .070, 76: .072, 77: .074, 78: .076, 79: .078, 80: .081, 81: .083, 82: .085, 83: .087, 84: .089, 85: .091, 86: .093, 87: .095, 88: .097, 89: .099, 90: .101 }
  },

  /* --- IRS Uniform Lifetime Table (for RMD estimates) --------------------- */
  uniformLifetime: { 72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4 },

  /* --- Approximate life expectancy (years) used ONLY for illustrations ---- */
  // Rounded from IRS Table 2010CM. Real deduction math uses IRS actuarial
  // tables; these approximations exist so the illustrators can show ballpark
  // numbers with a clear "estimate" label.
  lifeExpectancy: { 50: 32.0, 55: 27.6, 60: 23.4, 65: 19.3, 70: 15.5, 75: 12.0, 80: 8.9, 85: 6.4, 90: 4.5, 95: 3.2, 100: 2.3 },

  /* --- North Dakota Charitable Giving Tax Credit (N.D.C.C. § 57-38-01.21) -- */
  // Endowment credit: 40% of gifts to a qualified ND endowment fund; individuals
  // need $5,000+ in a year; max credit $10,000 per taxpayer ($20,000 MFJ);
  // businesses/trusts 40% up to $10,000; unused credit carries forward 3 years.
  // Planned-gift credit: 40% of the federal charitable-deduction portion of a
  // CGA, deferred CGA, CRUT/CRAT, CLT, pooled income fund, life estate, or
  // paid-up life insurance policy given to a qualified ND nonprofit; same caps;
  // individuals only. Source: tax.nd.gov and NDANO, verified 2026-09-16.
  ndCredit: {
    rate: 0.40, minGift: 5000, maxIndividual: 10000, maxJoint: 20000, maxBusiness: 10000, carryforwardYears: 3,
    statute: 'N.D.C.C. § 57-38-01.21', formEndowment: 'Schedule ND-1QEC', formPlanned: 'Schedule ND-1PG',
    // ND requires the nonprofit's letter confirming the fund qualifies (Schedule line 1), and
    // adds the federally deducted (or QCD-excluded) portion back to ND taxable income (Form ND-1, line 2).
    requiresQualificationLetter: true, ndAddBack: true,
    eligibleContributionCap: { single: 25000, mfj: 50000, hoh: 25000, mfs: 25000 },
    // Entities eligible for the endowment credit (40%, $10,000 cap): C corps, S corps, partnerships,
    // LLCs, estates, trusts, and financial institutions (NDANO; tax.nd.gov endowment credit page).
    // No statutory $5,000 minimum for entities — the minimum was added for individuals by SB 2160 (2011).
    entityTypes: [['ccorp', 'A C corporation'], ['passthrough', 'An S corporation, partnership, or LLC'], ['trust', 'A trust'], ['estate', 'An estate'], ['bank', 'A bank or other financial institution']],
    businessMinGift: 0,
    // The planned-gift credit (Schedule ND-1PG) is claimed by individuals; entities use the endowment credit.
    plannedGiftIndividualsOnly: true,
    // tax.nd.gov does not say whether a taxpayer who makes BOTH an endowment gift and a planned gift in one
    // year gets two caps or one. Tools must not imply stacking; they raise it as an advisor question.
    capsStackingUnresolved: true,
    plannedGiftTypes: ['charitable gift annuity', 'deferred charitable gift annuity', 'charitable remainder unitrust', 'charitable remainder annuity trust', 'charitable lead unitrust', 'charitable lead annuity trust', 'pooled income fund', 'charitable life estate', 'paid-up life insurance policy']
  },
  // Fillable state forms bundled in /forms (public documents from tax.nd.gov).
  // The form year follows the tax year of the gift; replace with the new
  // year's PDF and re-check field names during the annual review.
  ndForms: {
    qec: { formYear: 2025, file: 'forms/schedule-nd-1qec-2025.pdf', title: 'Schedule ND-1QEC', source: 'https://www.tax.nd.gov/sites/www/files/documents/forms/individual/2025-iit/28708-schedule-nd-1qec-2025.pdf',
      fields: { name: 'Taxpayers name', fundName: 'Name 1', fundAddress: 'Address 1', amount: 'Amount 1', l2: 'Line 2', l3: 'Line 3', l4: 'Line 4', l5: 'Line 5', l6: 'Line 6', l7: 'Line 7', l8: 'Line 8', l9: 'Line 9' } },
    pg: { formYear: 2025, file: 'forms/schedule-nd-1pg-2025.pdf', title: 'Schedule ND-1PG', source: 'https://www.tax.nd.gov/sites/www/files/documents/forms/individual/2025-iit/28705-schedule-nd-1pg-2025.pdf' }
  },
  // IRS Form 8283 (Rev. Dec 2025), Section A row A field names (XFA-style AcroForm)
  irsForms: {
    f8283: { rev: '2025-12', file: 'forms/irs-f8283-2025-12.pdf', source: 'https://www.irs.gov/pub/irs-pdf/f8283.pdf',
      fields: { name: 'Form8283[0].Page1[0].f1_1[0]', doneeA: 'Form8283[0].Page1[0].Table_Line1_ColsA-C[0].Row1A[0].f1_5[0]', descA: 'Form8283[0].Page1[0].Table_Line1_ColsA-C[0].Row1A[0].f1_7[0]',
        dateA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_17[0]', acquiredA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_18[0]', howA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_19[0]',
        costA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_20[0]', fmvA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_21[0]', methodA: 'Form8283[0].Page1[0].Table_Line1_ColsD-I[0].Row1A[0].f1_22[0]' } }
  },
  // ND individual income tax, 2026 (starts from federal taxable income). HOH and
  // MFS use the single / half-joint thresholds here as an approximation.
  ndBrackets: {
    single: [[49575, 0], [250400, .0195], [Infinity, .025]],
    mfj:    [[82800, 0], [304850, .0195], [Infinity, .025]],
    hoh:    [[49575, 0], [250400, .0195], [Infinity, .025]],
    mfs:    [[41400, 0], [152425, .0195], [Infinity, .025]]
  },
  // Federal rule: a charitable deduction is reduced by any state tax credit
  // received for the gift, unless the credit is 15% or less of the gift
  // (Treas. Reg. § 1.170A-1(h)(3)). Notice 2019-12 safe harbor lets itemizers
  // treat the disallowed amount as a state tax payment, within the SALT cap.
  stateCreditRule: { deMinimis: 0.15 },

  /* --- State-level death taxes (2026) ------------------------------------- */
  stateEstateTax: {
    CT: 13600000, DC: 4988400, HI: 5490000, IL: 4000000, ME: 7160000, MD: 5000000, MA: 2000000,
    MN: 3000000, NY: 7350000, OR: 1000000, RI: 1838000, VT: 5000000, WA: 3000000
  },
  stateInheritanceTax: ['KY', 'MD', 'NE', 'NJ', 'PA'],

  /* --- How each state treats a charitable gift on its income tax --------- */
  // Source: U.S. Charitable Gift Trust, "State and Local Tax Treatment of Charitable
  // Contributions" (Jan 2026) for tax/benefit/rate; state DOR pages for the non-itemizer
  // and credit rules (AZ, CO, MN, MA, UT, VT, WI). `rate` is the maximum state (or state+city)
  // benefit as a share of the gift. `benefit`: none = no income tax; nodeduct = income tax but
  // no charitable deduction; federal = follows the federal itemized deduction; nonitemizer =
  // a benefit that does not require itemizing; credit = credit-based system. retirementExempt marks
  // states that already exclude IRA distributions, where a QCD adds no state saving.
  stateCharitableAsOf: 'January 2026',
  stateCharitable: {
    AL: { name: 'Alabama', benefit: 'federal', rate: .0315 },
    AK: { name: 'Alaska', benefit: 'none', rate: 0 },
    AZ: { name: 'Arizona', benefit: 'nonitemizer', rate: .025, note: 'Standard-deduction filers add 34% of their charitable gifts (2025) to the Arizona standard deduction; itemizers deduct in full, whether or not they itemize federally. Arizona’s own charitable credits apply only to Arizona organizations.' },
    AR: { name: 'Arkansas', benefit: 'federal', rate: .037 },
    CA: { name: 'California', benefit: 'federal', rate: .133, note: 'You can itemize on the California return even if you take the federal standard deduction. Itemized deductions phase down by 6% of AGI above about $252,000 (single), up to 80%.' },
    CO: { name: 'Colorado', benefit: 'nonitemizer', rate: .044, note: 'Filers who take the federal standard deduction subtract their charitable gifts over $500 on the Colorado return. Itemized deductions are capped for taxpayers with AGI of $300,000 or more.' },
    CT: { name: 'Connecticut', benefit: 'nodeduct', rate: 0 },
    DE: { name: 'Delaware', benefit: 'federal', rate: .066 },
    DC: { name: 'District of Columbia', benefit: 'federal', rate: .1075, note: 'Itemized deductions are reduced by 5% of AGI above $200,000.' },
    FL: { name: 'Florida', benefit: 'none', rate: 0 },
    GA: { name: 'Georgia', benefit: 'federal', rate: .0499 },
    HI: { name: 'Hawaii', benefit: 'federal', rate: .11, note: 'Itemized deductions are reduced by 3% of AGI above about $167,000, up to 80%.' },
    ID: { name: 'Idaho', benefit: 'federal', rate: .053 },
    IL: { name: 'Illinois', benefit: 'nodeduct', rate: 0, retirementExempt: true, note: 'Illinois does not tax retirement-plan distributions, so an IRA gift has no extra state benefit here.' },
    IN: { name: 'Indiana', benefit: 'nodeduct', rate: 0 },
    IA: { name: 'Iowa', benefit: 'federal', rate: .038, note: 'Iowa’s Endow Iowa credit applies only to endowed funds at Iowa community foundations.' },
    KS: { name: 'Kansas', benefit: 'federal', rate: .0558 },
    KY: { name: 'Kentucky', benefit: 'federal', rate: .035, note: 'Kentucky’s Endow Kentucky credit applies only to Kentucky community-foundation endowments.' },
    LA: { name: 'Louisiana', benefit: 'nodeduct', rate: 0, note: 'Since 2022 Louisiana allows excess federal itemized deductions only for medical expenses, so charitable gifts no longer reduce Louisiana tax.' },
    ME: { name: 'Maine', benefit: 'federal', rate: .0715, note: 'Itemized deductions are capped (about $37,000) and phase out between roughly $102,000 and $333,000 of AGI.' },
    MD: { name: 'Maryland', benefit: 'federal', rate: .0575, note: 'County income taxes add up to about 3.2%. Maryland’s Endow Maryland credit applies only to Maryland community foundations.' },
    MA: { name: 'Massachusetts', benefit: 'nonitemizer', rate: .09, note: 'A charitable deduction is available to all filers (Massachusetts has no itemizing requirement), limited to 50% of Part B income since 2024.' },
    MI: { name: 'Michigan', benefit: 'nodeduct', rate: 0 },
    MN: { name: 'Minnesota', benefit: 'nonitemizer', rate: .0985, note: 'Non-itemizers subtract 50% of charitable gifts over $500. Minnesota also has its own itemized deductions, usable whether or not you itemize federally, reduced by 3% of AGI above about $239,000.' },
    MS: { name: 'Mississippi', benefit: 'federal', rate: .04 },
    MO: { name: 'Missouri', benefit: 'federal', rate: .047 },
    MT: { name: 'Montana', benefit: 'federal', rate: .059, note: 'Montana’s endowment credit (40% of a planned gift, 20% of a business’s outright gift, $15,000 cap) applies only to endowments held by a Montana-formed 501(c)(3) or a Montana-based affiliate.' },
    NE: { name: 'Nebraska', benefit: 'federal', rate: .052 },
    NV: { name: 'Nevada', benefit: 'none', rate: 0 },
    NH: { name: 'New Hampshire', benefit: 'none', rate: 0 },
    NJ: { name: 'New Jersey', benefit: 'nodeduct', rate: 0 },
    NM: { name: 'New Mexico', benefit: 'federal', rate: .059 },
    NY: { name: 'New York', benefit: 'federal', rate: .1021, note: 'You can itemize on the New York return even if you take the federal standard deduction. New York City adds up to 3.9%. Itemized deductions are cut 50% above $1 million of AGI and 75% above $10 million.' },
    NC: { name: 'North Carolina', benefit: 'federal', rate: .0399 },
    ND: { name: 'North Dakota', benefit: 'federal', rate: .025, note: 'Low rates make the deduction small, but the 40% credit for endowment and planned gifts (N.D.C.C. § 57-38-01.21) is among the strongest giving incentives in the country.' },
    OH: { name: 'Ohio', benefit: 'nodeduct', rate: 0 },
    OK: { name: 'Oklahoma', benefit: 'federal', rate: .045 },
    OR: { name: 'Oregon', benefit: 'federal', rate: .099, note: 'Multnomah, Clackamas, and Washington county taxes can raise the benefit to about 11–14%.' },
    PA: { name: 'Pennsylvania', benefit: 'nodeduct', rate: 0, retirementExempt: true, note: 'Pennsylvania does not tax retirement-plan distributions after retirement age, so an IRA gift has no extra state benefit here.' },
    RI: { name: 'Rhode Island', benefit: 'nodeduct', rate: 0 },
    SC: { name: 'South Carolina', benefit: 'federal', rate: .0521 },
    SD: { name: 'South Dakota', benefit: 'none', rate: 0 },
    TN: { name: 'Tennessee', benefit: 'none', rate: 0 },
    TX: { name: 'Texas', benefit: 'none', rate: 0 },
    UT: { name: 'Utah', benefit: 'credit', rate: .045, note: 'Utah gives a 6% credit on federal itemized deductions, including gifts, that phases out at higher incomes.' },
    VT: { name: 'Vermont', benefit: 'credit', rate: .05, note: 'A 5% credit on charitable gifts, on the first $20,000 given each year (maximum $1,000), whether or not you itemize.' },
    VA: { name: 'Virginia', benefit: 'federal', rate: .0575, note: 'Itemized deductions are reduced by 3% of AGI above about $333,000, up to 80%.' },
    WA: { name: 'Washington', benefit: 'none', rate: 0, note: 'No income tax, but Washington has an estate tax with a low exemption — see the estate tool.' },
    WV: { name: 'West Virginia', benefit: 'nodeduct', rate: 0 },
    WI: { name: 'Wisconsin', benefit: 'credit', rate: .05, note: 'A 5% itemized-deduction credit on charitable gifts (with other itemized deductions) above the Wisconsin standard deduction.' },
    WY: { name: 'Wyoming', benefit: 'none', rate: 0 }
  },

  sources: [
    'IRS Rev. Proc. 2025-32 (2026 inflation adjustments)',
    'Tax Foundation, 2026 Tax Brackets',
    'IRS §7520 rate table; Rev. Rul. 2026-24',
    'American Council on Gift Annuities, suggested maximum rates (reconfirmed 2025-11-07)',
    'IRS Publication 590-B, Uniform Lifetime Table',
    'Kiplinger / TurboTax summaries of OBBBA charitable-deduction changes',
    'U.S. Charitable Gift Trust, State and Local Tax Treatment of Charitable Contributions (Jan 2026)',
    'Arizona DOR Individual Income Tax Highlights (2025); Minnesota Schedule M1M; Colorado DR 0104AD; Montana DOR Qualified Endowment Credit'
  ]
};

/* ============================================================================
 * NEXT TAX YEAR — 2027 (planning view)
 * ----------------------------------------------------------------------------
 * Only the figures that change. Anything not listed here is carried over from
 * the 2026 data above (objects merge key by key; arrays and numbers replace).
 * `pending` names the blocks whose 2027 figures are not published yet; the
 * tools say so when a visitor is looking at 2027.
 * Sources: IRS Rev. Proc. 2026-35 (Nov. 5, 2026; IR-2026-133); IRS Notice
 * 2026-66 (QCD limits); I.R.C. § 164(b)(7) (SALT schedule); Rev. Rul. 2026-24
 * (§7520, December 2026). Reviewed 2026-12-01.
 * ========================================================================== */
window.TRPL_TAX_NEXT = {
  taxYear: 2027,
  lastReviewed: '2026-12-01',
  reviewDue: '2027-12-01',
  lawNote: 'Reflects federal law after the July 2025 One Big Beautiful Bill Act (OBBBA), as adjusted by IRS Rev. Proc. 2026-35 for tax year 2027.',
  // Shown when a visitor views 2027 while these are still 2026 figures.
  pending: ['ndBrackets', 'stateCharitable', 'stateEstateTax', 'ndForms'],
  pendingNote: 'North Dakota’s 2027 brackets and other states’ 2027 rules are not published yet, so state figures in the 2027 view use the latest (2026) rules.',

  /* Rev. Proc. 2026-35 */
  standardDeduction: { single: 16600, mfj: 33200, hoh: 24925, mfs: 16600 },
  additional65: { single: 2100, hoh: 2100, mfj: 1700, mfs: 1700 },
  // seniorBonus: $6,000 and its $75,000 / $150,000 phase-out are fixed by statute (not indexed); unchanged.
  brackets: {
    single: [[12800, .10], [52025, .12], [109125, .22], [208325, .24], [264550, .32], [661375, .35], [Infinity, .37]],
    mfj:    [[25600, .10], [104050, .12], [218250, .22], [416650, .24], [529100, .32], [793650, .35], [Infinity, .37]],
    hoh:    [[18250, .10], [69650, .12], [109100, .22], [208300, .24], [264550, .32], [661350, .35], [Infinity, .37]],
    mfs:    [[12800, .10], [52025, .12], [109125, .22], [208325, .24], [264550, .32], [396825, .35], [Infinity, .37]]
  },
  ltcg: { single: [51050, 563200], mfj: [102100, 633600], hoh: [68350, 598400], mfs: [51050, 316800] },
  // niit and charitable (non-itemizer $1,000/$2,000, 0.5% floor, 35% cap) are not indexed; unchanged.

  /* I.R.C. § 164(b)(7): cap and threshold rise 1% a year for 2027–2029 */
  salt: { cap: { single: 40804, mfj: 40804, hoh: 40804, mfs: 20402 }, phaseStart: { single: 510050, mfj: 510050, hoh: 510050, mfs: 255025 } },

  /* IRS Notice 2026-66 */
  qcd: { annualLimit: 114000, splitInterestLimit: 57000 },

  /* Rev. Proc. 2026-35 */
  estate: { exemption: 15480000, annualExclusion: 20000 },

  /* Latest published §7520 rate (Rev. Rul. 2026-24); donors can override it */
  sec7520: { rate: 0.060, month: 'December 2026' },

  sources: [
    'IRS Rev. Proc. 2026-35 (2027 inflation adjustments; IR-2026-133, Nov. 5, 2026)',
    'IRS Notice 2026-66 (2027 QCD limits)',
    'I.R.C. § 164(b)(7) (SALT cap schedule, 2025–2029)',
    'IRS §7520 rate table; Rev. Rul. 2026-24',
    'American Council on Gift Annuities, suggested maximum rates (effective 2024-01-01; unchanged as of 2026-12-01)',
    'IRS Publication 590-B, Uniform Lifetime Table',
    'U.S. Charitable Gift Trust, State and Local Tax Treatment of Charitable Contributions (Jan 2026) — 2027 edition pending'
  ]
};


/* ============================================================================
 * TRPL Giving Tools — ORGANIZATION CONFIG
 * ----------------------------------------------------------------------------
 * Institutional facts and URLs. Any embed can override a value with a
 * data-attribute (e.g. data-intent-form-url="...") — see docs/EMBED.md.
 * ========================================================================== */
window.TRPL_ORG = {
  name: 'Theodore Roosevelt Presidential Library Foundation',
  /* How the copy refers to you mid-sentence, article included: 'the Library',
   * 'the Museum', 'the Foundation', 'Habitat'. Used everywhere the tools say
   * {{org}}; {{Org}} capitalizes it and {{OrgBare}} drops the article. */
  shortName: 'the Library',
  eyebrow: 'Giving Tools',              // small label above every tool's title
  ein: '47-1324043',
  address: '1401 East Calgary Ave, Suite 210, Bismarck, ND 58503',
  city: 'Bismarck', state: 'ND', stateName: 'North Dakota',
  taxStatus: '501(c)(3) nonprofit',
  legacySociety: 'Heritage Society',
  /* One sentence used in thank-you letters; keep it short. */
  missionLine: 'Your support helps the Library carry Theodore Roosevelt’s example of citizenship, conservation, and leadership to new generations.',
  /* Name of a community foundation donors in your region may use for DAFs (or '' to omit). */
  communityFoundation: 'North Dakota Community Foundation',

  /* Feature switches. A fork outside North Dakota sets ndCredit: false, which
   * drops the ND credit tool, the Navigator's ND question, the endowment-credit
   * deadline entry, and the ND qualification letter in the staff tool. */
  features: { ndCredit: true, staffTools: true },
  contactEmail: 'giving@trlibrary.com',
  contactPhone: '',                       // optional; shown when set
  contactName: '',                        // optional gift-planning contact, e.g. "Jane Doe, Chief Development Officer"

  /* Does the Foundation currently issue charitable gift annuities?
   * Issuing CGAs requires a Certificate of Exemption from the ND Insurance
   * Department (N.D.C.C. § 26.1-34.1) plus registration in donors' states.
   * Leave false until that is in place; the life-income illustrator will
   * label CGAs as "not currently offered by the Foundation". */
  offersGiftAnnuities: false,

  /* Double the Donation public plugin key (the trlibrary.com/matching-gifts
   * page already runs this plugin). Set it here or pass data-dtd-key on the
   * matching tool's placeholder to embed the employer search. */
  doubleTheDonationKey: '',

  /* Brokerage (DTC) instructions for stock gifts. When filled in, the stock
   * tool's broker letter and Form 8283 draft include them; when blank, the
   * letter points the donor to the stock gift page for instructions. */
  brokerage: { firm: '', dtcNumber: '', accountName: '', accountNumber: '', contact: '' },

  /* North Dakota Charitable Giving Tax Credit. Gifts qualify only when they go
   * to a "qualified endowment fund" — permanent, irrevocable, spending only
   * income/appreciation — held by an ND-incorporated 501(c)(3). Fill in the
   * name of the Foundation's qualified endowment fund once development and
   * finance confirm it; leave blank and the tool tells donors to confirm with
   * the giving team before assuming the credit applies. */
  ndEndowment: {
    fundName: '',                 // e.g. 'Theodore Roosevelt Presidential Library Foundation Endowment Fund'
    confirmed: false,             // true once the fund's qualified status is verified with counsel / the Tax Commissioner
    giveUrl: ''                   // optional dedicated giving page for endowment gifts
  },

  /* Endowment sizing assumptions (the endowment calculator). These are
   * Foundation policy and planning assumptions, not tax figures: confirm the
   * draw rate against the board-approved spending policy with finance.
   * drawRate: share of a permanent endowment paid out each year.
   * spendDownReturn / costGrowth: defaults for a fund spent over a set number
   * of years — what the unspent balance earns, and how fast program costs rise.
   * Donors can change all three in the tool. */
  endowment: { drawRate: 0.04, spendDownReturn: 0.04, costGrowth: 0.03 },

  urls: {
    home: 'https://www.trlibrary.com/',
    support: 'https://www.trlibrary.com/support',
    donate: 'https://form-renderer-app.donorperfect.io/give/theodore-roosevelt-presidential-library-foundation/donate-page',
    donateMonthly: 'https://form-renderer-app.donorperfect.io/give/theodore-roosevelt-presidential-library-foundation/donate-page?frequency=monthly',
    membership: 'https://www.trlibrary.com/membership',
    daf: 'https://www.trlibrary.com/support/donor-advised-fund',
    ira: 'https://www.trlibrary.com/support/give-through-your-ira',
    stock: 'https://www.trlibrary.com/support/give-stocks-and-securities',
    heritage: 'https://www.trlibrary.com/heritage-society',
    benefactor: 'https://www.trlibrary.com/benefactor-societies',
    matching: 'https://www.trlibrary.com/matching-gifts',
    tools: 'https://givingtools.labs.trlibrary.com/',
    /* Where the individual tool pages live. Cross-links between tools use
     * toolBase + <tool name>, so when the tools are placed on trlibrary.com at
     * /support/tools/<name> every link stays on the main site. The GitHub
     * Pages site mirrors the same path structure. Override per embed with
     * data-tool-base. */
    toolBase: 'https://www.trlibrary.com/support/tools/',
    /* DonorPerfect online form for "I've included the Library in my plans".
     * Leave blank to fall back to a pre-filled email to contactEmail. */
    intentForm: ''
  },

  /* Gallery site chrome (index.html and support/tools/*). */
  site: {
    title: 'Giving Tools', tagline: 'Theodore Roosevelt Presidential Library',
    repoUrl: 'https://github.com/Theodore-Roosevelt-Presidential-Library/PlannedGiving',
    nav: [['Ways to give', 'https://www.trlibrary.com/support'], ['Heritage Society', 'https://www.trlibrary.com/heritage-society']],
    heading: 'Tools for tax-smart giving',
    lede: 'Free, open-source calculators and guides that help supporters of the Theodore Roosevelt Presidential Library — and their advisors — find the smartest way to give. Every tool drops onto any web page with one line of JavaScript.'
  },

  /* Webfonts the embeds load from /fonts on their own host. The Library's
   * licensed faces are listed here; a fork replaces this list with its own
   * files (or sets fonts: [] and adjusts the font stacks in src/styles.css). */
  fonts: [
    ['Dharma Gothic E', 700, 'normal', 'dharma_type-dharmagothice-bold'], ['Dharma Gothic E', 800, 'normal', 'dharma_type-dharmagothice-exbold'],
    ['Clearface', 400, 'normal', 'clearfacestd-regular'], ['Clearface', 400, 'italic', 'clearfacestd-italic'], ['Clearface', 500, 'normal', 'clearfacestd-bold'], ['Clearface', 500, 'italic', 'clearfacestd-bolditalic'], ['Clearface', 700, 'normal', 'clearfacestd-heavy'],
    ['Frutiger', 300, 'normal', 'frutigerltstd-light'], ['Frutiger', 400, 'normal', 'frutigerltstd-regular'], ['Frutiger', 400, 'italic', 'frutigerltstd-regularitalic'], ['Frutiger', 700, 'normal', 'frutigerltstd-bold']
  ],

  /* Metric-matched local fallbacks so text doesn't jump while webfonts load. */
  fontFallbackCss: '@font-face{font-family:"Clearface Fallback";src:local(Georgia);size-adjust:93.1%;ascent-override:101.28%;descent-override:28.95%;line-gap-override:0%}' +
    '@font-face{font-family:"Dharma Gothic E Fallback";src:local(Arial);size-adjust:60.46%;ascent-override:141.09%;descent-override:37.31%;line-gap-override:0%}' +
    '@font-face{font-family:"Frutiger Fallback";src:local(Arial);size-adjust:105.7%;ascent-override:88.47%;descent-override:25.5%;line-gap-override:0%}',

  /* Brand palette (2020 Brand Identity System). The CSS tokens live in
   * src/styles.css; these values are kept here for reference and for the PDFs. */
  brand: {
    nightSky: '#092A4D', darkForest: '#1B4532', brightForest: '#8FC895', sand: '#D1CCBD',
    deepOrange: '#E7805D', darkGray: '#25282A', sunsetYellow: '#F9D635', springGreen: '#87BB41',
    graySky: '#99ADC5', sunsetOrange: '#FC924E', sunsetPink: '#F36079'
  }
};

/* ============================================================================
 * TRPL Giving Tools — CORE RUNTIME
 * Shared by every embed. Guarded so that several tools on one page share one
 * copy. No dependencies, no build-time framework, ES2017.
 * ========================================================================== */
(function () {
  if (window.TRPLGivingTools && window.TRPLGivingTools.version === '1.10.0') return;

  var GT = window.TRPLGivingTools = window.TRPLGivingTools || {};
  GT.version = '1.10.0';
  GT.registry = GT.registry || {};
  GT.mounted = GT.mounted || [];

  /* ---------------------------------------------------------------------- */
  /* Styles — injected once. Everything is scoped under .trpl-gt so the host */
  /* page's CSS and ours stay out of each other's way.                       */
  /* ---------------------------------------------------------------------- */
  var CSS = "/* TRPL Giving Tools — scoped styles. Tokens mirror the trlibrary.com theme (Tailwind): Dharma Gothic E for display, Clearface for body, Frutiger for UI text; Deep Orange primary buttons with Dark Gray text; squared 2px corners; cream panels. Everything lives under .trpl-gt so nothing leaks either way. */ .trpl-gt { /* brand palette (trlibrary.com theme values) */ --trpl-dark-gray: #25282A; --trpl-night-sky: #092A4D; --trpl-dark-forest: #1B4633; --trpl-darker-forest: #163728; --trpl-bright-forest: #8FC895; --trpl-spring-green: #87BB41; --trpl-sand: #D1CCBD; --trpl-deep-orange: #E7805D; --trpl-deep-orange-dark: #D07556; --trpl-gray-sky: #99ADC5; --trpl-sunset-yellow: #F9D635; --trpl-disabled-gray: #BCBDBE; --trpl-cream: #F0ECE3; --trpl-cream-light: #FAF8F4; /* semantic */ --trpl-accent: var(--trpl-dark-forest); --trpl-ink: var(--trpl-dark-gray); --trpl-muted: #4F5052; --trpl-bg: #ffffff; --trpl-panel: var(--trpl-cream-light); --trpl-panel-strong: var(--trpl-cream); --trpl-line: #D9D4C8; --trpl-radius: 2px; --trpl-radius-lg: 4px; --trpl-font: \"Clearface\", \"Clearface Fallback\", Georgia, \"Times New Roman\", serif; --trpl-font-display: \"Dharma Gothic E\", \"Dharma Gothic E Fallback\", \"Oswald\", \"Arial Narrow\", Impact, sans-serif; --trpl-font-ui: \"Frutiger\", \"Frutiger Fallback\", \"Helvetica Neue\", Arial, sans-serif; font-family: var(--trpl-font); color: var(--trpl-ink); background: var(--trpl-bg); border: 1px solid var(--trpl-line); border-radius: var(--trpl-radius-lg); padding: 28px; max-width: 880px; margin: 0 auto; box-sizing: border-box; line-height: 1.55; font-size: 17px; -webkit-font-smoothing: antialiased; } .trpl-gt[data-theme=\"dark\"] { --trpl-bg: var(--trpl-night-sky); --trpl-panel: #12365f; --trpl-panel-strong: #0d2c50; --trpl-line: #2f5079; --trpl-ink: #F3F1EA; --trpl-muted: #C9D3DF; --trpl-accent: var(--trpl-bright-forest); } .trpl-gt *, .trpl-gt *::before, .trpl-gt *::after { box-sizing: border-box; } .trpl-gt p { margin: 0; } .trpl-gt a { color: var(--trpl-dark-forest); text-decoration: underline; text-underline-offset: 2px; } .trpl-gt[data-theme=\"dark\"] a { color: var(--trpl-bright-forest); } /* ---- header ---------------------------------------------------------- */ .trpl-gt .trpl-head { border-bottom: 3px solid var(--trpl-ink); padding-bottom: 14px; margin-bottom: 22px; } .trpl-gt .trpl-eyebrow { font-family: var(--trpl-font-ui); text-transform: uppercase; letter-spacing: .14em; font-size: 12px; font-weight: 700; color: var(--trpl-deep-orange); margin: 0 0 6px; } .trpl-gt .trpl-h2 { font-family: var(--trpl-font-display); font-size: 40px; line-height: .95; margin: 0 0 10px; color: var(--trpl-ink); font-weight: 700; text-transform: uppercase; letter-spacing: .005em; } .trpl-gt .trpl-h3 { font-family: var(--trpl-font-display); font-size: 24px; line-height: 1; margin: 0 0 10px; color: var(--trpl-ink); font-weight: 700; text-transform: uppercase; } .trpl-gt .trpl-intro { margin: 0; color: var(--trpl-muted); font-size: 17px; max-width: 64ch; } /* ---- year switch ----------------------------------------------------- */ .trpl-gt .trpl-yearbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; background: var(--trpl-panel); border-radius: var(--trpl-radius-lg); padding: 12px 16px; margin: -8px 0 22px; font-family: var(--trpl-font-ui); } .trpl-gt .trpl-yearbar-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: var(--trpl-muted); } .trpl-gt .trpl-yearbar-opts { display: inline-flex; border: 1px solid var(--trpl-disabled-gray); border-radius: var(--trpl-radius); overflow: hidden; } .trpl-gt .trpl-yearbar-btn { font-family: var(--trpl-font-ui); font-size: 15px; font-weight: 700; padding: 8px 18px; min-height: 40px; border: 0; background: var(--trpl-bg); color: var(--trpl-ink); cursor: pointer; margin: 0; } .trpl-gt .trpl-yearbar-btn + .trpl-yearbar-btn { border-left: 1px solid var(--trpl-disabled-gray); } .trpl-gt .trpl-yearbar-btn.trpl-on { background: var(--trpl-deep-orange); color: var(--trpl-dark-gray); } .trpl-gt .trpl-yearbar-btn:focus-visible { outline: 3px solid rgba(231,128,93,.45); outline-offset: 1px; } .trpl-gt .trpl-yearbar-note { flex: 1 1 260px; font-size: 14px; line-height: 1.45; color: var(--trpl-muted); } /* ---- layout ---------------------------------------------------------- */ .trpl-gt .trpl-body { display: grid; gap: 22px; } .trpl-gt .trpl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px 20px; align-items: start; } .trpl-gt .trpl-grid.trpl-two { grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); } .trpl-gt .trpl-section { display: grid; gap: 12px; align-content: start; } .trpl-gt .trpl-panel { background: var(--trpl-panel); border-radius: var(--trpl-radius-lg); padding: 18px; } /* ---- form controls --------------------------------------------------- */ .trpl-gt .trpl-field { display: grid; gap: 6px; align-content: start; } /* align-content:start stops rows drifting when grid cells stretch */ .trpl-gt .trpl-label { font-family: var(--trpl-font-ui); font-weight: 700; font-size: 14px; letter-spacing: .01em; color: var(--trpl-ink); } .trpl-gt .trpl-help { font-family: var(--trpl-font-ui); font-size: 13px; line-height: 1.45; color: var(--trpl-muted); } .trpl-gt .trpl-help a { color: inherit; } .trpl-gt .trpl-input { width: 100%; font-family: var(--trpl-font-ui); font-size: 16px; padding: 10px 12px; border: 1px solid var(--trpl-disabled-gray); border-radius: var(--trpl-radius); background: var(--trpl-bg); color: var(--trpl-ink); min-height: 44px; line-height: 1.3; margin: 0; } .trpl-gt .trpl-input:focus { outline: 3px solid rgba(231,128,93,.45); outline-offset: 1px; border-color: var(--trpl-deep-orange-dark); } .trpl-gt select.trpl-input { appearance: auto; -webkit-appearance: menulist; } .trpl-gt .trpl-money { display: flex; align-items: stretch; } .trpl-gt .trpl-money .trpl-input { flex: 1; min-width: 0; border-radius: 0 var(--trpl-radius) var(--trpl-radius) 0; } .trpl-gt .trpl-money .trpl-input:first-child { border-radius: var(--trpl-radius) 0 0 var(--trpl-radius); } .trpl-gt .trpl-prefix, .trpl-gt .trpl-suffix { display: flex; align-items: center; padding: 0 12px; border: 1px solid var(--trpl-disabled-gray); background: var(--trpl-panel-strong); color: var(--trpl-muted); font-family: var(--trpl-font-ui); font-weight: 700; font-size: 15px; } .trpl-gt .trpl-prefix { border-right: 0; border-radius: var(--trpl-radius) 0 0 var(--trpl-radius); } .trpl-gt .trpl-suffix { border-left: 0; border-radius: 0 var(--trpl-radius) var(--trpl-radius) 0; } .trpl-gt .trpl-radios { display: flex; flex-wrap: wrap; gap: 8px; } .trpl-gt .trpl-radios.trpl-stacked { flex-direction: column; } .trpl-gt .trpl-radio { display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px; border: 1px solid var(--trpl-disabled-gray); border-radius: var(--trpl-radius); cursor: pointer; background: var(--trpl-bg); font-family: var(--trpl-font-ui); font-size: 15px; line-height: 1.4; min-height: 44px; margin: 0; color: var(--trpl-ink); } .trpl-gt .trpl-radio:hover { border-color: var(--trpl-muted); } .trpl-gt .trpl-radio:has(input:checked) { border-color: var(--trpl-deep-orange-dark); background: #FBEFE9; box-shadow: inset 0 0 0 1px var(--trpl-deep-orange-dark); } .trpl-gt[data-theme=\"dark\"] .trpl-radio:has(input:checked) { background: #1f3f66; } .trpl-gt .trpl-radio input { margin: 3px 0 0; accent-color: var(--trpl-deep-orange-dark); flex: none; width: 16px; height: 16px; } .trpl-gt .trpl-radio.trpl-single { border: 0; padding: 4px 0; background: transparent; box-shadow: none; } .trpl-gt .trpl-range { width: 100%; accent-color: var(--trpl-deep-orange-dark); margin: 10px 0; } .trpl-gt .trpl-textout { width: 100%; min-height: 150px; font-family: var(--trpl-font); font-size: 16px; padding: 16px 18px; border: 1px solid var(--trpl-disabled-gray); border-left: 4px solid var(--trpl-deep-orange); border-radius: var(--trpl-radius); background: var(--trpl-panel); color: var(--trpl-ink); white-space: pre-wrap; line-height: 1.6; margin: 0; } /* ---- results --------------------------------------------------------- */ .trpl-gt .trpl-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; } .trpl-gt .trpl-stat { background: var(--trpl-panel); border-radius: var(--trpl-radius-lg); padding: 16px 18px 14px; border-top: 5px solid var(--trpl-dark-forest); min-width: 0; } .trpl-gt .trpl-stat.trpl-good { border-top-color: var(--trpl-spring-green); } .trpl-gt .trpl-stat.trpl-highlight { border-top-color: var(--trpl-deep-orange); } .trpl-gt .trpl-stat.trpl-muted { border-top-color: var(--trpl-sand); } .trpl-gt .trpl-stat-label { font-family: var(--trpl-font-ui); font-size: 12px; line-height: 1.35; color: var(--trpl-muted); text-transform: uppercase; letter-spacing: .08em; font-weight: 700; } .trpl-gt .trpl-stat-value { font-family: var(--trpl-font-display); font-size: 36px; font-weight: 700; color: var(--trpl-ink); margin: 6px 0 4px; line-height: .95; letter-spacing: .01em; overflow-wrap: anywhere; } .trpl-gt .trpl-stat-sub { font-family: var(--trpl-font-ui); font-size: 13px; line-height: 1.45; color: var(--trpl-muted); } .trpl-gt .trpl-bars { display: grid; gap: 10px; padding: 4px 0; } .trpl-gt .trpl-bar-row { display: grid; grid-template-columns: minmax(130px, 1.2fr) 3fr auto; gap: 12px; align-items: center; font-family: var(--trpl-font-ui); font-size: 14px; } .trpl-gt .trpl-bar-track { background: var(--trpl-panel-strong); height: 14px; overflow: hidden; border-radius: var(--trpl-radius); } .trpl-gt .trpl-bar-fill { height: 100%; background: var(--trpl-dark-forest); transition: width .3s ease; } .trpl-gt .trpl-bar-fill.trpl-good { background: var(--trpl-spring-green); } .trpl-gt .trpl-bar-fill.trpl-highlight { background: var(--trpl-deep-orange); } .trpl-gt .trpl-bar-fill.trpl-muted { background: var(--trpl-sand); } .trpl-gt .trpl-bar-value { font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; } .trpl-gt .trpl-callout { border-left: 4px solid var(--trpl-dark-forest); background: var(--trpl-panel); padding: 14px 18px; border-radius: 0 var(--trpl-radius-lg) var(--trpl-radius-lg) 0; font-size: 16px; } .trpl-gt .trpl-callout.trpl-warn { border-left-color: var(--trpl-deep-orange); background: #FBEFE9; } .trpl-gt[data-theme=\"dark\"] .trpl-callout.trpl-warn { background: #3a2a2a; } .trpl-gt .trpl-callout.trpl-good { border-left-color: var(--trpl-spring-green); } .trpl-gt .trpl-callout.trpl-info { border-left-color: var(--trpl-gray-sky); } .trpl-gt .trpl-callout p { margin: 0 0 8px; } .trpl-gt .trpl-callout p:last-child { margin: 0; } .trpl-gt .trpl-list { margin: 0; padding-left: 22px; display: grid; gap: 6px; font-size: 16px; } .trpl-gt .trpl-list.trpl-checks { list-style: none; padding-left: 0; } .trpl-gt .trpl-list.trpl-checks li { padding-left: 26px; position: relative; } .trpl-gt .trpl-list.trpl-checks li::before { content: \"✓\"; position: absolute; left: 0; color: var(--trpl-spring-green); font-weight: 800; } .trpl-gt table.trpl-table { width: 100%; border-collapse: collapse; font-family: var(--trpl-font-ui); font-size: 14px; } .trpl-gt table.trpl-table th, .trpl-gt table.trpl-table td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--trpl-line); vertical-align: top; } .trpl-gt table.trpl-table th { font-weight: 700; color: var(--trpl-muted); font-size: 12px; text-transform: uppercase; letter-spacing: .06em; } .trpl-gt table.trpl-table td.trpl-num, .trpl-gt table.trpl-table th.trpl-num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; } .trpl-gt .trpl-steps { counter-reset: step; list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; } .trpl-gt .trpl-steps li { position: relative; padding-left: 42px; font-size: 16px; min-height: 30px; } .trpl-gt .trpl-steps li::before { counter-increment: step; content: counter(step); position: absolute; left: 0; top: 0; width: 30px; height: 30px; border-radius: 50%; background: var(--trpl-ink); color: #fff; font-family: var(--trpl-font-display); font-weight: 700; font-size: 17px; display: flex; align-items: center; justify-content: center; } .trpl-gt[data-theme=\"dark\"] .trpl-steps li::before { background: var(--trpl-deep-orange); color: var(--trpl-dark-gray); } .trpl-gt .trpl-infocard { display: grid; gap: 4px; background: var(--trpl-panel-strong); border-radius: var(--trpl-radius-lg); padding: 16px 18px; font-family: var(--trpl-font-ui); font-size: 15px; } .trpl-gt .trpl-infocard b { font-family: var(--trpl-font-display); text-transform: uppercase; font-size: 19px; letter-spacing: .02em; margin-bottom: 4px; } /* ---- buttons --------------------------------------------------------- */ .trpl-gt .trpl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-family: var(--trpl-font-ui); font-weight: 700; font-size: 14px; letter-spacing: .01em; padding: 11px 20px; border-radius: var(--trpl-radius); border: 1px solid var(--trpl-deep-orange-dark); background: var(--trpl-bg); color: var(--trpl-ink); cursor: pointer; text-decoration: none; min-height: 44px; line-height: 1.2; transition: background .15s, border-color .15s; } .trpl-gt .trpl-btn:hover { background: var(--trpl-deep-orange-dark); color: var(--trpl-dark-gray); border-color: var(--trpl-deep-orange-dark); } .trpl-gt .trpl-btn.trpl-primary { background: var(--trpl-deep-orange); border-color: var(--trpl-deep-orange); color: var(--trpl-dark-gray); } .trpl-gt .trpl-btn.trpl-primary:hover { background: var(--trpl-deep-orange-dark); border-color: var(--trpl-deep-orange-dark); } .trpl-gt .trpl-btn.trpl-secondary { border-color: var(--trpl-disabled-gray); color: var(--trpl-ink); background: var(--trpl-bg); } .trpl-gt .trpl-btn.trpl-secondary:hover { background: var(--trpl-panel-strong); border-color: var(--trpl-muted); color: var(--trpl-ink); } .trpl-gt .trpl-btn.trpl-highlight { background: var(--trpl-dark-forest); border-color: var(--trpl-dark-forest); color: #fff; } .trpl-gt .trpl-btn:focus-visible { outline: 3px solid rgba(231,128,93,.55); outline-offset: 2px; } .trpl-gt[data-theme=\"dark\"] .trpl-btn.trpl-secondary { color: #fff; border-color: var(--trpl-gray-sky); } .trpl-gt .trpl-actions { display: flex; flex-wrap: wrap; gap: 10px; } .trpl-gt .trpl-cta { background: var(--trpl-dark-forest); color: #fff; border-radius: var(--trpl-radius-lg); padding: 22px; display: grid; gap: 14px; } .trpl-gt .trpl-cta p { margin: 0; font-size: 17px; } .trpl-gt .trpl-cta .trpl-btn { justify-self: start; background: var(--trpl-deep-orange); color: var(--trpl-dark-gray); border-color: var(--trpl-deep-orange); } .trpl-gt .trpl-cta .trpl-btn:hover { background: var(--trpl-sand); border-color: var(--trpl-sand); } /* ---- misc ------------------------------------------------------------ */ .trpl-gt .trpl-advisor, .trpl-gt .trpl-schedule { background: var(--trpl-panel-strong); border-radius: var(--trpl-radius-lg); padding: 14px 18px; } .trpl-gt .trpl-advisor summary, .trpl-gt .trpl-schedule summary { cursor: pointer; font-family: var(--trpl-font-display); text-transform: uppercase; font-size: 20px; letter-spacing: .02em; color: var(--trpl-ink); list-style-position: outside; } .trpl-gt .trpl-advisor .trpl-list { margin-top: 12px; } .trpl-gt .trpl-schedule .trpl-tablewrap { margin-top: 12px; background: var(--trpl-bg, #fff); } .trpl-gt .trpl-disclaimer { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--trpl-line); font-family: var(--trpl-font-ui); font-size: 13px; line-height: 1.5; color: var(--trpl-muted); } .trpl-gt .trpl-disclaimer p { margin: 0 0 8px; } .trpl-gt .trpl-fine { font-size: 12px; } .trpl-gt .trpl-contact { font-family: var(--trpl-font-ui); font-size: 14px; color: var(--trpl-muted); margin: 0; } .trpl-gt .trpl-progress { display: flex; gap: 6px; } .trpl-gt .trpl-progress span { flex: 1; height: 5px; background: var(--trpl-line); } .trpl-gt .trpl-progress span.trpl-on { background: var(--trpl-deep-orange); } .trpl-gt .trpl-question { font-family: var(--trpl-font-display); font-size: 30px; line-height: .98; font-weight: 700; text-transform: uppercase; color: var(--trpl-ink); margin: 4px 0 4px; } .trpl-gt .trpl-rec { border: 1px solid var(--trpl-line); border-radius: var(--trpl-radius-lg); padding: 18px 20px; display: grid; gap: 8px; background: var(--trpl-bg); } .trpl-gt .trpl-rec.trpl-top { border-color: var(--trpl-deep-orange); background: var(--trpl-panel); box-shadow: inset 0 0 0 1px var(--trpl-deep-orange); } .trpl-gt .trpl-rec h4 { margin: 0; font-family: var(--trpl-font-display); text-transform: uppercase; font-size: 24px; line-height: 1; color: var(--trpl-ink); font-weight: 700; } .trpl-gt .trpl-rec .trpl-tag { display: inline-block; font-family: var(--trpl-font-ui); font-size: 12px; text-transform: uppercase; letter-spacing: .1em; font-weight: 700; color: var(--trpl-deep-orange-dark); } .trpl-gt .trpl-rec p { margin: 0; font-size: 16px; } .trpl-gt .trpl-compact { padding: 18px; } .trpl-gt iframe { max-width: 100%; } @media (max-width: 600px) { .trpl-gt { padding: 18px 16px; border-radius: 0; border-left: 0; border-right: 0; } .trpl-gt .trpl-h2 { font-size: 32px; } .trpl-gt .trpl-question { font-size: 26px; } .trpl-gt .trpl-bar-row { grid-template-columns: 1fr auto; } .trpl-gt .trpl-bar-row .trpl-bar-track { grid-column: 1 / -1; } .trpl-gt .trpl-stat-value { font-size: 30px; } .trpl-gt .trpl-grid, .trpl-gt .trpl-grid.trpl-two { grid-template-columns: 1fr; } .trpl-gt .trpl-actions .trpl-btn { flex: 1 1 auto; } } @media print { .trpl-gt .trpl-btn, .trpl-gt .trpl-actions { display: none; } .trpl-gt { border: 0; } } .trpl-gt .trpl-sharebar { border-top: 1px dashed var(--trpl-line); padding-top: 16px; display: grid; gap: 10px; } .trpl-gt .trpl-sharebar .trpl-eyebrow { color: var(--trpl-muted); } /* ---- glossary tooltips ----------------------------------------------- */ .trpl-gt { position: relative; } .trpl-gt .trpl-term { all: unset; cursor: help; font: inherit; color: inherit; border-bottom: 1px dotted var(--trpl-deep-orange-dark); padding-bottom: 1px; } .trpl-gt .trpl-term::after { content: \"\"; display: inline-block; width: 12px; height: 12px; margin-left: 3px; vertical-align: -1px; border-radius: 50%; background: var(--trpl-deep-orange); color: #fff; font-family: var(--trpl-font-ui); font-size: 9px; font-weight: 700; line-height: 12px; text-align: center; content: \"i\"; } .trpl-gt .trpl-term:hover, .trpl-gt .trpl-term[aria-expanded=\"true\"] { border-bottom-style: solid; color: var(--trpl-deep-orange-dark); } .trpl-gt .trpl-term:focus-visible { outline: 2px solid var(--trpl-deep-orange-dark); outline-offset: 2px; border-radius: 2px; } .trpl-gt .trpl-tip { position: absolute; z-index: 50; background: var(--trpl-dark-gray); color: #F3F1EA; padding: 14px 16px; border-radius: var(--trpl-radius-lg); box-shadow: 0 10px 30px rgba(0,0,0,.22); font-family: var(--trpl-font-ui); font-size: 14px; line-height: 1.5; display: grid; gap: 8px; } .trpl-gt .trpl-tip::before { content: \"\"; position: absolute; top: -6px; left: 18px; border: 6px solid transparent; border-top: 0; border-bottom-color: var(--trpl-dark-gray); } .trpl-gt .trpl-tip-term { font-family: var(--trpl-font-display); text-transform: uppercase; font-size: 17px; letter-spacing: .02em; color: var(--trpl-bright-forest); } .trpl-gt .trpl-tip p { margin: 0; } .trpl-gt .trpl-tip-how { color: #D9D4C8; font-size: 13px; } .trpl-gt .trpl-tip-how b { color: #fff; } @media print { .trpl-gt .trpl-term::after { display: none; } .trpl-gt .trpl-tip { display: none; } } /* --- state chart (states tool) --- */ .trpl-gt .trpl-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 14px; } .trpl-gt .trpl-chip { font-family: var(--trpl-font-ui); font-size: 13px; font-weight: 700; padding: 8px 14px; min-height: 36px; border-radius: 999px; border: 1px solid var(--trpl-line); background: var(--trpl-panel); color: var(--trpl-ink); cursor: pointer; } .trpl-gt .trpl-chip:hover { border-color: var(--trpl-deep-orange); } .trpl-gt .trpl-chip.trpl-on { background: var(--trpl-dark-forest); border-color: var(--trpl-dark-forest); color: #fff; } .trpl-gt .trpl-chip:focus-visible { outline: 3px solid rgba(231,128,93,.55); outline-offset: 2px; } .trpl-gt .trpl-tag { display: inline-block; font-family: var(--trpl-font-ui); font-size: 12px; font-weight: 700; letter-spacing: .02em; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--trpl-line); background: var(--trpl-panel); color: var(--trpl-ink); white-space: nowrap; } .trpl-gt .trpl-tag.trpl-good { border-color: var(--trpl-spring-green); background: rgba(27,70,51,.08); } .trpl-gt .trpl-tag.trpl-highlight { border-color: var(--trpl-deep-orange); background: rgba(231,128,93,.14); } .trpl-gt .trpl-tag.trpl-warn { border-color: var(--trpl-deep-orange-dark); background: #FBEFE9; color: var(--trpl-dark-gray); } .trpl-gt .trpl-tag.trpl-muted { color: var(--trpl-muted); } .trpl-gt .trpl-tablewrap { overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 6px 0 10px; border: 1px solid var(--trpl-line); border-radius: var(--trpl-radius); } .trpl-gt .trpl-tablewrap table.trpl-table tbody tr:hover { background: var(--trpl-panel); } .trpl-gt .trpl-stat.trpl-warn { border-top-color: var(--trpl-deep-orange-dark); } .trpl-gt .trpl-btn.trpl-link { border: 0; background: none; color: var(--trpl-dark-forest); text-decoration: underline; padding: 6px 0; min-height: 32px; } .trpl-gt .trpl-btn.trpl-link:hover { background: none; color: var(--trpl-deep-orange-dark); } .trpl-gt[data-theme=\"dark\"] .trpl-btn.trpl-link { color: #fff; }";
  /* Where this bundle was loaded from, so fonts resolve on the tools site,
   * on trlibrary.com, and in local development alike. */
  var SCRIPT_BASE = (function () {
    var src = document.currentScript && document.currentScript.src;
    return src ? src.replace(/dist\/[^\/]*$/, '') : ((window.TRPL_ORG && window.TRPL_ORG.urls.tools) || '/');
  })();
  GT.base = GT.base || SCRIPT_BASE;
  var FONTS = (window.TRPL_ORG && window.TRPL_ORG.fonts) || [];
  function injectCSS(loadFonts) {
    if (loadFonts !== false && FONTS.length && !document.getElementById('trpl-gt-fonts')) {
      var f = document.createElement('style');
      f.id = 'trpl-gt-fonts';
      f.textContent = FONTS.map(function (x) { return '@font-face{font-family:"' + x[0] + '";font-weight:' + x[1] + ';font-style:' + x[2] + ';font-display:swap;src:url("' + GT.base + 'fonts/' + x[3] + '.woff2") format("woff2")}'; }).join('') + ((window.TRPL_ORG && window.TRPL_ORG.fontFallbackCss) || '');
      document.head.appendChild(f);
    }
    if (document.getElementById('trpl-gt-css')) return;
    var s = document.createElement('style');
    s.id = 'trpl-gt-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------------- */
  /* Tiny DOM helper: h('div.cls', {attr}, [children])                       */
  /* ---------------------------------------------------------------------- */
  /* Organization short-name tokens in copy: {{org}} = shortName ("the Library"), {{Org}} = capitalized, {{OrgBare}} = without the article ("Library") */
  function brandify(str) {
    if (typeof str !== 'string' || str.indexOf('{{') < 0) return str;
    var o = ORG(), sn = o.shortName || o.name, bare = sn.replace(/^(the|a|an)\s+/i, ''), cap = sn.charAt(0).toUpperCase() + sn.slice(1);
    return str.replace(/\{\{org\}\}/g, sn).replace(/\{\{Org\}\}/g, cap).replace(/\{\{OrgBare\}\}/g, bare);
  }
  function h(tag, attrs, children) {
    if (Array.isArray(attrs) || typeof attrs === 'string' || attrs instanceof Node) { children = attrs; attrs = null; }
    var parts = tag.split('.'), el = document.createElement(parts[0] || 'div');
    if (parts.length > 1) el.className = parts.slice(1).map(function (c) { return 'trpl-' + c; }).join(' ');
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (k === 'html') el.innerHTML = brandify(v);
      else if (k === 'text') el.textContent = brandify(v);
      else if (k === 'on') Object.keys(v).forEach(function (ev) { el.addEventListener(ev, v[ev]); });
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (v === false || v == null) { /* skip */ }
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    append(el, children);
    return el;
  }
  function append(el, children) {
    if (children == null) return el;
    if (!Array.isArray(children)) children = [children];
    children.forEach(function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return append(el, c);
      el.appendChild(c instanceof Node ? c : document.createTextNode(brandify(String(c))));
    });
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  /* ---------------------------------------------------------------------- */
  /* Numbers                                                                 */
  /* ---------------------------------------------------------------------- */
  function num(v, fallback) { var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? (fallback || 0) : n; }
  function money(n, opts) {
    opts = opts || {};
    var neg = n < 0; n = Math.abs(n);
    var s = (opts.cents ? n.toFixed(2) : Math.round(n).toString()).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '−$' : '$') + s;
  }
  function pct(r, d) { return (r * 100).toFixed(d == null ? 1 : d).replace(/\.0+$/, '') + '%'; }
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function interp(table, x) {
    var keys = Object.keys(table).map(Number).sort(function (a, b) { return a - b; });
    if (x <= keys[0]) return table[keys[0]];
    if (x >= keys[keys.length - 1]) return table[keys[keys.length - 1]];
    for (var i = 0; i < keys.length - 1; i++) {
      if (x >= keys[i] && x <= keys[i + 1]) {
        var t = (x - keys[i]) / (keys[i + 1] - keys[i]);
        return table[keys[i]] + t * (table[keys[i + 1]] - table[keys[i]]);
      }
    }
    return table[keys[0]];
  }

  /* ---------------------------------------------------------------------- */
  /* Tax years. window.TRPL_TAX is the current year; window.TRPL_TAX_NEXT    */
  /* (optional) holds next year's changes and is laid over it. Years before  */
  /* the visitor's calendar year are hidden, so on January 1 the old year    */
  /* drops away and the tools open on the new one with no deploy.            */
  /* ---------------------------------------------------------------------- */
  function isPlain(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function overlay(base, over) {
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(over).forEach(function (k) { out[k] = isPlain(over[k]) && isPlain(base[k]) ? overlay(base[k], over[k]) : over[k]; });
    return out;
  }
  /* The visitor's date. window.TRPL_GT_TODAY ('YYYY-MM-DD') lets tests and
   * previews pretend it is another day. */
  function today() {
    var o = window.TRPL_GT_TODAY;
    return o ? new Date(o + 'T12:00:00') : new Date();
  }
  var yearCache = null, chosenYear = null;
  function allYears() {
    var base = window.TRPL_TAX, next = window.TRPL_TAX_NEXT;
    if (yearCache && yearCache.base === base && yearCache.next === next) return yearCache.list;
    var list = [base];
    if (next && next.taxYear > base.taxYear) list.push(overlay(base, next));
    yearCache = { base: base, next: next, list: list };
    return list;
  }
  /* Years a visitor may choose: this calendar year and later. If the data has
   * fallen behind the calendar, fall back to the newest year on file. */
  function yearChoices() {
    var now = today().getFullYear(), list = allYears();
    var open = list.filter(function (y) { return y.taxYear >= now; });
    return open.length ? open : [list[list.length - 1]];
  }
  function defaultYear() { return yearChoices()[0].taxYear; }
  function activeYear() {
    var c = yearChoices();
    if (chosenYear == null) {
      try { var q = parseInt(new URLSearchParams(location.search).get('year'), 10); if (q) chosenYear = q; } catch (e) { }
    }
    for (var i = 0; i < c.length; i++) if (c[i].taxYear === chosenYear) return c[i];
    return c[0];
  }
  var T = function () { return activeYear(); };
  var ORG = function () { return window.TRPL_ORG; };

  function marginalRate(taxable, status) {
    var b = T().brackets[status] || T().brackets.single;
    for (var i = 0; i < b.length; i++) if (taxable <= b[i][0]) return b[i][1];
    return b[b.length - 1][1];
  }
  function ltcgRate(taxable, status) {
    var t = T().ltcg[status] || T().ltcg.single;
    return taxable <= t[0] ? 0 : taxable <= t[1] ? 0.15 : 0.20;
  }
  /* Value of $1 of itemized deduction at a marginal rate, honoring the
   * OBBBA 35% cap for 37%-bracket filers. */
  function deductionRate(marginal) { return Math.min(marginal, T().charitable.topBracketCap); }
  function stdDeduction(status, count65) {
    return (T().standardDeduction[status] || 0) + (count65 || 0) * (T().additional65[status] || 0);
  }
  function seniorBonus(status, count65, magi) {
    var s = T().seniorBonus, yr = T().taxYear;
    if (!count65 || yr < s.firstYear || yr > s.lastYear) return 0;
    var full = s.amount * count65, over = Math.max(0, (magi || 0) - s.phaseStart[status]);
    return Math.max(0, full - s.phaseRate * over);
  }
  function saltAllowed(paid, status, magi) {
    var s = T().salt, cap = s.cap[status], over = Math.max(0, (magi || 0) - s.phaseStart[status]);
    cap = Math.max(s.floor[status], cap - s.phaseRate * over);
    return Math.min(paid || 0, cap);
  }
  /* Deductible charitable amount for an itemizer after the 0.5%-of-AGI floor */
  function charitableAfterFloor(gifts, agi) { return Math.max(0, gifts - T().charitable.itemizerFloorPct * (agi || 0)); }
  function nonItemizerDeduction(cashGifts, status) { return Math.min(cashGifts || 0, T().charitable.nonItemizer[status] || 0); }
  function lifeExpectancy(age) { return interp(T().lifeExpectancy, age); }
  function pvAnnuity(payment, rate, years) { if (rate === 0) return payment * years; return payment * (1 - Math.pow(1 + rate, -years)) / rate; }
  /* Endowment sizing. Perpetual: the fund pays drawRate × balance each year.
   * Spend-down: payouts at the start of each of `years` years, the first one
   * right away, each payout rising by `growth`, the unspent balance earning
   * `ret`; the fund reaches zero with the last payout. The factor is the gift
   * needed per $1 of first-year support. */
  function spendDownFactor(years, ret, growth) {
    var q = (1 + (growth || 0)) / (1 + (ret || 0)), f = 0;
    for (var k = 0; k < years; k++) f += Math.pow(q, k);
    return f;
  }
  function spendDownSchedule(gift, years, ret, growth) {
    var first = gift / spendDownFactor(years, ret, growth), bal = gift, rows = [];
    for (var k = 0; k < years; k++) {
      var start = bal, pay = first * Math.pow(1 + (growth || 0), k), earn = (start - pay) * (ret || 0);
      bal = start - pay + earn;
      rows.push({ year: k + 1, start: start, payout: pay, earnings: earn, end: Math.abs(bal) < 0.005 ? 0 : bal });
    }
    return rows;
  }

  /* ---------------------------------------------------------------------- */
  /* Form controls. Each returns {el, get(), set()} and calls onChange.      */
  /* ---------------------------------------------------------------------- */
  var uid = 0;
  function field(label, control, help) {
    var id = 'trpl-f' + (++uid);
    control.input.id = id;
    return h('div.field', [h('label.label', { 'for': id }, label), control.el, help ? h('div.help', { html: help }) : null]);
  }
  function moneyInput(opts) {
    opts = opts || {};
    var inp = h('input.input', { type: 'text', inputmode: 'decimal', value: opts.value != null ? money(opts.value).slice(1) : '', placeholder: opts.placeholder || '0', 'aria-label': opts.aria || '' });
    var wrap = h('div.money', [h('span.prefix', '$'), inp]);
    function get() { return num(inp.value); }
    inp.addEventListener('input', function () { opts.onChange && opts.onChange(get()); });
    inp.addEventListener('blur', function () { if (inp.value !== '') inp.value = money(get()).slice(1); });
    return { el: wrap, input: inp, type: 'number', get: get, set: function (v) { inp.value = money(v).slice(1); } };
  }
  function numberInput(opts) {
    opts = opts || {};
    var inp = h('input.input', { type: 'number', min: opts.min, max: opts.max, step: opts.step || 1, value: opts.value, placeholder: opts.placeholder || '' });
    var wrap = opts.suffix ? h('div.money', [inp, h('span.suffix', opts.suffix)]) : inp;
    function get() { var v = num(inp.value, opts.value || 0); return opts.min != null ? clamp(v, opts.min, opts.max == null ? Infinity : opts.max) : v; }
    inp.addEventListener('input', function () { opts.onChange && opts.onChange(get()); });
    return { el: wrap, input: inp, type: inp.type === 'text' ? 'text' : 'number', get: get, set: function (v) { inp.value = v; } };
  }
  function percentInput(opts) {
    opts = opts || {};
    var inp = h('input.input', { type: 'number', min: opts.min == null ? 0 : opts.min, max: opts.max == null ? 100 : opts.max, step: opts.step || 0.1, value: opts.value != null ? +(opts.value * 100).toFixed(2) : '' });
    var wrap = h('div.money', [inp, h('span.suffix', '%')]);
    function get() { return num(inp.value) / 100; }
    inp.addEventListener('input', function () { opts.onChange && opts.onChange(get()); });
    return { el: wrap, input: inp, type: 'number', get: get, set: function (v) { inp.value = +(v * 100).toFixed(2); } };
  }
  function select(opts) {
    var sel = h('select.input', opts.options.map(function (o) { return h('option', { value: o[0], selected: o[0] === opts.value }, o[1]); }));
    sel.addEventListener('change', function () { opts.onChange && opts.onChange(sel.value); });
    return { el: sel, input: sel, type: 'string', get: function () { return sel.value; }, set: function (v) { sel.value = v; } };
  }
  function radios(opts) {
    var name = 'trpl-r' + (++uid), value = opts.value;
    var wrap = h('div.radios' + (opts.stacked ? '.stacked' : ''), { role: 'radiogroup', 'aria-label': opts.aria || '' });
    var inputs = opts.options.map(function (o) {
      var r = h('input', { type: 'radio', name: name, value: o[0], checked: o[0] === value });
      r.addEventListener('change', function () { value = o[0]; opts.onChange && opts.onChange(value); });
      wrap.appendChild(h('label.radio', [r, h('span', { html: o[1] })]));
      return r;
    });
    return { el: wrap, input: inputs[0] || wrap, type: 'string', get: function () { return value; }, set: function (v) { value = v; inputs.forEach(function (r) { r.checked = r.value === v; }); } };
  }
  function checks(opts) {
    var value = opts.value || [];
    var wrap = h('div.radios.stacked');
    opts.options.forEach(function (o) {
      var c = h('input', { type: 'checkbox', value: o[0], checked: value.indexOf(o[0]) >= 0 });
      c.addEventListener('change', function () {
        value = value.filter(function (v) { return v !== o[0]; });
        if (c.checked) value.push(o[0]);
        opts.onChange && opts.onChange(value);
      });
      wrap.appendChild(h('label.radio', [c, h('span', { html: o[1] })]));
    });
    return { el: wrap, input: wrap, get: function () { return value; } };
  }
  function checkbox(labelText, opts) {
    opts = opts || {};
    var c = h('input', { type: 'checkbox', checked: !!opts.value });
    c.addEventListener('change', function () { opts.onChange && opts.onChange(c.checked); });
    var el = h('label.radio.single', [c, h('span', { html: labelText })]);
    return { el: el, input: c, type: 'bool', get: function () { return c.checked; }, set: function (v) { c.checked = !!v; } };
  }
  var FILING = [['single', 'Single'], ['mfj', 'Married filing jointly'], ['hoh', 'Head of household'], ['mfs', 'Married filing separately']];
  var BRACKETS = function () { return T().marginalRates.map(function (r) { return [String(r), pct(r, 0) + ' bracket']; }); };

  /* ---------------------------------------------------------------------- */
  /* Result / layout components                                              */
  /* ---------------------------------------------------------------------- */
  function stat(label, value, sub, tone) {
    return h('div.stat' + (tone ? '.' + tone : ''), [h('div.stat-label', label), h('div.stat-value', value), sub ? h('div.stat-sub', { html: sub }) : null]);
  }
  function bars(rows, opts) {
    // rows: [{label, value, tone}] — horizontal comparison bars
    opts = opts || {};
    var max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.value); }).concat([1]));
    return h('div.bars', rows.map(function (r) {
      var w = Math.max(2, Math.abs(r.value) / max * 100);
      return h('div.bar-row', [
        h('div.bar-label', r.label),
        h('div.bar-track', [h('div.bar-fill' + (r.tone ? '.' + r.tone : ''), { style: { width: w + '%' } })]),
        h('div.bar-value', opts.format ? opts.format(r.value) : money(r.value))
      ]);
    }));
  }
  function callout(kind, html) { return h('div.callout.' + kind, { html: html }); }
  function section(title, children) { return h('div.section', [title ? h('h3.h3', title) : null, children]); }
  function li(html) { return h('li', { html: html }); }
  function list(items, cls) { return h('ul.list' + (cls ? '.' + cls : ''), items.filter(Boolean).map(function (i) { return h('li', { html: i }); })); }
  function button(label, onClick, kind) { return h('button.btn' + (kind ? '.' + kind : ''), { type: 'button', on: { click: onClick } }, label); }
  function linkBtn(label, href, kind) { return h('a.btn' + (kind ? '.' + kind : ''), { href: href, target: '_blank', rel: 'noopener' }, label); }
  function copyButton(getText, label) {
    var b = button(label || 'Copy text', function () {
      var t = brandify(getText());
      var done = function () { b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = label || 'Copy text'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(t); done(); });
      else { fallback(t); done(); }
    }, 'secondary');
    function fallback(t) { var ta = h('textarea', { style: { position: 'fixed', opacity: 0 } }); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } document.body.removeChild(ta); }
    return b;
  }
  function advisorQuestions(items) {
    return h('details.advisor', [h('summary', 'Questions to bring to your advisor'), list(items)]);
  }
  function disclaimer(extra) {
    var o = ORG(), t = T();
    if (typeof extra === 'function') extra = extra();
    return h('div.disclaimer', [
      h('p', { html: '<strong>' + o.name + ' is not a tax, legal, or financial advisor.</strong> This tool offers general education and rough estimates to help you ask better questions. It is not advice. Results depend on details this tool cannot know. Please consult your own attorney, accountant, or financial advisor before making a gift.' }),
      extra ? h('p', { html: extra }) : null,
      h('p.fine', { html: 'Federal figures reflect tax year <strong>' + t.taxYear + '</strong> (last reviewed ' + t.lastReviewed + '). ' + t.lawNote + ' State and local taxes vary and are only partly reflected.' + (isPending(t) ? ' ' + t.pendingNote : '') + ' ' + o.name + ' · ' + o.taxStatus + ' · EIN ' + o.ein + ' · <a href="' + o.urls.tools + '" target="_blank" rel="noopener">About these tools</a>' })
    ]);
  }
  function toolUrl(name) { var b = ORG().urls.toolBase || ORG().urls.tools; return b.replace(/\/?$/, '/') + name; }
  function contactLine() {
    var o = ORG();
    var who = o.contactName ? o.contactName + ' · ' : '';
    return h('p.contact', { html: 'Questions? ' + who + '<a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a>' + (o.contactPhone ? ' · ' + o.contactPhone : '') });
  }
  function intentCTA(text) {
    var o = ORG();
    var href = o.urls.intentForm || ('mailto:' + o.contactEmail + '?subject=' + encodeURIComponent(brandify('I have included {{org}} in my plans')) + '&body=' + encodeURIComponent('Hello,\n\nI would like to let you know that I have included the ' + o.name + ' in my estate plans.\n\nName:\nPhone:\nBest way to reach me:\n\nThank you.'));
    return h('div.cta', [h('p', text || 'If you have already included {{org}} in your plans, please let us know so we can thank you and welcome you to the ' + o.legacySociety + '.'), linkBtn('Tell us about your gift', href, 'primary')]);
  }

  /* ---------------------------------------------------------------------- */
  /* Year switch                                                             */
  /* ---------------------------------------------------------------------- */
  function isPending(t) { return !!(t.pending && t.pending.length && t.taxYear > window.TRPL_TAX.taxYear && t.pendingNote); }
  /* "Gifts made by December 31 count for <year>" — the calendar year. */
  function yearNote(t) {
    var now = today().getFullYear(), next = t.taxYear > now;
    if (next) return 'You’re planning for <b>' + t.taxYear + '</b>. Gifts made on or before December 31 still count for ' + now + '.' + (isPending(t) ? ' ' + t.pendingNote : '');
    return 'Gifts made by December 31 count for <b>' + t.taxYear + '</b>. Choose ' + (t.taxYear + 1) + ' to plan next year’s giving with next year’s figures.';
  }
  function yearBar() {
    var c = yearChoices(); if (c.length < 2) return null;
    var cur = T().taxYear;
    var bar = h('div.yearbar', { role: 'group', 'aria-label': 'Tax year' }, [
      h('span.yearbar-label', 'Planning for'),
      h('div.yearbar-opts', c.map(function (y) {
        return h('button.yearbar-btn' + (y.taxYear === cur ? '.on' : ''), { type: 'button', 'aria-pressed': y.taxYear === cur ? 'true' : 'false', on: { click: function () { setYear(y.taxYear); } } }, String(y.taxYear));
      })),
      h('p.yearbar-note', { html: yearNote(T()) })
    ]);
    return bar;
  }
  /* Switch every tool on the page to another tax year, keeping what the
   * visitor has typed. */
  function setYear(y) {
    if (y === T().taxYear) return;
    chosenYear = y;
    var list = GT.mounted.slice(); GT.mounted.length = 0;
    list.forEach(function (m) {
      var def = GT.registry[m.name];
      try { if (def && def.getState) GT.carry[m.name] = JSON.parse(JSON.stringify(def.getState())); } catch (e) { }
      m.el.removeAttribute('data-trpl-mounted');
      mount(m.name, m.el);
    });
    var first = list[0] && list[0].el.querySelector('.trpl-yearbar-btn.trpl-on');
    if (first && first.focus) try { first.focus({ preventScroll: true }); } catch (e) { }
  }
  GT.carry = GT.carry || {};

  /* ---------------------------------------------------------------------- */
  /* Mounting                                                                */
  /* ---------------------------------------------------------------------- */
  function readOptions(el) {
    var o = {};
    Array.prototype.forEach.call(el.attributes, function (a) {
      if (a.name.indexOf('data-') === 0) o[a.name.slice(5).replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = a.value;
    });
    return o;
  }
  function applyOverrides(opts) {
    var o = ORG();
    if (opts.intentFormUrl) o.urls.intentForm = opts.intentFormUrl;
    if (opts.toolBase) o.urls.toolBase = opts.toolBase;
    if (opts.contactEmail) o.contactEmail = opts.contactEmail;
    if (opts.contactName) o.contactName = opts.contactName;
    if (opts.contactPhone) o.contactPhone = opts.contactPhone;
    if (opts.offersGiftAnnuities) o.offersGiftAnnuities = opts.offersGiftAnnuities === 'true';
    if (opts.ndFundName) o.ndEndowment.fundName = opts.ndFundName;
    if (opts.ndConfirmed) o.ndEndowment.confirmed = opts.ndConfirmed === 'true';
    if (opts.ndGiveUrl) o.ndEndowment.giveUrl = opts.ndGiveUrl;
  }
  function mount(name, el) {
    var def = GT.registry[name];
    if (!def || el.getAttribute('data-trpl-mounted')) return;
    el.setAttribute('data-trpl-mounted', '1');
    var opts = readOptions(el);
    injectCSS(opts.loadFonts !== 'false');
    applyOverrides(opts);
    var root = h('div.gt', { 'data-tool': name, 'data-theme': opts.theme || 'light' });
    if (opts.accent) root.style.setProperty('--trpl-accent', opts.accent);
    if (opts.compact === 'true') root.classList.add('trpl-compact');
    clear(el).appendChild(root);
    var head = h('div.head', [h('div.eyebrow', ORG().eyebrow || 'Giving Tools'), h('h2.h2', def.title), def.intro ? h('p.intro', { html: def.intro }) : null]);
    if (opts.hideHeader === 'true') head.style.display = 'none';
    root.appendChild(head);
    if (def.yearSwitch !== false && opts.yearSwitch !== 'false') { var yb = yearBar(); if (yb) root.appendChild(yb); }
    var body = h('div.body');
    root.appendChild(body);
    try {
      def.render(body, GT, opts);
      if (def.share !== false && GT.shareBar) body.appendChild(GT.shareBar(name, root, def.title, def.getState));
      if (GT.glossify && opts.glossary !== 'off') { GT.glossify(root); GT.glossaryWatch(root); }
    }
    catch (e) { body.appendChild(callout('warn', 'This tool could not load. Please refresh the page or contact ' + ORG().contactEmail + '.')); if (window.console) console.error('[TRPL Giving Tools]', name, e); }
    if (def.disclaimer !== false) root.appendChild(disclaimer(def.disclaimerExtra));
    GT.mounted.push({ name: name, el: el });
  }
  function mountAll(name) {
    var sel = name ? '[data-trpl-tool="' + name + '"]' : '[data-trpl-tool]';
    var els = document.querySelectorAll(sel);
    if (!els.length && name && document.currentScript) {
      var ph = h('div', { 'data-trpl-tool': name });
      document.currentScript.parentNode.insertBefore(ph, document.currentScript.nextSibling);
      els = [ph];
    }
    Array.prototype.forEach.call(els, function (el) { mount(el.getAttribute('data-trpl-tool'), el); });
  }
  GT.register = function (name, def) {
    GT.registry[name] = def;
    var run = function () { mountAll(name); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  };
  GT.mount = mount; GT.mountAll = mountAll;

  /* Public helper surface used by the tools */
  Object.assign(GT, {
    h: h, brandify: brandify, append: append, clear: clear, num: num, money: money, pct: pct, clamp: clamp, interp: interp,
    T: T, ORG: ORG, today: today, yearChoices: yearChoices, defaultYear: defaultYear, setYear: setYear, marginalRate: marginalRate, ltcgRate: ltcgRate, deductionRate: deductionRate, stdDeduction: stdDeduction,
    seniorBonus: seniorBonus, saltAllowed: saltAllowed, charitableAfterFloor: charitableAfterFloor, nonItemizerDeduction: nonItemizerDeduction,
    lifeExpectancy: lifeExpectancy, pvAnnuity: pvAnnuity, spendDownFactor: spendDownFactor, spendDownSchedule: spendDownSchedule,
    field: field, moneyInput: moneyInput, numberInput: numberInput, percentInput: percentInput, select: select, radios: radios, checks: checks, checkbox: checkbox,
    FILING: FILING, BRACKETS: BRACKETS,
    stat: stat, bars: bars, callout: callout, section: section, list: list, li: li, button: button, linkBtn: linkBtn, copyButton: copyButton,
    advisorQuestions: advisorQuestions, disclaimer: disclaimer, toolUrl: toolUrl, contactLine: contactLine, intentCTA: intentCTA
  });
})();

/* ============================================================================
 * TRPL Giving Tools — SHARE, PDF & PAPERWORK HELPERS
 * Shareable scenarios (state <-> URL), the on-demand pdf-lib loader, a small
 * flowing-document builder, AcroForm filling, the advisor one-pager, and the
 * Heritage Society statement of intent. Loaded after core.js; guarded.
 * ========================================================================== */
(function (GT) {
  if (GT.shareBar) return;
  var h = GT.h, ORG = GT.ORG, T = GT.T, button = GT.button, copyButton = GT.copyButton, field = GT.field, section = GT.section, numberInput = GT.numberInput, checkbox = GT.checkbox;

  /* ---- Shareable scenarios: ?tool.key=value ------------------------------ */
  function state(name, defaults) {
    var out = {}; Object.keys(defaults).forEach(function (k) { out[k] = Array.isArray(defaults[k]) ? defaults[k].slice() : defaults[k]; });
    try {
      var q = new URLSearchParams(location.search), pre = name + '.';
      q.forEach(function (v, k) {
        if (k.indexOf(pre) !== 0) return; var key = k.slice(pre.length); if (!(key in defaults)) return;
        var d = defaults[key];
        if (Array.isArray(d)) out[key] = v ? v.split(',') : [];
        else if (typeof d === 'boolean') out[key] = v === '1' || v === 'true';
        else if (typeof d === 'number') { var n = parseFloat(v); if (!isNaN(n)) out[key] = n; }
        else out[key] = v;
      });
    } catch (e) { }
    /* After a year switch, keep what the visitor had entered. */
    var c = GT.carry && GT.carry[name];
    if (c) { Object.keys(c).forEach(function (k) { if (k in defaults) out[k] = c[k]; }); delete GT.carry[name]; }
    return out;
  }
  function applyState(ctl, s) {
    Object.keys(ctl).forEach(function (k) {
      var c = ctl[k]; if (!c || !c.set || s[k] == null) return;
      try { c.set(c.type === 'bool' ? !!s[k] : c.type === 'number' ? Number(s[k]) : String(s[k])); } catch (e) { }
    });
  }
  function shareUrl(name, s) {
    var q = new URLSearchParams();
    Object.keys(s).forEach(function (k) { var v = s[k]; if (v == null || v === '' || typeof v === 'function') return; q.set(name + '.' + k, Array.isArray(v) ? v.join(',') : typeof v === 'boolean' ? (v ? '1' : '0') : String(v)); });
    if (GT.T().taxYear !== GT.defaultYear()) q.set('year', String(GT.T().taxYear));
    return location.origin + location.pathname + '?' + q.toString();
  }
  function shareButton(name, getState) { return copyButton(function () { return shareUrl(name, getState()); }, 'Copy link to this scenario'); }

  /* ---- PDF plumbing ------------------------------------------------------ */
  function loadPdfLib() {
    return new Promise(function (res, rej) {
      if (window.PDFLib) return res(window.PDFLib);
      var sc = document.createElement('script'); sc.src = GT.base + 'vendor/pdf-lib.min.js'; sc.async = true;
      sc.onload = function () { res(window.PDFLib); }; sc.onerror = function () { rej(new Error('PDF library failed to load')); };
      document.head.appendChild(sc);
    });
  }
  function downloadBytes(bytes, filename) {
    var blob = new Blob([bytes], { type: 'application/pdf' }), url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: filename }); document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }
  function stripHtml(x) { var d = document.createElement('div'); d.innerHTML = x; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  /* The built-in PDF fonts speak WinAnsi only; map the symbols we use and drop the rest. */
  var GLYPH_MAP = { '\u2605': '*', '\u2713': '-', '\u2714': '-', '\u2248': '~', '\u2192': '->', '\u2190': '<-', '\u2264': '<=', '\u2265': '>=', '\u2212': '-', '\u2153': '1/3', '\u2154': '2/3', '\u00bd': '1/2', '\u00bc': '1/4', '\u00be': '3/4', '\u2009': ' ', '\u202f': ' ', '\u00a0': ' ' };
  var WINANSI_EXTRA = '\u2018\u2019\u201a\u201c\u201d\u201e\u2020\u2021\u2022\u2026\u2030\u2039\u203a\u20ac\u2122\u2013\u2014\u02dc\u02c6\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192';
  function pdfSafe(text) {
    return GT.brandify(String(text)).split('').map(function (ch) {
      if (GLYPH_MAP[ch] != null) return GLYPH_MAP[ch];
      var c = ch.charCodeAt(0); return (c < 0x100 || WINANSI_EXTRA.indexOf(ch) >= 0) ? ch : '';
    }).join('');
  }
  function today() { return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }

  /* Simple flowing document. blocks: {h}, {p}, {small}, {kv:[[k,v]]}, {ul:[]}, {sig:[labels]}, {gap:n} */
  function makePDF(opts) {
    return loadPdfLib().then(function (P) {
      return P.PDFDocument.create().then(function (doc) {
        return Promise.all([doc.embedFont(P.StandardFonts.Helvetica), doc.embedFont(P.StandardFonts.HelveticaBold)]).then(function (fonts) {
          var F = fonts[0], B = fonts[1], W = 612, H = 792, M = 54, y, page, o = ORG(), t = T();
          var ink = P.rgb(0.145, 0.157, 0.165), orange = P.rgb(0.906, 0.502, 0.365), gray = P.rgb(0.31, 0.314, 0.32), line = P.rgb(0.85, 0.83, 0.78);
          function wrap(text, font, size, width) {
            var words = pdfSafe(text).split(/\s+/), lines = [], cur = '';
            words.forEach(function (w) { var tryLine = cur ? cur + ' ' + w : w; if (font.widthOfTextAtSize(tryLine, size) > width && cur) { lines.push(cur); cur = w; } else cur = tryLine; });
            if (cur) lines.push(cur); return lines;
          }
          function footer() {
            var fy = M - 14;
            page.drawLine({ start: { x: M, y: fy + 18 }, end: { x: W - M, y: fy + 18 }, thickness: 0.5, color: line });
            var ft = opts.footer || (o.name + ' · ' + o.taxStatus + ' · EIN ' + o.ein + ' · ' + o.address + ' · ' + o.contactEmail);
            wrap(ft, F, 7.5, W - 2 * M - 60).slice(0, 2).forEach(function (ln, i) { page.drawText(ln, { x: M, y: fy + 6 - i * 9, size: 7.5, font: F, color: gray }); });
            page.drawText('Page ' + doc.getPageCount(), { x: W - M - 40, y: fy + 6, size: 7.5, font: F, color: gray });
          }
          function header() {
            page.drawText(pdfSafe(o.name).toUpperCase(), { x: M, y: y, size: 9, font: B, color: orange }); y -= 16;
            wrap(opts.title, B, 18, W - 2 * M).forEach(function (ln) { page.drawText(ln, { x: M, y: y - 6, size: 18, font: B, color: ink }); y -= 22; });
            y -= 6;
            if (opts.subtitle) { page.drawText(pdfSafe(opts.subtitle), { x: M, y: y, size: 9.5, font: F, color: gray }); y -= 12; }
            page.drawLine({ start: { x: M, y: y - 4 }, end: { x: W - M, y: y - 4 }, thickness: 1.5, color: ink }); y -= 22;
          }
          function newPage() { page = doc.addPage([W, H]); y = H - M; if (doc.getPageCount() === 1) header(); else y -= 10; }
          function ensure(n) { if (y - n < M + 30) { footer(); newPage(); } }
          function para(text, size, font, color, x, width) {
            size = size || 10.5; font = font || F; x = x || M; width = width || (W - 2 * M);
            wrap(stripHtml(text), font, size, width).forEach(function (ln) { ensure(size + 4); page.drawText(ln, { x: x, y: y, size: size, font: font, color: color || ink }); y -= size * 1.42; });
          }
          newPage();
          (opts.blocks || []).forEach(function (b) {
            if (!b) return;
            if (b.h) { ensure(30); y -= 6; page.drawText(pdfSafe(String(b.h)).toUpperCase(), { x: M, y: y, size: 10, font: B, color: orange }); y -= 16; }
            else if (b.p) { para(b.p); y -= 6; }
            else if (b.small) { para(b.small, 8.5, F, gray); y -= 4; }
            else if (b.kv) {
              b.kv.forEach(function (row) {
                ensure(16); var k = stripHtml(row[0]), v = stripHtml(row[1] == null ? '' : row[1]);
                var kl = wrap(k, F, 10, 250), vl = wrap(v || '—', B, 10, W - 2 * M - 270);
                var start = y;
                kl.forEach(function (ln, i) { page.drawText(ln, { x: M, y: start - i * 13, size: 10, font: F, color: gray }); });
                vl.forEach(function (ln, i) { page.drawText(ln, { x: M + 270, y: start - i * 13, size: 10, font: B, color: ink }); });
                y = start - Math.max(kl.length, vl.length) * 13 - 3;
              }); y -= 6;
            }
            else if (b.ul) { b.ul.forEach(function (it) { ensure(16); page.drawText('•', { x: M + 4, y: y, size: 10.5, font: F, color: orange }); wrap(stripHtml(it), F, 10.5, W - 2 * M - 18).forEach(function (ln) { ensure(15); page.drawText(ln, { x: M + 18, y: y, size: 10.5, font: F, color: ink }); y -= 15; }); y -= 2; }); y -= 6; }
            else if (b.sig) { ensure(60); y -= 24; b.sig.forEach(function (lab, i) { var x = M + i * 260; page.drawLine({ start: { x: x, y: y }, end: { x: x + 230, y: y }, thickness: 0.8, color: ink }); page.drawText(pdfSafe(lab), { x: x, y: y - 12, size: 8.5, font: F, color: gray }); }); y -= 36; }
            else if (b.gap) { y -= b.gap; }
          });
          if (opts.disclaimer !== false) {
            ensure(80); y -= 8; page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 0.5, color: line }); y -= 14;
            para(o.name + ' is not a tax, legal, or financial advisor. This document contains general information and estimates prepared from figures you entered; it is not advice. Please review it with your own attorney, accountant, or financial advisor. Federal figures reflect tax year ' + t.taxYear + ' (reviewed ' + t.lastReviewed + '). Prepared ' + today() + ' with {{org}}’s giving tools at ' + o.urls.tools + '.', 8, F, gray);
          }
          footer();
          return doc.save();
        });
      });
    });
  }
  /* Fill a bundled AcroForm. fields: { 'Field name': 'text' | true }. opts.stamp draws a draft notice on page 1. */
  function fillForm(file, fields, opts) {
    opts = opts || {};
    return Promise.all([loadPdfLib(), fetch(GT.base + file).then(function (r) { if (!r.ok) throw new Error('form not found'); return r.arrayBuffer(); })]).then(function (rs) {
      var P = rs[0];
      return P.PDFDocument.load(rs[1]).then(function (doc) {
        var form = doc.getForm();
        Object.keys(fields).forEach(function (k) {
          var v = fields[k]; if (v == null || v === '') return;
          try { if (v === true) form.getCheckBox(k).check(); else { var f = form.getTextField(k); f.setText(pdfSafe(v)); if (opts.fontSize) f.setFontSize(opts.fontSize); } }
          catch (e) { if (window.console) console.warn('[TRPL Giving Tools] form field not found:', k); }
        });
        return doc.embedFont(P.StandardFonts.HelveticaBold).then(function (fnt) {
          if (opts.stamp) { var pg = doc.getPages()[0]; pg.drawText(pdfSafe(opts.stamp), { x: 36, y: pg.getHeight() - 22, size: 8, font: fnt, color: P.rgb(0.82, 0.46, 0.34) }); }
          return doc.save();
        });
      });
    });
  }
  /* Turn multi-line letter text into document blocks (one block per line, gaps for blank lines) */
  function letterBlocks(text) { return String(text).split('\n').map(function (ln) { return ln.trim() ? { p: ln } : { gap: 8 }; }); }
  function draftStamp() { return 'DRAFT — prepared with {{org}}’s giving tools on ' + new Date().toLocaleDateString('en-US') + '. Estimates only; review with your tax preparer before filing.'; }

  /* ---- Advisor one-pager, read from what the tool is showing ------------- */
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function summaryFromDOM(root) {
    var inputs = [], results = [], notes = [], questions = [];
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-field'), function (f) {
      if (!visible(f) || f.closest('.trpl-sharebar')) return;
      var lab = f.querySelector('.trpl-label'); if (!lab) return;
      var val = '', sel = f.querySelector('select'), inp = f.querySelector('input:not([type=radio]):not([type=checkbox]), textarea');
      if (sel) val = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
      else if (f.querySelector('input[type=radio], input[type=checkbox]')) val = Array.prototype.map.call(f.querySelectorAll('input:checked'), function (c) { var sp = c.parentNode.querySelector('span'); return sp ? stripHtml(sp.innerHTML) : ''; }).join('; ') || '—';
      else if (inp) { var pre = f.querySelector('.trpl-prefix'), suf = f.querySelector('.trpl-suffix'); val = inp.value ? (pre ? pre.textContent : '') + inp.value + (suf ? suf.textContent : '') : ''; }
      if (val !== '') inputs.push([lab.textContent, val]);
    });
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-stat'), function (st) {
      if (!visible(st)) return; var sub = st.querySelector('.trpl-stat-sub');
      results.push([st.querySelector('.trpl-stat-label').textContent, st.querySelector('.trpl-stat-value').textContent + (sub ? ' — ' + stripHtml(sub.innerHTML) : '')]);
    });
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-textout'), function (x) { if (visible(x) && x.textContent.trim()) notes.push(x.textContent.trim()); });
    function textOf(el) { var c = el.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('.trpl-actions, .trpl-btn, .trpl-tag'), function (x) { x.parentNode.removeChild(x); }); return Array.prototype.map.call(c.querySelectorAll('h4, p, li'), function (x) { return stripHtml(x.innerHTML); }).filter(Boolean).join(' ') || stripHtml(c.innerHTML); }
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-callout, .trpl-rec'), function (c) { if (visible(c)) notes.push(textOf(c)); });
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-advisor li'), function (li) { questions.push(stripHtml(li.innerHTML)); });
    return { inputs: inputs, results: results, notes: notes, questions: questions };
  }
  function advisorPDF(root, title) {
    var o = ORG(), sm = summaryFromDOM(root), blocks = [];
    blocks.push({ p: 'A summary of the scenario explored with {{org}}’s “' + title + '” tool, prepared to share with a financial, tax, or legal advisor.' });
    if (sm.inputs.length) { blocks.push({ h: 'What was entered' }); blocks.push({ kv: sm.inputs }); }
    if (sm.results.length) { blocks.push({ h: 'What the tool showed' }); blocks.push({ kv: sm.results }); }
    if (sm.notes.length) { blocks.push({ h: 'Notes' }); blocks.push({ ul: sm.notes.slice(0, 8) }); }
    if (sm.questions.length) { blocks.push({ h: 'Questions to discuss with your advisor' }); blocks.push({ ul: sm.questions }); }
    blocks.push({ h: 'About {{org}}' }); blocks.push({ kv: [['Legal name', o.name], ['Tax ID (EIN)', o.ein], ['Address', o.address], ['Gift planning contact', (o.contactName ? o.contactName + ', ' : '') + o.contactEmail]] });
    return makePDF({ title: title, subtitle: 'Advisor summary · prepared ' + today(), blocks: blocks });
  }
  function shareBar(name, root, title, getState) {
    var status = h('p.help');
    var pdfBtn = button('Download advisor summary (PDF)', function () {
      pdfBtn.disabled = true; status.textContent = 'Preparing your summary…';
      advisorPDF(root, title).then(function (bytes) { downloadBytes(bytes, (title.replace(/[^a-z0-9]+/gi, '-') + '-summary.pdf').toLowerCase()); status.textContent = 'Downloaded. Print it or attach it to an email to your advisor.'; })
        .catch(function (e) { status.textContent = 'Sorry — the PDF could not be prepared (' + e.message + '). Use Print instead.'; })
        .then(function () { pdfBtn.disabled = false; });
    }, 'highlight');
    return h('div.sharebar', [
      h('div.eyebrow', 'Save or share this'),
      h('div.actions', [pdfBtn, button('Print', function () { window.print(); }, 'secondary'), getState ? shareButton(name, getState) : null]),
      status
    ]);
  }

  /* ---- Heritage Society statement of intent ------------------------------ */
  function intentStatement(opts) {
    var o = ORG(); opts = opts || {};
    var blocks = [
      { p: 'I/we are pleased to share that the ' + o.name + ' has been included in my/our estate plans through ' + (opts.kind || 'a gift in my/our will or trust') + '. This statement is provided so {{org}} can plan for the future and recognize my/our commitment through the ' + o.legacySociety + '. It is an expression of intent, not a legal obligation, and may be changed at any time.' },
      { h: 'Donor' }, { kv: [['Name(s)', opts.name], ['Address', opts.address], ['Email / phone', opts.contact]] },
      { h: 'Gift' }, { kv: [['Type of gift', opts.kind], ['Description (optional)', opts.description], ['Estimated value (optional)', opts.value || 'Prefer not to say'], ['Purpose', opts.purpose || 'General charitable purposes'], ['Recognition', opts.anonymous ? 'Please keep my/our gift anonymous' : 'You may list my/our name(s) in ' + o.legacySociety + ' recognition']] },
      { h: 'Documents' }, { p: 'Where possible, a copy of the relevant page of the will, trust, or beneficiary designation is attached or will be provided. {{Org}} keeps this information confidential.' },
      { sig: ['Donor signature', 'Date'] }, { sig: ['Second donor signature (if joint)', 'Date'] },
      { small: 'Return to: ' + o.name + ', ' + o.address + ' · ' + o.contactEmail + (o.urls.intentForm ? ' · or complete the online form at ' + o.urls.intentForm : '') }
    ];
    return makePDF({ title: o.legacySociety + ' statement of intent', subtitle: 'Confidential · ' + o.name, blocks: blocks, disclaimer: false });
  }
  function intentStatementSection(getKind, getDescription) {
    var o = ORG(), st = h('p.help');
    function txt(ph) { var i = numberInput({ value: '', placeholder: ph }); i.input.type = 'text'; return i; }
    var name = txt('Name(s)'), addr = txt('Street, city, state, ZIP'), contact = txt('Email or phone'), value = txt('Optional'), anon = checkbox('Keep my gift anonymous in any recognition');
    var btn = button('Download statement of intent (PDF)', function () {
      btn.disabled = true; st.textContent = 'Preparing…';
      intentStatement({ name: name.input.value, address: addr.input.value, contact: contact.input.value, value: value.input.value, anonymous: anon.get(), kind: getKind ? getKind() : '', description: getDescription ? getDescription() : '' })
        .then(function (b) { downloadBytes(b, 'heritage-society-statement-of-intent.pdf'); st.innerHTML = 'Downloaded. Sign it and return it to <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a>' + (o.urls.intentForm ? ', or use the <a href="' + o.urls.intentForm + '" target="_blank" rel="noopener">online form</a>' : '') + '.'; })
        .catch(function (e) { st.textContent = 'Could not build the PDF (' + e.message + ').'; }).then(function () { btn.disabled = false; });
    }, 'primary');
    return section('Printable statement of intent', [
      h('p.help', 'Prefer paper? Download a signable ' + o.legacySociety + ' statement to keep with your estate documents and mail or email to {{org}}.'),
      h('div.grid', [field('Name(s)', name), field('Mailing address', addr), field('Email or phone', contact), field('Estimated value', value, 'Entirely optional — it helps {{org}} plan.')]),
      h('div', [anon.el]), h('div.actions', [btn]), st
    ]);
  }

  Object.assign(GT, { pdfSafe: pdfSafe, letterBlocks: letterBlocks, state: state, applyState: applyState, shareUrl: shareUrl, shareButton: shareButton, loadPdfLib: loadPdfLib, downloadBytes: downloadBytes, stripHtml: stripHtml, makePDF: makePDF, fillForm: fillForm, draftStamp: draftStamp, summaryFromDOM: summaryFromDOM, advisorPDF: advisorPDF, shareBar: shareBar, intentStatement: intentStatement, intentStatementSection: intentStatementSection });
})(window.TRPLGivingTools);

/* ============================================================================
 * TRPL Giving Tools — GLOSSARY & TOOLTIPS
 * Plain-language definitions with "where to find it" guidance. After a tool
 * renders (and whenever it re-renders), the first mention of each term in
 * labels, help text, intros, stat labels and callouts becomes an accessible
 * tooltip: dotted underline, opens on hover/focus/tap, closes on Escape or an
 * outside click. Add or edit entries here; no per-tool wiring needed.
 * ========================================================================== */
(function (GT) {
  if (GT.glossify) return;
  var h = GT.h;

  /* term: [aliases…], def, how (where to find it / what to do) */
  var TERMS = [
    { t: 'adjusted gross income', a: ['AGI'], d: 'Your total income minus a few “above-the-line” adjustments such as retirement-plan contributions and student-loan interest — before the standard or itemized deduction.', w: 'Line 11 of your most recent Form 1040. Many charitable limits (the ½% floor, the 30% and 60% caps) are percentages of this number.' },
    { t: 'modified adjusted gross income', a: ['MAGI'], d: 'Adjusted gross income with certain items added back. Different rules use slightly different versions.', w: 'Used for Medicare premium surcharges (IRMAA), the SALT cap phase-down, and the senior deduction phase-out. Your preparer can tell you which version applies.' },
    { t: 'taxable income', d: 'What is left after subtracting the standard or itemized deduction from adjusted gross income; the number your tax brackets are applied to.', w: 'Line 15 of Form 1040. Some states, including North Dakota, start their own calculation from this figure.' },
    { t: 'tax bracket', a: ['marginal rate', 'marginal tax bracket', 'federal tax bracket', 'federal income tax bracket'], d: 'The rate that applies to your last dollar of taxable income — 10%, 12%, 22%, 24%, 32%, 35% or 37%. A deduction saves you roughly this percentage of its amount.', w: 'Find your taxable income on Form 1040, line 15, and compare it with the bracket thresholds for your filing status. Your best guess is fine for these estimates.' },
    { t: 'itemize', a: ['itemized deductions', 'itemizing', 'itemizers'], d: 'Listing individual deductions (state and local taxes, mortgage interest, charitable gifts, large medical bills) on Schedule A instead of taking the flat standard deduction. Only worth doing when the list adds up to more than the standard deduction.', w: 'If your Form 1040 came with a Schedule A, you itemized. About nine in ten households take the standard deduction.' },
    { t: 'standard deduction', d: 'A flat amount everyone may subtract from income instead of itemizing. It is higher for people 65 or older.', w: 'The tools use the current year’s figures automatically.' },
    { t: 'non-itemizer deduction', a: ['non-itemizer charitable deduction'], d: 'Starting in 2026, people who take the standard deduction may also deduct a limited amount of cash gifts made directly to charities ($1,000 single, $2,000 joint). Gifts to donor-advised funds and gifts of stock do not count.', w: 'Keep your acknowledgment letters; you claim it on Form 1040 without itemizing.' },
    { t: 'qualified charitable distribution', a: ['QCD', 'QCDs'], d: 'A transfer of up to the annual limit sent directly from your IRA to a charity once you are 70½. It is excluded from your taxable income entirely — which usually beats taking the money out and deducting a gift.', w: 'Ask your IRA custodian for a “qualified charitable distribution”; the check must be payable to the charity. Employer plans such as 401(k)s cannot make QCDs, and QCDs cannot go to a donor-advised fund.' },
    { t: 'required minimum distribution', a: ['RMD', 'RMDs'], d: 'The minimum amount the IRS requires you to withdraw from a traditional IRA or 401(k) each year once you reach the required age (currently 73). It is taxed as ordinary income.', w: 'Your custodian calculates it each January from your December 31 balance. A QCD can satisfy some or all of it.' },
    { t: 'IRA custodian', a: ['custodian'], d: 'The financial institution that holds your IRA — Fidelity, Schwab, Vanguard, a bank, or a brokerage.', w: 'Its name is on your IRA statement. Custodians have their own QCD request forms; a letter works too.' },
    { t: 'cost basis', a: ['basis', 'adjusted basis'], d: 'What you paid for an investment, adjusted for reinvested dividends, splits, and similar events. The difference between basis and current value is your gain.', w: 'Your brokerage statement or the “cost basis” tab in your account shows it per lot; for inherited shares it is usually the value on the date of death.' },
    { t: 'fair market value', a: ['market value', 'FMV'], d: 'What an asset would sell for between a willing buyer and seller. For publicly traded stock given to charity, the IRS uses the average of the high and low prices on the date of the gift.', w: 'The charity’s acknowledgment will describe the shares and date but not state a value; your broker’s records or the day’s price history give the figure for Form 8283.' },
    { t: 'capital gains tax', a: ['capital gains', 'long-term capital gains', 'long-term capital gains rate'], d: 'Tax on the profit when you sell an investment. Assets held more than a year get the lower long-term rates (0%, 15% or 20%); a year or less is taxed as ordinary income. Giving appreciated shares to charity avoids this tax entirely.', w: 'Your long-term rate depends on taxable income; most givers are at 15%.' },
    { t: 'net investment income tax', a: ['NIIT', '3.8% net investment income tax'], d: 'An extra 3.8% tax on investment income (including capital gains) for higher-income taxpayers — above $200,000 of modified AGI for singles and $250,000 for joint filers.', w: 'If you paid it last year, Form 8960 was attached to your return.' },
    { t: 'donor-advised fund', a: ['DAF', 'DAFs', 'donor-advised funds'], d: 'A charitable account you open at a sponsor such as Fidelity Charitable, Schwab’s DAFgiving360, or a community foundation. You get the deduction when you put money in and recommend grants to charities over time.', w: 'Grants can be recommended online in minutes. Contributions of appreciated stock work especially well. DAF grants cannot pay for anything that benefits you, such as event tickets.' },
    { t: 'bunching', d: 'Combining two or three years of charitable giving into one tax year so that itemized deductions exceed the standard deduction that year — often by funding a donor-advised fund — then taking the standard deduction in the other years.', w: 'Compare the two approaches in the bunching tool; the savings come from the timing, not from giving more.' },
    { t: 'bequest', a: ['gift in your will', 'bequests'], d: 'A gift made through your will or living trust. It can be a dollar amount, a percentage, a specific asset, or whatever remains after other gifts. It costs nothing now and can be changed at any time.', w: 'Your attorney adds a sentence or two to your will or trust; the bequest tool drafts sample language with the charity’s legal name and tax ID.' },
    { t: 'residuary', a: ['residue', 'residuary gift', 'rest, residue, and remainder'], d: 'What remains of an estate after debts, expenses, and specific gifts are paid. A residuary gift gives the charity all or a percentage of that remainder.', w: 'Residuary gifts scale with your estate and are the most common form of charitable bequest.' },
    { t: 'codicil', d: 'A short, signed amendment to an existing will. It lets you add a charitable gift without rewriting the whole document.', w: 'Ask your attorney whether a codicil or a new will is better for your situation; a trust is changed with an amendment.' },
    { t: 'beneficiary designation', a: ['beneficiary designations', 'beneficiary form'], d: 'The form on file with your retirement plan, IRA, life insurance policy, or bank that names who receives the account when you die. It overrides your will for that asset.', w: 'Log in to the account or ask the institution for the form; you can name a charity for any percentage as primary or contingent beneficiary.' },
    { t: 'contingent beneficiary', a: ['contingent'], d: 'A backup: someone (or a charity) who receives the asset only if the primary beneficiary does not survive you.', w: 'A simple way to include a charity while family comes first.' },
    { t: 'step-up in basis', a: ['step-up', 'steps up'], d: 'When someone inherits an appreciated asset, its cost basis resets to the value on the date of death, wiping out the built-in capital gain. This is why appreciated stock is often better left to family, and retirement accounts to charity.', w: 'Retirement accounts do not get a step-up; heirs pay income tax on them.' },
    { t: 'marital deduction', d: 'Anything left to a U.S.-citizen spouse passes free of federal estate tax, without limit.', w: 'Estate tax, if any, is usually due when the second spouse dies.' },
    { t: 'portability', a: ['deceased spouse unused exemption', 'DSUE'], d: 'A surviving spouse may use whatever part of the estate-tax exemption the first spouse did not use — but only if the first spouse’s estate filed a return electing it.', w: 'Ask your attorney whether a Form 706 was filed to elect portability.' },
    { t: 'estate tax exemption', a: ['exemption', 'basic exclusion amount'], d: function () { var t = GT.T(); return 'The amount each person can leave (or give during life) before federal estate tax applies — ' + GT.money(t.estate.exemption) + ' in ' + t.taxYear + ', indexed for inflation. Only estates above it owe tax, at 40%.'; }, w: 'Charitable bequests are fully deductible from the taxable estate; a dozen states have much lower thresholds of their own.' },
    { t: 'annual exclusion', d: function () { var t = GT.T(); return 'The amount you can give to any one person each year without filing a gift-tax return — ' + GT.money(t.estate.annualExclusion) + ' in ' + t.taxYear + '. Gifts to charity are unlimited and never count.'; }, w: 'Larger gifts to individuals reduce your lifetime exemption and are reported on Form 709.' },
    { t: 'charitable gift annuity', a: ['gift annuity', 'CGA', 'CGAs'], d: 'A contract with a charity: you make a gift, and the charity pays you (or you and a spouse) a fixed amount for life. Part of the gift is deductible now, and part of each payment may be tax-free for a period.', w: 'Charities must be licensed in many states to issue them; rates are suggested by the American Council on Gift Annuities.' },
    { t: 'charitable remainder trust', a: ['remainder trust', 'charitable remainder unitrust', 'unitrust', 'CRUT', 'charitable remainder annuity trust', 'CRAT'], d: 'A trust you fund with cash or appreciated assets that pays you (or others) income for life or up to 20 years; what remains goes to charity. A unitrust pays a fixed percentage of the trust’s value each year; an annuity trust pays a fixed dollar amount.', w: 'Requires an attorney, a trustee, and annual tax filings; usually sensible above a few hundred thousand dollars.' },
    { t: '§7520 rate', a: ['7520 rate', 'IRS §7520 rate', 'section 7520 rate', 'IRS discount rate'], d: 'A monthly interest rate the IRS publishes for valuing life-income gifts and trusts. A higher rate means a larger charitable deduction for gift annuities and remainder trusts.', w: 'You may use the rate for the month of the gift or either of the two prior months — whichever helps.' },
    { t: 'life expectancy', d: 'The IRS’s actuarial estimate of how many more years a person of a given age will live, used to value lifetime payments. It is an average, not a prediction.', w: 'The tools use rounded IRS figures for illustration; real deduction calculations use the full tables.' },
    { t: 'endowment', a: ['endowment fund', 'permanent endowment', 'perpetual endowment', 'endowed'], d: 'A gift invested for the long term. Each year a set percentage is paid out to support a program, and the rest stays invested so the fund can keep giving, in principle forever.', w: 'A gift agreement with the charity names the fund, what it supports, and what happens if that program ever ends.' },
    { t: 'spend-down fund', a: ['spend-down', 'spend-down endowment', 'term endowment'], d: 'A fund meant to be used up over a set number of years. The unspent balance stays invested, but both the earnings and the original gift are paid out until the fund reaches zero.', w: 'Useful when a program has a clear time frame, or when a donor wants to see the full impact during their lifetime.' },
    { t: 'draw rate', a: ['annual draw', 'spending rate'], d: 'The percentage of a permanent endowment paid out each year. Keeping it modest leaves room for investment growth, so the fund can keep pace with rising costs over time.', w: 'Set by the charity’s board in its spending policy. Many apply it to an average of several years of balances to smooth out market swings.' },
    { t: 'qualified endowment fund', a: ['qualified endowment'], d: 'For North Dakota’s tax credit: a permanent, irrevocable fund held by an eligible nonprofit, invested to produce income, from which only earnings (not principal) may be spent.', w: 'The nonprofit must confirm in writing that the fund qualifies; attach that letter to Schedule ND-1QEC.' },
    { t: 'carryforward', a: ['carried forward', 'carryover'], d: 'When a credit or deduction is larger than you can use this year, the unused part may be applied in later years — three years for the North Dakota credit, five years for excess charitable deductions.', w: 'Your preparer tracks the balance on the relevant schedule each year.' },
    { t: 'SALT cap', a: ['SALT', 'state and local taxes'], d: function () { var t = GT.T(); return 'The limit on deducting state and local income, sales, and property taxes on Schedule A — ' + GT.money(t.salt.cap.mfj) + ' in ' + t.taxYear + ', phasing down for incomes above about ' + GT.money(t.salt.phaseStart.mfj) + ', and scheduled to fall back to $10,000 in 2030.'; }, w: 'If your state and local taxes are below the cap, the IRS safe harbor may let you treat a state charitable credit’s disallowed amount as state tax paid.' },
    { t: 'Form 8283', d: 'The IRS form that reports noncash gifts (stock, property) when they total more than $500 in a year. Publicly traded securities go in Section A and need no appraisal; other property over $5,000 needs a qualified appraisal and Section B.', w: 'The stock tool drafts Section A; your preparer attaches it to your return.' },
    { t: 'Schedule A', d: 'The form for itemized deductions — state and local taxes, mortgage interest, charitable gifts, medical expenses.', w: 'If you itemized last year, it is attached to your Form 1040.' },
    { t: 'matching gift', a: ['employer match', 'matching gifts'], d: 'A program under which an employer gives to the same charity its employee gave to, usually dollar for dollar up to an annual cap. Many programs include retirees and spouses.', w: 'Search your employer in {{org}}’s matching-gift lookup or ask HR; you submit a short request after you give.' },
    { t: 'DTC transfer', a: ['DTC', 'DTC number', 'DTC instructions'], d: 'The electronic system brokers use to move securities between accounts. A charity’s “DTC instructions” are its broker’s DTC number and account details.', w: 'Give them to your broker with the number of shares; most listed-stock transfers settle in one to three business days.' },
    { t: 'quid pro quo', d: 'A payment to a charity that is partly a gift and partly a purchase — a gala ticket, an auction item, a membership with real benefits. Only the amount above the value of what you received is deductible.', w: 'For payments over $75 the charity must tell you the value of the benefits in its acknowledgment.' },
    { t: 'IRMAA', a: ['Medicare premium surcharge', 'Medicare Part B and D premiums'], d: 'An income-related surcharge on Medicare Part B and D premiums for people whose modified AGI two years earlier was above certain thresholds. Keeping income down — for example with a QCD instead of a taxable withdrawal — can lower it.', w: 'Social Security notifies you each year if it applies.' },
    { t: 'Form 1099-R', a: ['1099-R'], d: 'The form your IRA custodian sends reporting distributions for the year. It does not identify a QCD; you or your preparer mark the qualified amount on your return.', w: 'Keep the charity’s acknowledgment letter with it.' },
    { t: 'letter of intent', a: ['statement of intent'], d: 'A non-binding note telling a charity you have included it in your plans. It lets the charity thank you, understand your wishes, and plan — and can be changed at any time.', w: 'Use the online form, a pre-filled email, or the printable statement from these tools.' },
    { t: 'ACGA', a: ['American Council on Gift Annuities', 'ACGA suggested rate'], d: 'The nonprofit council that publishes suggested maximum payout rates for charitable gift annuities by age, which most charities adopt.', w: 'Rates are reviewed periodically; the current schedule is built into the illustrator.' },
    { t: 'Uniform Lifetime Table', d: 'The IRS table used to compute required minimum distributions: each year’s balance divided by the factor for your age.', w: 'Appears in IRS Publication 590-B.' },
    { t: 'appreciated', a: ['appreciated stock', 'appreciated securities', 'appreciated assets'], d: 'Worth more now than what you paid. Giving appreciated assets held more than a year lets you avoid the capital gains tax and, if you itemize, deduct the full current value.', w: 'Give the shares themselves; do not sell first.' }
  ];

  /* Build a lookup and an alternation regex (longest first so multi-word terms win). */
  var INDEX = {}, ALL = [];
  TERMS.forEach(function (e) { [e.t].concat(e.a || []).forEach(function (k) { INDEX[k.toLowerCase()] = e; ALL.push(k); }); });
  ALL.sort(function (a, b) { return b.length - a.length; });
  var RX = new RegExp('(^|[^A-Za-z0-9§])(' + ALL.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![A-Za-z0-9])', 'i');

  var SELECTORS = '.trpl-label, .trpl-help, .trpl-intro, .trpl-stat-label, .trpl-callout p, .trpl-callout, .trpl-rec p, .trpl-radio span, .trpl-list li';
  var openTip = null;
  function closeTip() { if (openTip) { openTip.tip.remove(); openTip.btn.setAttribute('aria-expanded', 'false'); openTip = null; } }
  document.addEventListener('click', function (e) { if (openTip && !openTip.btn.contains(e.target) && !openTip.tip.contains(e.target)) closeTip(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTip(); });

  function showTip(btn, entry) {
    if (openTip && openTip.btn === btn) return;
    closeTip();
    var tip = h('div.tip', { role: 'tooltip', id: 'trpl-tip-' + Math.random().toString(36).slice(2, 8) }, [
      h('div.tip-term', entry.t),
      h('p', typeof entry.d === 'function' ? entry.d() : entry.d),
      entry.w ? h('p.tip-how', { html: '<b>Where to find it / what to do:</b> ' + entry.w }) : null
    ]);
    btn.setAttribute('aria-describedby', tip.id); btn.setAttribute('aria-expanded', 'true');
    var root = btn.closest('.trpl-gt'); root.appendChild(tip);
    var rb = root.getBoundingClientRect(), bb = btn.getBoundingClientRect();
    var width = Math.min(380, rb.width - 32); tip.style.width = width + 'px';
    var left = bb.left - rb.left; if (left + width > rb.width - 16) left = Math.max(16, rb.width - 16 - width);
    tip.style.left = left + 'px'; tip.style.top = (bb.bottom - rb.top + 8) + 'px';
    tip.addEventListener('mouseleave', function () { if (openTip && openTip.tip === tip && !openTip.pinned && !btn.matches(':hover, :focus')) closeTip(); });
    openTip = { btn: btn, tip: tip };
  }

  function wrapFirst(node, seen) {
    // Walk text nodes; wrap the first unseen term in each element. Skip inside existing terms, links, buttons, inputs.
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest('.trpl-term, a, button, .trpl-tip, input, select, textarea, .trpl-h2, .trpl-question, .trpl-sharebar') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(function (tn) {
      var guard = 0;
      while (guard++ < 6) {
        var m = RX.exec(tn.nodeValue); if (!m) return;
        var key = m[2].toLowerCase(), entry = INDEX[key];
        if (!entry || seen[entry.t]) { // skip this occurrence, keep scanning the rest of the node
          var skipAt = m.index + m[1].length + m[2].length;
          var rest = tn.splitText(skipAt); tn = rest; continue;
        }
        seen[entry.t] = true;
        var at = m.index + m[1].length;
        var mid = tn.splitText(at), after = mid.splitText(m[2].length);
        var btn = h('button.term', { type: 'button', 'aria-expanded': 'false', 'aria-label': m[2] + ' — definition' }, m[2]);
        btn.addEventListener('click', function (e) { e.stopPropagation(); if (openTip && openTip.btn === btn && openTip.pinned) closeTip(); else { showTip(btn, entry); openTip.pinned = true; } });
        btn.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) showTip(btn, entry); });
        btn.addEventListener('mouseleave', function () { setTimeout(function () { if (openTip && openTip.btn === btn && !openTip.pinned && !openTip.tip.matches(':hover') && document.activeElement !== btn) closeTip(); }, 250); });
        btn.addEventListener('focus', function () { showTip(btn, entry); });
        btn.addEventListener('blur', function () { setTimeout(function () { if (openTip && openTip.btn === btn && !openTip.pinned && !openTip.tip.matches(':hover')) closeTip(); }, 150); });
        mid.parentNode.replaceChild(btn, mid);
        tn = after;
      }
    });
  }

  function glossify(root) {
    if (!root || root.getAttribute('data-glossary') === 'off') return;
    var seen = {};
    // Terms already wrapped in this root count as seen, so re-renders don't add duplicates
    Array.prototype.forEach.call(root.querySelectorAll('.trpl-term'), function (b) { var e = INDEX[b.textContent.toLowerCase()]; if (e) seen[e.t] = true; });
    Array.prototype.forEach.call(root.querySelectorAll(SELECTORS), function (el) { wrapFirst(el, seen); });
  }
  function watch(root) {
    if (root.__trplGlossaryWatch) return;
    var pending = null;
    var mo = new MutationObserver(function (muts) {
      if (muts.every(function (m) { return Array.prototype.every.call(m.addedNodes, function (n) { return n.nodeType === 1 && (n.classList.contains('trpl-tip') || n.classList.contains('trpl-term')); }); })) return;
      clearTimeout(pending); pending = setTimeout(function () { glossify(root); }, 60);
    });
    mo.observe(root, { childList: true, subtree: true });
    root.__trplGlossaryWatch = mo;
  }
  GT.glossify = glossify; GT.glossaryWatch = watch; GT.glossary = TERMS;
})(window.TRPLGivingTools);

/* @tool Gift Acknowledgment Letters (staff)
 * Internal tool for the development team: produces IRS-compliant
 * acknowledgment letters for each gift type (cash, quid pro quo, stock, QCD,
 * DAF grant, estate distribution, matching gift) and the North Dakota
 * endowment qualification letter donors need for Schedule ND-1QEC. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money;

  GT.register('acknowledgments', {
    yearSwitch: false,   // calendar-year or no tax figures; no tax-year switch
    staff: true,
    title: 'Gift acknowledgment letters',
    intro: 'For {{OrgBare}} staff. Choose the gift type, fill in the details, and download a letter that says what the IRS requires — and nothing it forbids. Publication 1771 rules are built in.',
    disclaimerExtra: 'Internal drafting aid. Letters should go out on letterhead under the signer’s review; the development office remains responsible for substantiation and for the accuracy of dates, amounts, and fund names.',
    render: function (root) {
      var o = ORG(), t = T();
      var s = GT.state('acknowledgments', { kind: 'cash', amount: 1000, benefits: 0, purpose: '' }); this.getState = function () { return s; };
      var KINDS = [
        ['cash', 'Cash, check, or card — no benefits received'],
        ['quid', 'Gift with benefits (event tickets, membership perks, auction)'],
        ['stock', 'Securities (stock, mutual fund shares)'],
        ['qcd', 'IRA qualified charitable distribution'],
        ['daf', 'Donor-advised fund grant'],
        ['estate', 'Estate or trust distribution'],
        ['match', 'Employer matching gift'],
        (o.features && o.features.ndCredit) ? ['ndletter', 'North Dakota endowment qualification letter (for Schedule ND-1QEC)'] : null
      ].filter(Boolean);
      function txt(ph, type) { var i = GT.numberInput({ value: '', placeholder: ph }); i.input.type = type || 'text'; return i; }
      var ctl = {
        kind: GT.radios({ stacked: true, options: KINDS, value: s.kind, onChange: function (v) { s.kind = v; toggle(); } }),
        amount: GT.moneyInput({ value: s.amount, onChange: function (v) { s.amount = v; } }),
        benefits: GT.moneyInput({ value: s.benefits, onChange: function (v) { s.benefits = v; } })
      };
      var donor = txt('Full legal name(s) of donor'), addr = txt('Street, city, state, ZIP'), salutation = txt('e.g. Dear Mr. and Mrs. Roosevelt'), date = txt('', 'date'),
          desc = txt('e.g. 100 shares of Apple Inc. common stock'), benefitsDesc = txt('e.g. two tickets to the Founders’ Dinner'), purpose = txt('e.g. {{org}}’s endowment; education programs'),
          signer = txt('e.g. Jane Doe'), signerTitle = txt('e.g. Chief Development Officer'), extra = txt('e.g. the ' + o.name + ' Endowment Fund'), thirdParty = txt('e.g. Fidelity Charitable; the Estate of John Doe; Acme Corp.');
      GT.applyState(ctl, s);
      var amountF = GT.field('Gift amount', ctl.amount), benefitsF = GT.field('Fair market value of benefits provided', ctl.benefits, 'Required when the donor received something in return. The deductible amount is the gift minus this value.'),
          descF = GT.field('Description of securities', desc, 'Number of shares and issuer. Do <b>not</b> state a dollar value — the donor’s appraisal or broker sets that.'),
          benefitsDescF = GT.field('Describe the benefits', benefitsDesc), fundF = GT.field('Name of the qualified endowment fund', extra), thirdF = GT.field('Sponsor / estate / employer name', thirdParty);
      function toggle() {
        var k = s.kind;
        amountF.style.display = (k === 'stock' || k === 'ndletter') ? 'none' : '';
        benefitsF.style.display = k === 'quid' ? '' : 'none'; benefitsDescF.style.display = k === 'quid' ? '' : 'none';
        descF.style.display = k === 'stock' ? '' : 'none';
        fundF.style.display = k === 'ndletter' ? '' : 'none';
        thirdF.style.display = (k === 'daf' || k === 'estate' || k === 'match') ? '' : 'none';
      }
      var status = h('p.help'), preview = h('div.textout');

      function fmtDate(v) { return v ? new Date(v + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '[date]'; }
      function body() {
        var k = s.kind, name = donor.input.value || '[Donor name]', d = fmtDate(date.input.value), amt = money(s.amount), sal = salutation.input.value || ('Dear ' + name + ','), p = purpose.input.value;
        var noGoods = 'No goods or services were provided in exchange for this contribution.';
        var forP = p ? ' designated for ' + p : '';
        var paras = [];
        if (k === 'cash') paras = ['Thank you for your generous gift of ' + amt + forP + ', received on ' + d + '. ' + o.missionLine, noGoods, 'Please keep this letter as your receipt for tax purposes.'];
        else if (k === 'quid') { var ded = Math.max(0, s.amount - s.benefits); paras = ['Thank you for your payment of ' + amt + forP + ', received on ' + d + '.', 'In return for your contribution, you received ' + (benefitsDesc.input.value || '[description of benefits]') + ', which {{org}} values at ' + money(s.benefits) + '. Under federal tax law, the amount of your contribution that is deductible is limited to the excess of your payment over the value of the goods and services provided: ' + money(ded) + '.', 'Please keep this letter as your receipt.']; }
        else if (k === 'stock') paras = ['Thank you for your generous gift of ' + (desc.input.value || '[number of shares and issuer]') + forP + ', received in {{org}}’s brokerage account on ' + d + '.', noGoods, 'As required by the IRS, this letter describes the securities but does not state their value; your deduction is based on the fair market value on the date of the gift, and gifts over $500 are reported on Form 8283. Please keep this letter with your records.'];
        else if (k === 'qcd') paras = ['Thank you for your gift of ' + amt + forP + ', received on ' + d + ' as a distribution from your IRA. We understand you intend this to be a qualified charitable distribution under Internal Revenue Code § 408(d)(8).', 'The ' + o.name + ' is a public charity described in § 170(b)(1)(A) and is eligible to receive qualified charitable distributions. ' + noGoods, 'Please keep this letter with your records; your IRA custodian will report the distribution on Form 1099-R.'];
        else if (k === 'daf') paras = ['Thank you for recommending a grant of ' + amt + forP + ' from your donor-advised fund at ' + (thirdParty.input.value || '[sponsor]') + ', received on ' + d + '. Your continued support means a great deal to {{org}}.', 'Because this grant came from a donor-advised fund, no additional tax deduction is available to you and this letter is not a tax receipt; your deduction was taken when you contributed to the fund. No goods or services were provided to you in connection with this grant, and {{org}} has not used it to satisfy any pledge or provide any benefit to you.'];
        else if (k === 'estate') paras = ['On behalf of the ' + o.name + ', thank you for the distribution of ' + amt + forP + ' from ' + (thirdParty.input.value || '[the Estate or Trust]') + ', received on ' + d + '. We are honored that ' + name + ' chose to leave a lasting legacy at {{org}}.', noGoods + ' {{Org}} is a public charity described in Internal Revenue Code § 170(b)(1)(A); this letter may serve as the receipt for the estate’s or trust’s charitable deduction under § 2055 or § 642(c).'];
        else if (k === 'match') paras = ['Thank you for the matching gift of ' + amt + ' from ' + (thirdParty.input.value || '[employer]') + ', received on ' + d + ', in recognition of the generosity of ' + name + '. ' + noGoods, 'The employee’s own gift has been acknowledged separately; this letter serves as the receipt for the corporate match.'];
        else if (k === 'ndletter') paras = ['This letter confirms that the ' + o.name + ' is a nonprofit corporation incorporated in and with a physical presence in ' + o.stateName + ', exempt from federal income tax under Internal Revenue Code § 501(c)(3) and eligible to receive contributions deductible under § 170(c).', 'It further confirms that the ' + (extra.input.value || '[name of endowment fund]') + ', to which your contribution of ' + amt + ' was made on ' + d + ', is a qualified endowment fund within the meaning of N.D.C.C. § 57-38-01.21: a permanent, irrevocable fund held by the Foundation, comprised of cash, securities, mutual funds, or other investment assets, established for a charitable purpose, and from which only the income generated by, or the increase in value of, the contributed assets may be expended.', 'This letter is provided to support your claim of the North Dakota charitable giving tax credit on Schedule ND-1QEC. Please attach it to your return as the schedule requires. ' + noGoods];
        var sign = (signer.input.value || '[Signer]') + '\n' + (signerTitle.input.value || '[Title]') + '\n' + o.name;
        return { salutation: sal, paras: paras, sign: sign, name: name, address: addr.input.value };
      }
      function asText() { var b = body(); return [new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), '', b.name + (b.address ? '\n' + b.address : ''), '', b.salutation, '', b.paras.join('\n\n'), '', 'With gratitude,', '', '', b.sign].join('\n'); }
      function refresh() { preview.textContent = GT.brandify(asText()); }
      [donor, addr, salutation, date, desc, benefitsDesc, purpose, signer, signerTitle, extra, thirdParty].forEach(function (i) { i.input.addEventListener('input', refresh); });
      ctl.amount.input.addEventListener('input', refresh); ctl.benefits.input.addEventListener('input', refresh);
      ctl.kind.el.addEventListener('change', refresh);
      var pdfBtn = GT.button('Download letter (PDF)', function () {
        var b = body(); pdfBtn.disabled = true; status.textContent = 'Preparing…';
        GT.makePDF({ title: s.kind === 'ndletter' ? 'Qualified endowment fund confirmation' : 'Thank you for your gift', subtitle: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
          blocks: GT.letterBlocks(b.name + (b.address ? '\n' + b.address : '') + '\n\n' + b.salutation + '\n\n' + b.paras.join('\n\n') + '\n\nWith gratitude,\n\n\n' + b.sign), disclaimer: false })
          .then(function (bytes) { GT.downloadBytes(bytes, 'acknowledgment-' + s.kind + '.pdf'); status.textContent = 'Downloaded. Print on letterhead or attach to email.'; })
          .catch(function (e) { status.textContent = 'Could not build the PDF (' + e.message + ').'; }).then(function () { pdfBtn.disabled = false; });
      }, 'primary');

      GT.append(root, [
        GT.callout('warn', '<b>Staff tool.</b> Not intended for donors. The rules baked in: acknowledgments for gifts of $250+ must state whether goods or services were provided; “quid pro quo” letters are required for payments over $75 and must give a good-faith value of the benefits; stock letters describe but never value the shares; DAF letters must not offer a deduction; QCD letters confirm no benefits were provided.'),
        GT.field('Gift type', ctl.kind),
        h('div.grid', [GT.field('Donor name(s)', donor), GT.field('Address', addr), GT.field('Salutation', salutation), GT.field('Date received', date), amountF, benefitsF, benefitsDescF, descF, thirdF, fundF, GT.field('Purpose or designation (optional)', purpose), GT.field('Signer', signer), GT.field('Signer title', signerTitle)]),
        GT.section('Letter', [preview, h('div.actions', [pdfBtn, GT.copyButton(asText, 'Copy letter text')]), status]),
        GT.callout('info', 'Reference: IRS Publication 1771, <i>Charitable Contributions — Substantiation and Disclosure Requirements</i>; N.D.C.C. § 57-38-01.21 for the endowment letter. Confirm the endowment fund’s qualified status with counsel before issuing the North Dakota letter.')
      ]);
      toggle(); refresh();
    }
  });
})(window.TRPLGivingTools);

/* @tool Beneficiary Designation Guide
 * Step-by-step instructions for naming the Foundation as a beneficiary of
 * retirement accounts, life insurance, DAFs, and transfer-on-death accounts,
 * plus a plain-English explainer of which assets are best left to charity. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money;

  GT.register('beneficiary', {
    title: 'Name {{org}} as a beneficiary',
    intro: 'No attorney, no new will. Most accounts let you name a charity as a beneficiary in a few minutes online — and for retirement accounts it is one of the most tax-efficient gifts a family can make.',
    render: function (root) {
      var o = ORG(), t = T();
      var ASSETS = {
        ira: { label: 'IRA, 401(k), 403(b), or other retirement plan', where: 'Log in to your plan or custodian’s website and look for “Beneficiaries.” Paper forms work too — ask your plan administrator or HR.', why: 'Money in traditional retirement accounts has never been taxed. Heirs pay ordinary income tax on it — often 22% to 37% — and most must empty the account within ten years. A charity pays nothing. Leaving {{org}} a share of a retirement account and leaving family other assets often means <b>more for everyone</b>.', notes: ['If you are married, some plans (especially 401(k)s) require your spouse’s written consent to name anyone else.', 'You can name {{org}} for any percentage — 5%, 10%, 100% — as primary or contingent.', 'Roth accounts are tax-free to heirs, so they are usually better left to family.'] },
        life: { label: 'Life insurance policy', where: 'Contact your insurer or agent for a change-of-beneficiary form; many carriers handle it online.', why: 'A policy you no longer need for its original purpose — a paid-off mortgage, grown children — can become a significant gift at little cost. Proceeds pass outside probate.', notes: ['You can name {{org}} for a percentage of the death benefit.', 'Alternatively, transferring ownership of a policy to {{org}} during life may generate a current deduction — ask your advisor.'] },
        daf: { label: 'Donor-advised fund', where: 'Log in to your fund sponsor and update “successor” or “beneficiary” instructions.', why: 'Whatever remains in your fund at death can go to the charities you choose. Naming {{org}} keeps your giving going.', notes: ['You may name {{org}} for a percentage alongside family successor advisors.', 'Some sponsors let you set up recurring grants to continue automatically.'] },
        tod: { label: 'Bank or brokerage account (payable- or transfer-on-death)', where: 'Ask your bank or brokerage for a POD/TOD designation form.', why: 'A simple way to leave a specific account without changing your will. The account passes directly to {{org}}.', notes: ['Appreciated securities left to individuals get a “step-up” in basis, so brokerage accounts are often better for family — retirement accounts are usually the better charitable asset.', 'Not all states allow TOD registration for every account type; your institution will know.'] },
        cd: { label: 'Certificate of deposit, savings bond, or annuity', where: 'Ask the issuer for its beneficiary form.', why: 'Commercial annuities and U.S. savings bonds carry untaxed gain that heirs would owe income tax on; a charity does not.', notes: ['Series EE and I bonds cannot be retitled to a charity during life without triggering tax, but can be left by beneficiary designation or will.'] }
      };
      var s = { asset: 'ira' };
      var detail = h('div.section');
      var pick = GT.radios({ stacked: true, value: s.asset, options: Object.keys(ASSETS).map(function (k) { return [k, ASSETS[k].label]; }), onChange: function (v) { s.asset = v; show(); } });

      function show() {
        GT.clear(detail);
        var a = ASSETS[s.asset];
        GT.append(detail, [
          GT.callout('good', '<p><b>Why this works:</b> ' + a.why + '</p>'),
          GT.section('How to do it', h('ol.steps', [
            h('li', a.where),
            h('li', { html: 'Add a new beneficiary and choose “charity” or “organization.” Enter the details exactly as shown in the card below.' }),
            GT.li('Choose the percentage and whether {{org}} is a primary or contingent beneficiary. Make sure all percentages add up to 100%.'),
            GT.li('Save a copy of the confirmation for your records and with your estate documents.'),
            h('li', { html: 'Let us know — email <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a> or use the button below — so we can thank you and welcome you to the ' + o.legacySociety + '.' })
          ])),
          GT.list(a.notes)
        ]);
      }
      var card = h('div.infocard', [h('b', 'Enter the beneficiary exactly like this'), h('span', 'Name: ' + o.name), h('span', 'Tax ID / EIN: ' + o.ein), h('span', 'Address: ' + o.address), h('span', 'Type: Charity / nonprofit organization (' + o.taxStatus + ')'), h('span', 'Relationship: None / Charity'), h('span', 'Contact: ' + o.contactEmail)]);
      GT.append(root, [
        GT.field('Which kind of account?', pick),
        card,
        h('div.actions', [GT.copyButton(function () { return o.name + '\nEIN: ' + o.ein + '\n' + o.address + '\n' + o.taxStatus; }, 'Copy beneficiary details')]),
        detail,
        GT.section('A tax-smart way to think about it', [
          h('table.table', [
            h('thead', h('tr', [h('th', 'Asset'), h('th', 'Tax if left to family'), h('th', 'Tax if left to {{org}}')])),
            h('tbody', [
              h('tr', [h('td', 'Traditional IRA / 401(k)'), h('td', 'Income tax on every dollar withdrawn, usually within 10 years'), h('td', 'None')]),
              h('tr', [h('td', 'Appreciated stock, real estate'), h('td', 'Usually none — basis “steps up” at death'), h('td', 'None')]),
              h('tr', [h('td', 'Cash, Roth accounts, life insurance'), h('td', 'None'), h('td', 'None')])
            ])
          ]),
          h('p.help', 'The pattern: leave {{org}} the assets family would pay income tax on, and leave family the assets that pass tax-free. Federal estate tax applies only above ' + money(t.estate.exemption) + ' per person in ' + t.taxYear + '; charitable bequests are fully deductible from it.')
        ]),
        GT.intentCTA(),
        GT.intentStatementSection(function () { return 'a beneficiary designation (' + ASSETS[s.asset].label + ')'; }),
        GT.advisorQuestions([
          'Which of my accounts is the most heavily taxed if it goes to my children, and would that be the better one to leave to charity?',
          'Are my beneficiary designations consistent with my will and trust? (Designations override the will.)',
          'Does my spouse need to consent to a charitable beneficiary on my employer plan?',
          'Should {{org}} be a primary beneficiary for a percentage, or a contingent beneficiary?'
        ]),
        GT.contactLine()
      ]);
      show();
    }
  });
})(window.TRPLGivingTools);

/* @tool Bequest Language Builder
 * Generates sample will/trust language a donor can hand to their attorney,
 * with an intent CTA. Mirrors the Foundation's published sample language. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money;

  GT.register('bequest', {
    title: 'Write your gift into your will',
    intro: 'A gift in your will or living trust costs nothing today, can be any size, and can be changed whenever life changes. Build sample language below and share it with your attorney.',
    disclaimerExtra: 'Sample language only. Your attorney should adapt it to your state’s law and your overall plan. The Foundation does not draft or review estate documents.',
    render: function (root) {
      var o = ORG(), t = T();
      var s = GT.state('bequest', { kind: 'pct', pct: 10, amount: 25000, asset: '', purpose: 'unrestricted', program: '', contingent: false, vehicle: 'will' }); this.getState = function () { return s; };
      var textOut = h('div.textout', { 'aria-live': 'polite' });
      var pctCtl = GT.numberInput({ min: 1, max: 100, value: s.pct, suffix: '%', onChange: function (v) { s.pct = v; gen(); } });
      var amtCtl = GT.moneyInput({ value: s.amount, onChange: function (v) { s.amount = v; gen(); } });
      var assetCtl = GT.numberInput({ value: s.asset, placeholder: 'e.g. 200 shares of XYZ stock; my cabin at …' }); assetCtl.input.type = 'text'; assetCtl.input.addEventListener('input', function () { s.asset = assetCtl.input.value; gen(); });
      var programCtl = GT.numberInput({ value: s.program, placeholder: 'e.g. education programs for students and teachers' }); programCtl.input.type = 'text'; programCtl.input.addEventListener('input', function () { s.program = programCtl.input.value; gen(); });
      var pctField = GT.field('Percentage', pctCtl, 'Percentages keep pace with your estate and are easy for family to understand. Many donors choose 5% or 10%.');
      var amtField = GT.field('Dollar amount', amtCtl);
      var assetField = GT.field('Describe the asset', assetCtl);
      var programField = GT.field('Which program or purpose?', programCtl, 'We add a clause that lets {{org}} redirect the gift if that purpose no longer exists — a small line that prevents big problems decades from now.');

      var ctl = {
        vehicle: GT.radios({ options: [['will', 'My will'], ['trust', 'My living trust']], value: s.vehicle, onChange: function (v) { s.vehicle = v; gen(); } }),
        kind: GT.radios({ stacked: true, options: [
          ['pct', '<b>A percentage of my estate</b> — scales with whatever I leave behind'],
          ['residue', '<b>All or part of what remains</b> after specific gifts and expenses (a “residuary” gift)'],
          ['amount', '<b>A specific dollar amount</b>'],
          ['asset', '<b>A specific asset</b> — securities, real estate, or other property']], value: s.kind, onChange: function (v) { s.kind = v; show(); gen(); } }),
        purpose: GT.radios({ stacked: true, options: [
          ['unrestricted', '<b>Wherever the need is greatest</b> — the most useful kind of gift (recommended)'],
          ['program', '<b>A specific program or purpose</b>']], value: s.purpose, onChange: function (v) { s.purpose = v; show(); gen(); } }),
        contingent: GT.checkbox('Make this a <b>contingent</b> gift — {{org}} receives it only if my named beneficiaries do not survive me', { value: s.contingent, onChange: function (v) { s.contingent = v; gen(); } })
      };
      function show() {
        pctField.style.display = s.kind === 'pct' || s.kind === 'residue' ? '' : 'none';
        amtField.style.display = s.kind === 'amount' ? '' : 'none';
        assetField.style.display = s.kind === 'asset' ? '' : 'none';
        programField.style.display = s.purpose === 'program' ? '' : 'none';
        pctField.querySelector('.trpl-label').textContent = s.kind === 'residue' ? 'Percentage of the residue' : 'Percentage of my estate';
      }
      function text() {
        var legal = o.name + ', a ' + o.taxStatus + ' organization, Federal Employer Identification Number ' + o.ein + ', located at ' + o.address + ', or its successor in interest,';
        var what;
        if (s.kind === 'pct') what = s.pct + ' percent (' + s.pct + '%) of my estate';
        else if (s.kind === 'residue') what = (s.pct >= 100 ? 'all' : s.pct + ' percent (' + s.pct + '%)') + ' of the rest, residue, and remainder of my estate';
        else if (s.kind === 'amount') what = 'the sum of ' + money(s.amount) + ' (' + words(s.amount) + ' dollars)';
        else what = (s.asset ? s.asset.trim() : '[describe the asset]');
        var verb = s.vehicle === 'trust' ? 'The Trustee shall distribute ' : 'I give, devise, and bequeath ';
        var opening = s.contingent ? 'If [name(s) of primary beneficiary] do(es) not survive me, ' + (s.vehicle === 'trust' ? 'the Trustee shall distribute ' : 'I give, devise, and bequeath ') : verb;
        var purpose = s.purpose === 'program' && s.program.trim()
          ? ' to be used for ' + s.program.trim() + '. If, in the judgment of the Board of Trustees of the Foundation, it becomes impossible or impractical to use this gift for that purpose, the Foundation may use it for a purpose that most closely reflects my intent.'
          : ' to be used for its general charitable purposes.';
        return opening + what + ' to ' + legal + purpose;
      }
      function words(n) { // small helper for the "(twenty-five thousand dollars)" convention
        n = Math.round(n); if (n <= 0) return 'zero';
        var ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
        var tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
        function sub(x) { var w = ''; if (x >= 100) { w += ones[Math.floor(x / 100)] + ' hundred'; x %= 100; if (x) w += ' '; } if (x >= 20) { w += tens[Math.floor(x / 10)]; if (x % 10) w += '-' + ones[x % 10]; } else if (x) w += ones[x]; return w; }
        var parts = [], scales = [['billion', 1e9], ['million', 1e6], ['thousand', 1e3]];
        scales.forEach(function (sc) { if (n >= sc[1]) { parts.push(sub(Math.floor(n / sc[1])) + ' ' + sc[0]); n %= sc[1]; } });
        if (n) parts.push(sub(n));
        return parts.join(' ');
      }
      function gen() { textOut.textContent = GT.brandify(text()); }

      GT.append(root, [
        h('div.grid.two', [
          GT.field('Where will the gift appear?', ctl.vehicle),
          GT.field('What kind of gift?', ctl.kind),
          pctField, amtField, assetField,
          GT.field('How should {{org}} use it?', ctl.purpose),
          programField
        ]),
        h('div', [ctl.contingent.el]),
        GT.section('Sample language for your attorney', [
          textOut,
          h('div.actions', [GT.copyButton(text, 'Copy language'), GT.button('Print', function () { window.print(); }, 'secondary')])
        ]),
        h('div.infocard', [h('b', 'The details your attorney will need'), h('span', 'Legal name: ' + o.name), h('span', 'Tax ID (EIN): ' + o.ein), h('span', 'Address: ' + o.address), h('span', 'Status: ' + o.taxStatus)]),
        GT.callout('info', '<p><b>Three things worth knowing.</b> A gift in your will is fully deductible from your taxable estate. It is revocable — you can change it at any time. And you don’t need a new will to add it: a short amendment (a “codicil”) usually does the job.</p>'),
        (o.features && o.features.ndCredit) ? GT.callout('info', '<p><b>If your estate will be settled in North Dakota:</b> estates are among the entities that can claim the state’s 40% endowment credit (up to ' + money(t.ndCredit.maxBusiness) + ') for a gift to {{org}}’s endowment made from estate assets. It offsets North Dakota income tax the estate owes during administration, so it is worth a sentence in your will directing the gift to the <b>endowment</b> and a note to your executor to raise it with the estate’s preparer. Your attorney can confirm whether it applies to your plan. <a href="' + GT.toolUrl('ndcredit') + '?ndcredit.who=business&ndcredit.entity=estate" target="_blank" rel="noopener">See the credit for estates</a>.</p>') : null,
        GT.intentCTA(),
        GT.intentStatementSection(function () { return s.vehicle === 'trust' ? 'a provision in my/our living trust' : 'a bequest in my/our will'; }, text),
        GT.advisorQuestions([
          'Should this be a percentage, a fixed amount, or a share of the residue, given the rest of my plan?',
          'Would leaving retirement-account assets to {{org}} and other assets to family reduce the taxes my heirs pay?',
          'Do I need a new will, or can we add this with a codicil or trust amendment?',
          'Is my estate likely to owe state estate or inheritance tax where I live?',
          (o.features && o.features.ndCredit) ? 'If my estate is administered in North Dakota, could it claim the 40% endowment credit for this gift, and how should the will be worded so it can?' : null
        ]),
        GT.contactLine()
      ]);
      show(); gen();
    }
  });
})(window.TRPLGivingTools);

/* @tool Bunching & Standard Deduction Comparison
 * Compares giving the same amount every year with "bunching" several years
 * of gifts into one (usually through a donor-advised fund). */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  GT.register('bunching', {
    title: 'Should you bunch your gifts?',
    intro: 'Most households take the standard deduction, so their charitable gifts earn no federal deduction at all. Combining two or three years of giving into one year — often through a donor-advised fund — can change that. Compare both approaches.',
    disclaimerExtra: 'Federal income tax only. Assumes cash gifts to public charities and that your other deductions stay flat. The non-itemizer deduction does not apply to gifts to donor-advised funds.',
    render: function (root) {
      var t = T(), o = ORG();
      var s = GT.state('bunching', { status: 'mfj', over65: 0, agi: 180000, rate: '0.24', giving: 12000, salt: 14000, mortgage: 9000, other: 0, years: 3 });
      var out = h('div.section');
      var ctl = {
        status: GT.select({ options: GT.FILING, value: s.status, onChange: function (v) { s.status = v; calc(); } }),
        over65: GT.select({ options: [['0', 'None'], ['1', 'One'], ['2', 'Both spouses']], value: '0', onChange: function (v) { s.over65 = +v; calc(); } }),
        agi: GT.moneyInput({ value: s.agi, onChange: function (v) { s.agi = v; calc(); } }),
        rate: GT.select({ options: GT.BRACKETS(), value: s.rate, onChange: function (v) { s.rate = v; calc(); } }),
        giving: GT.moneyInput({ value: s.giving, onChange: function (v) { s.giving = v; calc(); } }),
        salt: GT.moneyInput({ value: s.salt, onChange: function (v) { s.salt = v; calc(); } }),
        mortgage: GT.moneyInput({ value: s.mortgage, onChange: function (v) { s.mortgage = v; calc(); } }),
        other: GT.moneyInput({ value: s.other, onChange: function (v) { s.other = v; calc(); } }),
        years: GT.radios({ options: [['2', 'Two years'], ['3', 'Three years']], value: '3', onChange: function (v) { s.years = +v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      GT.append(root, [
        h('div.grid', [
          GT.field('Filing status', ctl.status),
          GT.field('Household members age 65 or older', ctl.over65, 'Adds to the standard deduction.'),
          GT.field('Approximate adjusted gross income', ctl.agi),
          GT.field('Your federal tax bracket', ctl.rate),
          GT.field('Charitable gifts you make in a typical year', ctl.giving),
          GT.field('State and local taxes you pay per year', ctl.salt, 'Income or sales tax plus property tax. Capped at ' + money(t.salt.cap[s.status]) + ' in ' + t.taxYear + ' (phasing down above ' + money(t.salt.phaseStart.mfj) + ' of income).'),
          GT.field('Mortgage interest per year', ctl.mortgage),
          GT.field('Other itemized deductions per year', ctl.other, 'Medical expenses above 7.5% of AGI, etc. Usually zero.'),
          GT.field('Bunch how many years of giving into one?', ctl.years)
        ]),
        out
      ]);

      function calc() {
        GT.clear(out);
        var r = parseFloat(s.rate), dr = GT.deductionRate(r), N = s.years;
        var std = GT.stdDeduction(s.status, s.over65);
        var salt = GT.saltAllowed(s.salt, s.status, s.agi);
        var base = salt + s.mortgage + s.other;              // non-charitable itemized
        var floor = t.charitable.itemizerFloorPct * s.agi;
        var ni = GT.nonItemizerDeduction(s.giving, s.status);

        // Every-year plan
        var itemEach = base + Math.max(0, s.giving - floor);
        var eachYear = Math.max(std + ni, itemEach);        // if standard, add the non-itemizer charitable deduction
        var eachItemizes = itemEach > std + ni;
        var totalEach = eachYear * N;

        // Bunched plan: year 1 gets N years of gifts; other years nothing charitable
        var itemBunch = base + Math.max(0, s.giving * N - floor);
        var niBunch = GT.nonItemizerDeduction(s.giving * N, s.status);
        var year1 = Math.max(std + niBunch, itemBunch), bunchItemizes = itemBunch > std + niBunch;
        var otherYears = Math.max(std, base);
        var totalBunch = year1 + otherYears * (N - 1);
        var extraDed = totalBunch - totalEach;
        var savings = extraDed * (eachItemizes || bunchItemizes ? dr : r);

        GT.append(out, [
          h('div.stats', [
            GT.stat('Deductions over ' + N + ' years — give every year', money(totalEach), eachItemizes ? 'You itemize each year.' : 'You take the standard deduction (' + money(std) + ') plus the ' + money(ni) + ' non-itemizer charitable deduction.', 'muted'),
            GT.stat('Deductions over ' + N + ' years — bunched', money(totalBunch), bunchItemizes ? 'Itemize in year one (' + money(year1) + '), standard deduction after.' : 'Even bunched, your itemized total stays below the standard deduction.', bunchItemizes ? 'good' : 'muted'),
            GT.stat('Estimated federal tax saved by bunching', money(Math.max(0, savings)), savings > 0 ? 'About ' + pct(savings / (s.giving * N), 1) + ' of the ' + money(s.giving * N) + ' you give either way.' : 'Bunching doesn’t help at these numbers.', savings > 0 ? 'highlight' : 'muted')
          ]),
          GT.bars([{ label: 'Give every year', value: totalEach, tone: 'muted' }, { label: 'Bunch ' + N + ' years', value: totalBunch, tone: 'good' }]),
          h('table.table', [
            h('thead', h('tr', [h('th', 'Year'), h('th.num', 'Give every year'), h('th.num', 'Bunched')])),
            h('tbody', Array.apply(null, Array(N)).map(function (_, i) {
              return h('tr', [h('td', 'Year ' + (i + 1)), h('td.num', money(eachYear) + (eachItemizes ? ' (itemized)' : ' (standard)')), h('td.num', money(i === 0 ? year1 : otherYears) + (i === 0 && bunchItemizes ? ' (itemized)' : ' (standard)'))]);
            }))
          ]),
          savings > 0 ? GT.callout('good', '<p><b>How people do this:</b> open a donor-advised fund, contribute ' + money(s.giving * N) + ' in one year (appreciated stock works especially well), take the deduction that year, and then recommend grants to {{org}} every year as usual. Your giving stays steady; only the tax timing changes.</p>') : GT.callout('info', '<p>With these numbers the standard deduction is already the better deal. You still receive the ' + money(t.charitable.nonItemizer[s.status]) + ' non-itemizer deduction for cash gifts each year — and gifts of appreciated stock or a QCD from an IRA can deliver tax benefits that don’t depend on itemizing.</p>'),
          GT.callout('info', 'New for ' + t.taxYear + ': itemizers may deduct only the portion of charitable gifts above <b>½% of AGI</b> (' + money(floor) + ' for you), and for those in the 37% bracket each deductible dollar is worth at most 35¢. Bunching also helps by paying that floor once instead of every year.'),
          h('div.actions', [GT.linkBtn('Donor-advised fund giving', o.urls.daf, 'primary'), GT.linkBtn('Stock gift calculator', GT.toolUrl('stock'), 'secondary'), GT.linkBtn('Give now', o.urls.donate, 'secondary')]),
          GT.advisorQuestions([
            'Given my other deductions, in which year should I concentrate my charitable gifts?',
            'Would funding a donor-advised fund with appreciated stock make the bunched year even more efficient?',
            'How does the ½%-of-AGI floor and the 35% cap change the math for me?',
            'Does my state follow the federal standard deduction, or would bunching affect my state return differently?'
          ]),
          GT.contactLine()
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Donor-Advised Fund Grant Guide
 * Sponsor-specific steps for recommending a grant, a copyable grant
 * recommendation, and a DAF vs. direct-gift decision helper. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money;

  GT.register('daf', {
    title: 'Give from your donor-advised fund',
    intro: 'Already have a donor-advised fund? A grant to {{org}} takes a few minutes. Pick your sponsor for steps, or use the helper to decide whether a DAF makes sense for you.',
    disclaimerExtra: 'Grants from a donor-advised fund cannot be used to pay for membership benefits, event tickets, or anything of value to you. You already received your deduction when you funded the DAF, so a grant is not deductible again.',
    render: function (root) {
      var o = ORG(), t = T();
      var SPONSORS = [
        ['fidelity', 'Fidelity Charitable', 'https://www.fidelitycharitable.org/'],
        ['schwab', 'DAFgiving360 (formerly Schwab Charitable)', 'https://www.dafgiving360.org/'],
        ['vanguard', 'Vanguard Charitable', 'https://www.vanguardcharitable.org/'],
        ['npt', 'National Philanthropic Trust', 'https://www.nptrust.org/'],
        ['ndcf', 'North Dakota Community Foundation', 'https://www.ndcf.net/'],
        ['community', 'Another community foundation'],
        ['other', 'Another sponsor']
      ];
      var s = GT.state('daf', { sponsor: 'fidelity', amount: 1000, purpose: 'general', recurring: false, hItemize: 'no', hAsset: 'stock', hHorizon: 'multi' }); this.getState = function () { return s; };
      var steps = h('div.section'), rec = h('div.textout');
      var sp = GT.select({ options: SPONSORS.map(function (x) { return [x[0], x[1]]; }), value: s.sponsor, onChange: function (v) { s.sponsor = v; show(); } });
      var amt = GT.moneyInput({ value: s.amount, onChange: function (v) { s.amount = v; gen(); } });
      var purpose = GT.radios({ options: [['general', 'Where needed most'], ['heritage', 'In honor / memory of someone'], ['program', 'A specific program']], value: s.purpose, onChange: function (v) { s.purpose = v; gen(); } });
      var recurring = GT.checkbox('Make this a recurring grant (annual or monthly)', { value: s.recurring, onChange: function (v) { s.recurring = v; gen(); } });
      var honoree = GT.numberInput({ value: '', placeholder: 'Name of honoree or program' }); honoree.input.type = 'text'; honoree.input.addEventListener('input', gen);

      function show() {
        GT.clear(steps);
        var spn = SPONSORS.filter(function (x) { return x[0] === s.sponsor; })[0];
        GT.append(steps, [
          h('ol.steps', [
            h('li', { html: spn[2] ? 'Log in at <a href="' + spn[2] + '" target="_blank" rel="noopener">' + spn[1] + '</a> and choose “Grant” or “Recommend a grant.”' : 'Log in to your sponsor’s donor portal and choose “Recommend a grant.”' }),
            h('li', { html: 'Search for <b>' + o.name + '</b>. If several results appear, match the EIN <b>' + o.ein + '</b> and the ' + o.city + ', ' + o.state + ' address.' }),
            GT.li('Enter the amount and any purpose or honoree in the memo (copy the text below). Choose whether to share your name and address — please do, so we can thank you.'),
            h('li', { html: 'Submit. Most sponsors send the check or ACH within one to two weeks. Email <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a> if you would like us to confirm receipt.' })
          ])
        ]);
      }
      function recText() {
        var memo = s.purpose === 'general' ? 'For {{org}}’s general charitable purposes.' : s.purpose === 'heritage' ? 'In honor of ' + (honoree.input.value || '[name]') + '.' : 'For ' + (honoree.input.value || '[program]') + ', or where the need is greatest if that program is fully funded.';
        return 'Grant recommendation\nRecipient: ' + o.name + '\nEIN: ' + o.ein + '\nAddress: ' + o.address + '\nAmount: ' + money(s.amount) + (s.recurring ? ' (recurring)' : '') + '\nPurpose: ' + memo + '\nDonor acknowledgment: please share my name and address with the recipient.';
      }
      function gen() { rec.textContent = GT.brandify(recText()); }

      // DAF vs direct helper
      var helperOut = h('div.section');
      var hs = { itemize: s.hItemize, asset: s.hAsset, horizon: s.hHorizon };
      var hi = GT.radios({ options: [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']], value: hs.itemize, onChange: function (v) { hs.itemize = s.hItemize = v; helper(); } });
      var ha = GT.radios({ options: [['cash', 'Cash'], ['stock', 'Appreciated stock'], ['ira', 'IRA (age 70½+)']], value: hs.asset, onChange: function (v) { hs.asset = s.hAsset = v; helper(); } });
      var hh = GT.radios({ options: [['once', 'Give once, now'], ['multi', 'Give over several years']], value: hs.horizon, onChange: function (v) { hs.horizon = s.hHorizon = v; helper(); } });
      function helper() {
        GT.clear(helperOut);
        var msg, tone = 'info';
        if (hs.asset === 'ira') { msg = '<b>Skip the DAF.</b> Qualified charitable distributions from an IRA cannot go to a donor-advised fund — send the QCD straight to {{org}} instead. It keeps the amount out of your income entirely.'; tone = 'warn'; }
        else if (hs.horizon === 'once' && hs.itemize !== 'no') { msg = '<b>Give directly.</b> For a one-time gift while itemizing, a direct gift to {{org}} is simplest and equally deductible' + (hs.asset === 'stock' ? ' — transfer the shares to {{org}} and skip the middle step.' : '.'); }
        else if (hs.horizon === 'once' && hs.itemize === 'no') { msg = '<b>Give directly</b> — and note that in ' + t.taxYear + ' non-itemizers may deduct up to ' + money(t.charitable.nonItemizer.single) + ' (' + money(t.charitable.nonItemizer.mfj) + ' joint) of <i>cash</i> gifts made directly to charities. That deduction does not apply to DAF contributions.'; }
        else if (hs.itemize === 'no' || hs.itemize === 'unsure') { msg = '<b>A DAF may help.</b> Fund it with several years of giving' + (hs.asset === 'stock' ? ' in appreciated stock' : '') + ' in one year so you can itemize that year (“bunching”), then grant to {{org}} annually. Compare the numbers with the bunching calculator.'; tone = 'good'; }
        else { msg = '<b>Either works.</b> You itemize and plan to give over time. A DAF adds convenience (one tax receipt, easy stock gifts, grants on your schedule) at the cost of sponsor fees and a step between you and {{org}}. Direct gifts each year are just as deductible and let {{org}} put your gift to work immediately.'; }
        GT.append(helperOut, [GT.callout(tone, '<p>' + msg + '</p>'), h('div.actions', [hs.asset === 'ira' ? GT.linkBtn('IRA giving calculator', GT.toolUrl('qcd'), 'primary') : (hs.itemize === 'no' && hs.horizon === 'multi') ? GT.linkBtn('Bunching calculator', GT.toolUrl('bunching'), 'primary') : GT.linkBtn('Give now', o.urls.donate, 'primary'), hs.asset === 'stock' ? GT.linkBtn('Stock gift calculator', GT.toolUrl('stock'), 'secondary') : null])]);
      }

      GT.append(root, [
        GT.section('Recommend a grant', [
          h('div.grid', [GT.field('Your fund sponsor', sp), GT.field('Grant amount', amt), GT.field('Purpose', purpose), GT.field('Honoree or program (optional)', honoree)]),
          h('div', [recurring.el]),
          steps,
          rec,
          h('div.actions', [GT.copyButton(recText, 'Copy grant details'), GT.linkBtn('Donor-advised fund page', o.urls.daf, 'secondary')])
        ]),
        GT.section('Should you use a DAF at all?', [
          h('div.grid', [GT.field('Do you itemize?', hi), GT.field('What would you give?', ha), GT.field('Timing', hh)]),
          helperOut
        ]),
        GT.callout('info', '<p><b>Two more DAF ideas.</b> Name {{org}} as a <b>successor beneficiary</b> of your fund so your giving continues. ' + (o.communityFoundation ? 'And if you keep a DAF at a community foundation such as the ' + o.communityFoundation + ', ask about recurring grants — set once, delivered every year.' : '') + '</p>'),
        GT.advisorQuestions([
          'Should I fund my DAF with appreciated securities rather than cash?',
          'How much should I contribute this year to make itemizing worthwhile?',
          'What are my sponsor’s fees and minimum grant size, and are there better options?',
          'Should {{org}} be named as a successor beneficiary of my fund?'
        ]),
        GT.contactLine()
      ]);
      show(); gen(); helper();
    }
  });
})(window.TRPLGivingTools);

/* @tool Year-End Giving Deadlines
 * Tells a donor, for the gift type they choose, when to start so the gift
 * counts in the current tax year — and what "counts" means for each type. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG;

  var TYPES = {
    online: { label: 'Credit card or online gift', lead: 0, rule: 'A credit-card gift counts on the date the charge is made — even if you pay the card bill next year. Online gifts made before midnight on December 31 (your local time) count for this year.', steps: ['Give online any time through December 31.', 'Save the emailed receipt; {{org}}’s year-end summary follows in January.'] },
    check: { label: 'Check by mail', lead: 3, rule: 'A mailed check counts on the postmark date (the “mailbox rule”), as long as the check clears in the ordinary course. Hand-delivered checks count when delivered.', steps: ['Mail by December 31 with a clear postmark; consider sending it certified late in the month.', 'Write the purpose (e.g., “endowment”) in the memo line.', 'Keep a copy of the check and the postmark receipt.'] },
    stock: { label: 'Stock or mutual fund shares', lead: 14, rule: 'A gift of securities counts on the date the shares arrive in {{org}}’s brokerage account — not the date you ask for the transfer. Mutual fund transfers can take two to four weeks.', steps: ['Send your broker the transfer instructions at least two weeks before year-end (three to four for mutual funds).', 'Email {{org}} so it can watch for the shares and value them on arrival.', 'Your deduction is the average of the high and low price on the day the shares arrive.'] },
    qcd: { label: 'IRA qualified charitable distribution', lead: 21, rule: 'A QCD counts when the funds leave your IRA and reach the charity. If your custodian issues you a checkbook for the IRA, the check must clear by December 31 — so mail those by mid-December.', steps: ['Request the distribution from your custodian by early December; many have year-end cutoffs.', 'Ask that the check be payable to {{org}} and sent directly, or to you for forwarding.', 'Tell {{org}} it is coming — custodian checks often arrive with no donor name.'] },
    daf: { label: 'Donor-advised fund grant', lead: 0, rule: 'Your deduction happened when you funded the DAF, so a grant recommendation has no tax deadline for you. Sponsors do have year-end cutoffs for processing, and {{org}} appreciates receiving grants before year-end for budgeting.', steps: ['Recommend the grant by your sponsor’s published cutoff (often mid-December).', 'Contributions *to* your DAF follow the rules for the asset you contribute (cash, check, or stock above).'] },
    dafFund: { label: 'Contribution to your donor-advised fund', lead: 10, rule: 'Contributions to a DAF are deductible when the sponsor receives them. Cash and wire gifts are quick; securities and complex assets need lead time, and most sponsors publish December cutoffs for each asset type.', steps: ['Check your sponsor’s year-end deadline calendar.', 'Initiate securities transfers at least two weeks early.'] },
    wire: { label: 'Wire or ACH transfer', lead: 3, rule: 'A wire counts when received by {{org}}’s bank. Domestic wires usually settle the same business day; ACH can take two to three business days.', steps: ['Request {{org}}’s wire instructions from ' + ORG().contactEmail + '.', 'Send by December 29 to allow for bank processing.'] },
    property: { label: 'Real estate, business interests, or other property', lead: 60, rule: 'Property gifts count when title transfers. They require a qualified appraisal (for deductions over $5,000), {{org}}’s acceptance review, and often environmental or title work.', steps: ['Start the conversation with {{org}} at least two months before year-end.', 'Line up a qualified appraiser; the appraisal can be dated no earlier than 60 days before the gift.', 'Expect to file Form 8283 Section B with the appraiser’s and {{org}}’s signatures.'] },
    endowment: { label: 'Endowment gift for the North Dakota tax credit', lead: 14, rule: 'The gift must be completed in the tax year you claim the credit, by the rules above for whatever asset you give, and {{org}} must issue its qualification letter for your Schedule ND-1QEC.', steps: ['Designate the gift for the endowment when you give.', 'Request the qualification letter from {{org}}.', 'If giving stock or by QCD, follow those lead times.'] }
  };

  GT.register('deadlines', {
    yearSwitch: false,   // calendar-year or no tax figures; no tax-year switch
    title: 'When to give so it counts this year',
    intro: 'Year-end gifts count only if they are complete in time — and “complete” means something different for a check, a stock transfer, and an IRA distribution. Pick your gift type to see the rule and a start-by date.',
    disclaimerExtra: 'Lead times are practical estimates; custodians, brokers, and fund sponsors set their own cutoffs, which are usually published in early December.',
    render: function (root) {
      var o = ORG(), t = T();
      var s = GT.state('deadlines', { type: 'stock' }); this.getState = function () { return s; };
      var out = h('div.section');
      var ctl = { type: GT.radios({ stacked: true, options: Object.keys(TYPES).filter(function (k) { return k !== 'endowment' || (o.features && o.features.ndCredit); }).map(function (k) { return [k, TYPES[k].label]; }), value: s.type, onChange: function (v) { s.type = v; calc(); } }) };
      GT.applyState(ctl, s);
      GT.append(root, [GT.field('What are you giving?', ctl.type), out]);
      function fmt(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
      function calc() {
        GT.clear(out);
        var ty = TYPES[s.type], now = new Date(), year = now.getFullYear();
        var yearEnd = new Date(year, 11, 31), startBy = new Date(yearEnd); startBy.setDate(startBy.getDate() - ty.lead);
        // Dec 31 falls on a weekend some years: brokers and banks are closed
        var dow = yearEnd.getDay(), lastBiz = new Date(yearEnd); if (dow === 6) lastBiz.setDate(30); if (dow === 0) lastBiz.setDate(29);
        var daysLeft = Math.ceil((startBy - now) / 864e5);
        var late = daysLeft < 0, tight = daysLeft >= 0 && daysLeft <= 7;
        GT.append(out, [
          h('div.stats', [
            GT.stat('Start by', ty.lead ? fmt(startBy) : 'December 31', ty.lead ? 'About ' + ty.lead + ' days before year-end.' : 'No lead time needed.', late ? 'highlight' : 'good'),
            GT.stat('Last business day of ' + year, fmt(lastBiz), 'Banks and brokers are closed on weekends and January 1.', 'muted'),
            GT.stat(late ? 'Days past the start-by date' : 'Days until the start-by date', String(Math.abs(daysLeft)), late ? 'It may still be possible — call your custodian or broker today and tell {{org}}.' : tight ? 'Act this week.' : 'Comfortable, if you start on time.', late ? 'highlight' : tight ? 'highlight' : 'muted')
          ]),
          GT.callout('info', '<p><b>When it counts:</b> ' + ty.rule + '</p>'),
          GT.section('What to do', h('ol.steps', ty.steps.map(function (x) { return GT.li(x.replace(/\*([^*]+)\*/g, '<i>$1</i>')); }))),
          late ? GT.callout('warn', 'If the gift cannot be completed by December 31, it will count for <b>' + (year + 1) + '</b> — still a wonderful gift, just a different tax year. A credit-card gift or DAF grant can be made instantly if timing matters.') : null,
          s.type === 'stock' ? GT.callout('good', 'Tip: most brokers process electronic (DTC) transfers of listed stocks in one to three business days when the instructions are complete. The two-week cushion is for mutual funds, paper certificates, and the December rush.') : null,
          h('div.actions', [GT.linkBtn('Give now', o.urls.donate, 'primary'), s.type === 'stock' ? GT.linkBtn('Stock gift calculator', GT.toolUrl('stock'), 'secondary') : null, s.type === 'qcd' ? GT.linkBtn('IRA giving calculator', GT.toolUrl('qcd'), 'secondary') : null, s.type === 'endowment' ? GT.linkBtn('ND tax credit calculator', GT.toolUrl('ndcredit'), 'secondary') : null, GT.linkBtn('Email the giving team', 'mailto:' + o.contactEmail, 'secondary')]),
          GT.advisorQuestions(['Which tax year do I want this gift to fall in, given my income this year and next?', 'Does my custodian, broker, or fund sponsor have a published year-end cutoff for this kind of transfer?', 'Should part of this gift wait until January to bunch with next year’s giving?']),
          GT.contactLine()
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Endowment Sizing Calculator
 * Sizes a permanent (perpetual) endowment from a draw rate, or a spend-down
 * fund paid out over a chosen number of years. Works from either side: the
 * program's annual cost (how big must the fund be?) or the gift (how much
 * support does it provide?). Draw rate and spend-down assumptions come from
 * config.endowment and can be changed by the donor. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG, T = GT.T, money = GT.money, pct = GT.pct;

  GT.register('endowment', {
    title: 'Size an endowment',
    intro: 'An endowment turns one gift into support that lasts. Start with what a program costs each year, or with the gift you have in mind, and see how large a permanent endowment — or a fund spent over a set number of years — would need to be.',
    disclaimerExtra: 'These figures are illustrations, not projections. Investment returns vary, an endowment’s payout can shrink in down markets, and the actual draw follows {{org}}’s board-approved spending policy. This tool does not estimate a tax deduction; the other giving tools can help with that.',
    render: function (root) {
      var o = ORG(), cfg = o.endowment || { drawRate: 0.04, spendDownReturn: 0.04, costGrowth: 0.03 };
      var s = GT.state('endowment', { type: 'perpetual', solve: 'cost', cost: 50000, gift: 1000000, years: 10, draw: cfg.drawRate, ret: cfg.spendDownReturn, grow: cfg.costGrowth });
      this.getState = function () { return s; };
      var out = h('div.section');
      var ctl = {
        type: GT.radios({ stacked: true, aria: 'Kind of fund', value: s.type, options: [
          ['perpetual', '<b>Permanent endowment</b> — invested for good; a set share is paid out every year'],
          ['spenddown', '<b>Spend-down fund</b> — supports the program for a set number of years, then is fully used']
        ], onChange: function (v) { s.type = v; show(); calc(); } }),
        solve: GT.radios({ aria: 'Start from', value: s.solve, options: [
          ['cost', 'What the program costs each year'],
          ['gift', 'The gift I have in mind']
        ], onChange: function (v) { s.solve = v; show(); calc(); } }),
        cost: GT.moneyInput({ value: s.cost, onChange: function (v) { s.cost = v; calc(); } }),
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        years: GT.numberInput({ value: s.years, min: 1, max: 50, suffix: 'years', onChange: function (v) { s.years = v; calc(); } }),
        draw: GT.percentInput({ value: s.draw, min: 0.5, max: 10, step: 0.25, onChange: function (v) { s.draw = v; calc(); } }),
        ret: GT.percentInput({ value: s.ret, min: 0, max: 15, step: 0.25, onChange: function (v) { s.ret = v; calc(); } }),
        grow: GT.percentInput({ value: s.grow, min: 0, max: 10, step: 0.25, onChange: function (v) { s.grow = v; calc(); } })
      };
      GT.applyState(ctl, s);

      var costField = GT.field('Annual program cost', ctl.cost, 'What the program costs each year in today’s dollars — a scholarship, a lecture series, a staff position, a school field-trip fund.');
      var giftField = GT.field('Gift amount', ctl.gift, 'Cash, stock, a retirement account, or a gift in your will can all fund an endowment.');
      var yearChips = h('div.radios', [5, 10, 15, 20, 25].map(function (n) { return GT.button(n + ' years', function () { s.years = n; ctl.years.set(n); calc(); }, 'secondary'); }));
      var yearsField = h('div.field', [GT.field('How many years should it support the program?', ctl.years), yearChips]);
      var drawField = GT.field('Annual draw', ctl.draw, 'The share of the fund paid out each year. ' + pct(cfg.drawRate) + ' is the planning figure; the actual rate follows {{org}}’s spending policy.');
      var retField = GT.field('What the unspent balance earns', ctl.ret, 'A yearly average. Money needed soon is usually invested conservatively.');
      var growField = GT.field('How fast program costs rise', ctl.grow, 'Raises each year’s payout so the program keeps pace with rising costs. Use 0% for a flat amount.');

      GT.append(root, [
        h('div.grid.two', [GT.field('What kind of fund?', ctl.type), GT.field('Start from', ctl.solve)]),
        h('div.grid.two', [costField, giftField, yearsField]),
        GT.section('Assumptions you can change', h('div.grid', [drawField, retField, growField])),
        out
      ]);
      function vis(el, on) { el.style.display = on ? '' : 'none'; }
      function show() {
        var sd = s.type === 'spenddown';
        vis(costField, s.solve === 'cost'); vis(giftField, s.solve === 'gift');
        vis(yearsField, sd); vis(drawField, !sd); vis(retField, sd); vis(growField, sd);
      }

      function calc() {
        GT.clear(out);
        var sd = s.type === 'spenddown', byCost = s.solve === 'cost';
        var d = Math.max(0.005, s.draw || 0), N = GT.clamp(Math.round(s.years || 1), 1, 50), r = s.ret || 0, g = s.grow || 0;
        var F = GT.spendDownFactor(N, r, g);
        var base = byCost ? Math.max(0, s.cost) : Math.max(0, s.gift);
        if (!base) { GT.append(out, GT.callout('info', '<p>Enter ' + (byCost ? 'the program’s annual cost' : 'a gift amount') + ' to see the results.</p>')); return; }

        // Both ways, so the comparison is always available
        var permGift = byCost ? base / d : base, permPay = permGift * d;
        var sdGift = byCost ? base * F : base, sdRows = GT.spendDownSchedule(sdGift, N, r, g);
        var sdFirst = sdRows[0].payout, sdLast = sdRows[N - 1].payout;
        var sdTotal = sdRows.reduce(function (a, x) { return a + x.payout; }, 0);
        var growthNote = g > 0 ? ', rising ' + pct(g) + ' a year,' : '';

        var main;
        if (!sd) {
          main = byCost ? [
            GT.stat('Endowment needed', money(permGift), 'At a ' + pct(d) + ' draw, this pays about ' + money(permPay) + ' a year.', 'highlight'),
            GT.stat('Annual support', money(permPay), 'Every year the fund is invested.', 'good'),
            GT.stat('Support over 25 years', money(permPay * 25), 'At the first-year payout. Growth in the fund could raise it.', 'muted')
          ] : [
            GT.stat('Annual support', money(permPay), 'A ' + pct(d) + ' draw on a ' + money(permGift) + ' endowment — about ' + money(permPay / 12) + ' a month.', 'highlight'),
            GT.stat('Support over 25 years', money(permPay * 25), 'At the first-year payout. Growth in the fund could raise it.', 'good'),
            GT.stat('Stays invested', money(permGift), 'The gift itself is never spent.', 'muted')
          ];
        } else {
          main = byCost ? [
            GT.stat('Fund needed', money(sdGift), 'Pays ' + money(base) + ' in year one' + growthNote + ' for ' + N + (N === 1 ? ' year.' : ' years.'), 'highlight'),
            GT.stat('Total paid to the program', money(sdTotal), N > 1 ? 'Year ' + N + ' payout: ' + money(sdLast) + '.' : null, 'good'),
            GT.stat('With no earnings and flat costs', money(base * N), 'Simply ' + money(base) + ' × ' + N + '.', 'muted')
          ] : [
            GT.stat('First-year support', money(sdFirst), (g > 0 ? 'Rising ' + pct(g) + ' a year to ' + money(sdLast) + ' in year ' + N + '.' : 'The same each year for ' + N + (N === 1 ? ' year.' : ' years.')), 'highlight'),
            GT.stat('Total paid to the program', money(sdTotal), sdTotal > base ? 'Includes about ' + money(sdTotal - base) + ' of investment earnings.' : null, 'good'),
            GT.stat('How long it lasts', N + (N === 1 ? ' year' : ' years'), 'The fund reaches zero with the last payout.', 'muted')
          ];
        }

        var explain = !sd
          ? '<p><b>How a permanent endowment works.</b> The gift stays invested and ' + pct(d) + ' is paid out each year — so every ' + money(1000) + ' a year of support takes about ' + money(1000 / d) + ' of endowment. Keeping the draw modest leaves room for the fund to grow, so its support can keep pace with rising costs over time. That growth isn’t guaranteed: in down markets the payout can shrink.</p>'
          : '<p><b>How a spend-down fund works.</b> The first payout is made right away; the rest stays invested at ' + pct(r) + ' a year and is paid out' + (g > 0 ? ' in amounts rising ' + pct(g) + ' a year' : '') + ' until the fund reaches zero after year ' + N + '. If returns come in lower than assumed, the money runs out sooner or the later payouts shrink.</p>';

        var schedule = null;
        if (sd) {
          schedule = h('details.schedule', [h('summary', 'Year-by-year schedule'), h('div.tablewrap', [h('table.table', [
            h('thead', [h('tr', [h('th', 'Year'), h('th.num', 'Starting balance'), h('th.num', 'Paid to the program'), h('th.num', 'Earnings'), h('th.num', 'Ending balance')])]),
            h('tbody', sdRows.map(function (x) {
              return h('tr', [h('td', String(x.year)), h('td.num', money(x.start)), h('td.num', money(x.payout)), h('td.num', money(x.earnings)), h('td.num', money(x.end))]);
            }))
          ])])]);
        }

        var cmpTitle = byCost ? 'Gift needed for ' + money(base) + ' a year' : 'Yearly support from a ' + money(base) + ' gift';
        var cmp = GT.section('Permanent or spend-down?', [
          h('p.help', cmpTitle + (byCost ? '' : ' (first year)') + ':'),
          GT.bars(byCost ? [
            { label: 'Permanent, ' + pct(d) + ' draw', value: permGift, tone: sd ? 'muted' : 'highlight' },
            { label: 'Spend-down, ' + N + ' yrs', value: sdGift, tone: sd ? 'highlight' : 'muted' }
          ] : [
            { label: 'Permanent, ' + pct(d) + ' draw', value: permPay, tone: sd ? 'muted' : 'highlight' },
            { label: 'Spend-down, ' + N + ' yrs', value: sdFirst, tone: sd ? 'highlight' : 'muted' }
          ]),
          h('p.help', { html: byCost
            ? 'A spend-down fund needs a smaller gift and puts all of it to work within ' + N + (N === 1 ? ' year' : ' years') + '. A permanent endowment asks for more up front but never runs out.'
            : 'A spend-down fund pays more each year and puts the full gift to work within ' + N + (N === 1 ? ' year' : ' years') + '. At ' + money(permPay) + ' a year, a permanent endowment pays out the same ' + money(sdTotal) + ' in about ' + Math.ceil(sdTotal / permPay) + ' years — and keeps going.' })
        ]);

        var nd = null;
        if (o.features && o.features.ndCredit && T().ndCredit) {
          var ndRate = pct(T().ndCredit.rate, 0), fund = o.ndEndowment && o.ndEndowment.fundName;
          nd = !sd
            ? GT.callout('good', '<p><b>North Dakota taxpayers:</b> a gift to a permanent endowment may also earn the state’s ' + ndRate + ' charitable giving tax credit' + (fund && o.ndEndowment.confirmed ? ' when it goes to the ' + fund + '.' : ' — ask the giving team to confirm the gift goes to a qualified endowment fund.') + ' <a href="' + GT.toolUrl('ndcredit') + '" target="_blank" rel="noopener">See what the credit is worth</a>.</p>')
            : GT.callout('info', '<p><b>North Dakota taxpayers:</b> the state’s ' + ndRate + ' charitable giving tax credit applies only to permanent endowments that spend earnings, not principal. A spend-down fund would not qualify; a permanent endowment might. <a href="' + GT.toolUrl('ndcredit') + '" target="_blank" rel="noopener">Compare with the credit calculator</a>.</p>');
        }

        var qs = [
          'What is {{org}}’s endowment spending policy, and is the draw figured on the current balance or an average of several years?',
          'Is there a minimum to create a named endowment or fund, and can it be built with a pledge over several years or completed through a gift in my will?',
          'How soon after the gift is the first payout made?',
          'What does the gift agreement say if the program I support changes or ends?',
          'Which asset is best for me to give — cash, appreciated stock, an IRA distribution, or a gift in my will?'
        ];
        if (sd) qs.splice(3, 0, 'How will the unspent balance be invested, and what happens to the payouts if returns fall short?');
        if (o.features && o.features.ndCredit) qs.push('Does my gift qualify for the North Dakota charitable giving credit, and how does that interact with my federal deduction?');

        var acts = [GT.linkBtn('Talk with the giving team', 'mailto:' + o.contactEmail + '?subject=' + encodeURIComponent(GT.brandify(sd ? 'Creating a spend-down fund at {{org}}' : 'Creating an endowment at {{org}}')), 'primary'),
          GT.linkBtn('Fund it through your will', GT.toolUrl('bequest'), 'secondary'),
          GT.linkBtn('Fund it with stock', GT.toolUrl('stock'), 'secondary')];

        GT.append(out, [
          h('div.stats', main),
          GT.callout('info', explain),
          schedule,
          cmp,
          nd,
          GT.advisorQuestions(qs),
          h('div.actions', acts),
          GT.contactLine()
        ]);
      }
      show(); calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Estate Tax & Charitable Bequest Estimator
 * Rough federal estate-tax exposure, how a charitable bequest changes it,
 * and a flag for states with their own estate or inheritance tax. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;
  var STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

  GT.register('estate', {
    title: 'Will your estate owe tax?',
    intro: 'Most families will never pay federal estate tax — but a dozen states tax much smaller estates, and a charitable bequest reduces both. Get a rough picture in a minute.',
    disclaimerExtra: 'A simplified estimate. It ignores lifetime taxable gifts beyond the amount you enter, generation-skipping tax, state tax rates and brackets, and valuation discounts. Your estate attorney can model this precisely.',
    render: function (root) {
      var t = T(), o = ORG();
      var s = GT.state('estate', { married: 'yes', gross: 8000000, debts: 250000, toSpouse: 0, charity: 500000, gifts: 0, dsue: 0, state: 'ND' });
      var out = h('div.section');
      var ctl = {
        married: GT.radios({ options: [['yes', 'Married'], ['no', 'Single / widowed']], value: 'yes', onChange: function (v) { s.married = v; toggle(); calc(); } }),
        gross: GT.moneyInput({ value: s.gross, onChange: function (v) { s.gross = v; calc(); } }),
        debts: GT.moneyInput({ value: s.debts, onChange: function (v) { s.debts = v; calc(); } }),
        toSpouse: GT.moneyInput({ value: s.toSpouse, onChange: function (v) { s.toSpouse = v; calc(); } }),
        charity: GT.moneyInput({ value: s.charity, onChange: function (v) { s.charity = v; calc(); } }),
        gifts: GT.moneyInput({ value: s.gifts, onChange: function (v) { s.gifts = v; calc(); } }),
        dsue: GT.moneyInput({ value: s.dsue, onChange: function (v) { s.dsue = v; calc(); } }),
        state: GT.select({ options: STATES.map(function (x) { return [x, x]; }), value: 'ND', onChange: function (v) { s.state = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      var spouseField = GT.field('Amount passing to your spouse', ctl.toSpouse, 'Gifts to a U.S.-citizen spouse are fully deductible (the “marital deduction”).');
      var dsueField = GT.field('Unused exemption from a deceased spouse (“portability”)', ctl.dsue, 'If your spouse died and the estate elected portability, their unused exemption adds to yours.');
      function toggle() { spouseField.style.display = s.married === 'yes' ? '' : 'none'; }
      GT.append(root, [
        h('div.grid', [
          GT.field('Marital status', ctl.married),
          GT.field('Total value of everything you own', ctl.gross, 'Home, investments, retirement accounts, business interests, and life insurance you own — before debts.'),
          GT.field('Debts, mortgage, and expected final expenses', ctl.debts),
          spouseField,
          GT.field('Charitable bequests (to {{org}} and others)', ctl.charity),
          GT.field('Taxable gifts you have already made in life', ctl.gifts, 'Gifts above the annual exclusion (' + money(t.estate.annualExclusion) + ' per person per year in ' + t.taxYear + ') that you reported on Form 709.'),
          dsueField,
          GT.field('State of residence', ctl.state)
        ]),
        out
      ]);

      function fed(charity) {
        var taxable = Math.max(0, s.gross - s.debts - (s.married === 'yes' ? s.toSpouse : 0) - charity);
        var exemption = Math.max(0, t.estate.exemption - s.gifts) + s.dsue;
        var exposed = Math.max(0, taxable - exemption);
        return { taxable: taxable, exemption: exemption, exposed: exposed, tax: exposed * t.estate.topRate };
      }
      function calc() {
        GT.clear(out);
        var withC = fed(s.charity), without = fed(0);
        var saved = without.tax - withC.tax;
        var st = t.stateEstateTax[s.state], inh = t.stateInheritanceTax.indexOf(s.state) >= 0;
        var stateTaxable = Math.max(0, s.gross - s.debts - (s.married === 'yes' ? s.toSpouse : 0) - s.charity);
        GT.append(out, [
          h('div.stats', [
            GT.stat('Estimated federal estate tax', money(withC.tax), withC.exposed > 0 ? money(withC.exposed) + ' above your ' + money(withC.exemption) + ' exemption, taxed at ' + pct(t.estate.topRate, 0) + '.' : 'Your taxable estate (' + money(withC.taxable) + ') is under the ' + money(withC.exemption) + ' exemption.', withC.tax > 0 ? 'highlight' : 'good'),
            GT.stat('Without the charitable bequest', money(without.tax), 'Every charitable dollar comes off the taxable estate.', 'muted'),
            GT.stat('Federal tax saved by the bequest', money(saved), saved > 0 ? 'Effectively, ' + pct(saved / s.charity, 0) + ' of the gift is paid for by tax savings.' : 'No federal tax either way at this size — the gift still passes 100% to the causes you choose.', saved > 0 ? 'good' : 'muted')
          ]),
          GT.bars([{ label: 'Tax without bequest', value: without.tax, tone: 'muted' }, { label: 'Tax with bequest', value: withC.tax, tone: 'good' }]),
          st ? GT.callout('warn', '<p><b>' + s.state + ' has its own estate tax</b> with a ' + t.taxYear + ' exemption of about ' + money(st) + (stateTaxable > st ? ' — your estimated taxable estate of ' + money(stateTaxable) + ' would be above it. Charitable bequests are generally deductible for state purposes too.' : '; your estimated taxable estate is below it.') + ' State rates and rules vary; check with a local estate attorney.</p>') : null,
          inh ? GT.callout('warn', '<p><b>' + s.state + ' has an inheritance tax</b> paid by certain heirs based on their relationship to you. Bequests to charities are exempt.</p>') : null,
          (!st && !inh) ? GT.callout('good', s.state + ' has no state estate or inheritance tax. Only the federal exemption matters, and it is ' + money(t.estate.exemption) + ' per person in ' + t.taxYear + ' (' + money(t.estate.exemption * 2) + ' for a married couple using portability).') : null,
          GT.callout('info', '<p><b>Even when there is no estate tax</b>, how you give matters: leaving retirement accounts to {{org}} and other assets to family avoids the income tax heirs would owe on the retirement money. See the beneficiary designation guide.</p>'),
          h('div.actions', [GT.linkBtn('Write your bequest', GT.toolUrl('bequest'), 'primary'), GT.linkBtn('Beneficiary designation guide', GT.toolUrl('beneficiary'), 'secondary'), GT.linkBtn(o.legacySociety, o.urls.heritage, 'secondary')]),
          GT.advisorQuestions([
            'Is my estate likely to exceed the federal or my state’s exemption, now or as it grows?',
            'Have we elected portability so my spouse’s unused exemption is preserved?',
            'Should charitable gifts come from my retirement accounts rather than my will, to also avoid income tax for heirs?',
            'Would lifetime gifts — to family within the annual exclusion, or to charity — reduce the estate more efficiently?',
            'Do I own life insurance that is counted in my estate, and should it be held in a trust?'
          ]),
          GT.contactLine()
        ]);
      }
      toggle(); calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Letter of Intent (legacy society)
 * "I've included {{org}} in my plans." Embeds the DonorPerfect intent
 * form when a URL is configured; otherwise builds a pre-filled email. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG;

  GT.register('intent', {
    yearSwitch: false,   // calendar-year or no tax figures; no tax-year switch
    share: false,
    title: 'Tell us about your legacy gift',
    intro: 'Have you included {{org}} in your will, trust, or as a beneficiary of an account? Letting us know lets us thank you, make sure we understand your wishes, and welcome you to the ' + window.TRPL_ORG.legacySociety + '. Any details you share stay confidential and are never binding.',
    disclaimerExtra: 'Sharing your intentions does not create a legal obligation and can be revised at any time.',
    render: function (root, GT, opts) {
      var o = ORG();
      var url = o.urls.intentForm;
      if (url && opts.embedForm !== 'false') {
        GT.append(root, [
          h('iframe', { src: url, title: 'Legacy gift intention form', style: { width: '100%', minHeight: (opts.formHeight || 900) + 'px', border: 0, borderRadius: '10px', background: '#fff' }, loading: 'lazy' }),
          h('p.help', { html: 'Prefer email? Write to <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a>.' }),
          GT.intentStatementSection()
        ]);
        return;
      }
      // Fallback: build a pre-filled email
      var s = { name: '', email: '', phone: '', type: 'will', anon: false, share: '' };
      function txt(placeholder) { var i = GT.numberInput({ value: '', placeholder: placeholder }); i.input.type = 'text'; return i; }
      var name = txt('Your name'), email = txt('you@example.com'), phone = txt('Optional');
      email.input.type = 'email'; phone.input.type = 'tel';
      var type = GT.radios({ stacked: true, options: [['will', 'A gift in my will or trust'], ['beneficiary', 'A beneficiary designation (retirement account, life insurance, DAF, or TOD account)'], ['other', 'Another kind of planned gift'], ['considering', 'I’m still considering and would like to talk']], value: 'will', onChange: function (v) { s.type = v; } });
      var anon = GT.checkbox('Please keep my gift anonymous in any public recognition', { onChange: function (v) { s.anon = v; } });
      var share = h('textarea.textout', { placeholder: 'Anything you would like us to know — the purpose you have in mind, who to thank, or questions for us.', style: { minHeight: '110px' } });
      function body() {
        var label = { will: 'a gift in my will or trust', beneficiary: 'a beneficiary designation', other: 'a planned gift', considering: 'that I am considering a planned gift and would like to talk' }[s.type];
        return 'Hello,\n\nI would like to let you know about ' + label + ' for the ' + o.name + '.\n\nName: ' + name.input.value + '\nEmail: ' + email.input.value + '\nPhone: ' + phone.input.value + '\nAnonymous recognition: ' + (s.anon ? 'Yes' : 'No') + '\n\n' + share.value + '\n\nThank you.';
      }
      var send = h('a.btn.primary', { href: '#', on: { click: function (e) { e.preventDefault(); location.href = 'mailto:' + o.contactEmail + '?subject=' + encodeURIComponent(GT.brandify('Legacy gift intention — ' + (name.input.value || o.legacySociety))) + '&body=' + encodeURIComponent(GT.brandify(body())); } } }, 'Send by email');
      GT.append(root, [
        h('div.grid', [GT.field('Name', name), GT.field('Email', email), GT.field('Phone', phone)]),
        GT.field('What would you like to tell us about?', type),
        h('div', [anon.el]),
        GT.field('Notes (optional)', { el: share, input: share }),
        h('div.actions', [send, GT.copyButton(body, 'Copy message instead')]),
        GT.callout('info', 'This opens a message in your own email program addressed to <b>' + o.contactEmail + '</b>. Nothing is sent until you press send.'),
        GT.intentStatementSection(function () { return { will: 'a gift in my/our will or trust', beneficiary: 'a beneficiary designation', other: 'a planned gift', considering: 'a planned gift under consideration' }[s.type]; }, function () { return share.value; }),
        GT.contactLine()
      ]);
    }
  });
})(window.TRPLGivingTools);

/* @tool Life-Income Gift Illustrator
 * Educational ballpark figures for a charitable gift annuity, a charitable
 * remainder unitrust, and a charitable remainder annuity trust. Uses ACGA
 * suggested rates, the current §7520 rate, and simplified life-expectancy
 * math — clearly labeled as estimates. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  GT.register('lifeincome', {
    title: 'Gifts that pay you income',
    intro: 'Some gifts give something back: fixed or variable payments for life or a term of years, a partial income-tax deduction now, and a gift to {{org}} later. These illustrations show the shape of each option so you can have an informed conversation with your advisor.',
    disclaimerExtra: 'Illustrations only. Actual deductions are calculated with IRS actuarial tables (Table 2010CM) and the §7520 rate for the month of the gift; the simplified life-expectancy math here can differ by several percentage points. Charitable gift annuities are regulated by state insurance departments and are issued only by charities licensed to do so.',
    render: function (root) {
      var t = T(), o = ORG();
      var s = GT.state('lifeincome', { kind: 'cga', age: 75, gift: 100000, r7520: t.sec7520.rate, payout: 0.05, termType: 'life', years: 20, rate: '0.24', asset: 'cash', basis: 40000 });
      var out = h('div.section');
      var ctl = {
        kind: GT.radios({ stacked: true, options: [
          ['cga', '<b>Charitable gift annuity</b> — a simple contract: fixed payments for life, backed by the charity'],
          ['crut', '<b>Charitable remainder unitrust</b> — a trust paying a fixed <i>percentage</i> of its value each year (payments rise and fall with the trust)'],
          ['crat', '<b>Charitable remainder annuity trust</b> — a trust paying a fixed <i>dollar amount</i> each year']], value: 'cga', onChange: function (v) { s.kind = v; toggle(); calc(); } }),
        age: GT.numberInput({ min: 18, max: 105, value: s.age, onChange: function (v) { s.age = v; calc(); } }),
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        r7520: GT.percentInput({ value: s.r7520, max: 15, step: 0.2, onChange: function (v) { s.r7520 = v; calc(); } }),
        payout: GT.percentInput({ value: s.payout, min: 5, max: 50, step: 0.5, onChange: function (v) { s.payout = GT.clamp(v, .05, .5); calc(); } }),
        termType: GT.radios({ options: [['life', 'For my lifetime'], ['years', 'For a fixed number of years']], value: 'life', onChange: function (v) { s.termType = v; toggle(); calc(); } }),
        years: GT.numberInput({ min: 1, max: 20, value: s.years, onChange: function (v) { s.years = v; calc(); } }),
        rate: GT.select({ options: GT.BRACKETS(), value: s.rate, onChange: function (v) { s.rate = v; calc(); } }),
        asset: GT.radios({ options: [['cash', 'Cash'], ['stock', 'Appreciated stock']], value: 'cash', onChange: function (v) { s.asset = v; toggle(); calc(); } }),
        basis: GT.moneyInput({ value: s.basis, onChange: function (v) { s.basis = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      var payoutField = GT.field('Annual payout rate', ctl.payout, 'Trusts must pay at least 5% and no more than 50% per year. Lower payout rates leave more for {{org}} and a larger deduction.');
      var termField = GT.field('Payment period', ctl.termType);
      var yearsField = GT.field('Number of years', ctl.years, 'Term trusts can run up to 20 years.');
      var basisField = GT.field('What you paid for the stock', ctl.basis);
      function toggle() {
        payoutField.style.display = s.kind === 'cga' ? 'none' : '';
        termField.style.display = s.kind === 'cga' ? 'none' : '';
        yearsField.style.display = s.kind !== 'cga' && s.termType === 'years' ? '' : 'none';
        basisField.style.display = s.asset === 'stock' ? '' : 'none';
      }
      GT.append(root, [
        GT.field('Which kind of gift?', ctl.kind),
        h('div.grid', [
          GT.field('Your age', ctl.age, 'Single-life illustrations. Two-life arrangements pay a little less each year.'),
          GT.field('Amount of the gift', ctl.gift),
          GT.field('Funded with', ctl.asset), basisField,
          payoutField, termField, yearsField,
          GT.field('IRS §7520 rate', ctl.r7520, 'The rate for ' + t.sec7520.month + ' is ' + pct(t.sec7520.rate, 1) + '. You may use the rate for the month of the gift or either of the two prior months. <a href="' + t.sec7520.url + '" target="_blank" rel="noopener">Current rates</a>.'),
          GT.field('Your federal tax bracket', ctl.rate, 'To estimate what the deduction is worth.')
        ]),
        out
      ]);

      function calc() {
        GT.clear(out);
        var gift = s.gift, r = s.r7520, br = parseFloat(s.rate), dr = GT.deductionRate(br);
        var le = GT.lifeExpectancy(s.age);
        var n = (s.kind !== 'cga' && s.termType === 'years') ? s.years : le;
        var gain = s.asset === 'stock' ? Math.max(0, gift - s.basis) : 0;
        var res = {};

        if (s.kind === 'cga') {
          var ageKey = GT.clamp(Math.round(s.age), 60, 90);
          var arate = t.acga.singleLife[ageKey];
          res.payment = gift * arate;
          res.pv = GT.pvAnnuity(res.payment, r, le);
          res.deduction = Math.max(0, gift - res.pv);
          res.exclusion = Math.min(1, res.pv / (res.payment * le)); // simplified exclusion ratio
          res.taxFree = res.payment * res.exclusion;
          res.label = 'Fixed payment every year for life';
          res.rateNote = 'ACGA suggested rate at age ' + ageKey + ': ' + pct(arate, 1) + (s.age < 60 ? ' (rates for younger ages are lower; shown at the age-60 rate)' : '') + '.';
        } else if (s.kind === 'crut') {
          res.payment = gift * s.payout;
          var factor = Math.pow(1 - s.payout, n);
          res.deduction = gift * factor;
          res.label = 'First-year payment (' + pct(s.payout, 1) + ' of trust value; changes yearly)';
          res.rateNote = 'Remainder factor ≈ (1 − payout)<sup>years</sup> = ' + factor.toFixed(3) + ' over ' + n.toFixed(1) + ' years.';
        } else {
          res.payment = gift * s.payout;
          res.pv = GT.pvAnnuity(res.payment, r, n);
          res.deduction = Math.max(0, gift - res.pv);
          res.label = 'Fixed payment every year';
          res.rateNote = 'Present value of the payments at ' + pct(r, 1) + ' over ' + n.toFixed(1) + ' years ≈ ' + money(res.pv) + '.';
        }
        var passes = res.deduction >= 0.10 * gift;
        var dedLimit = s.asset === 'stock' ? t.charitable.agiLimitAppreciated : t.charitable.agiLimitCash;

        GT.append(out, [
          s.kind === 'cga' && !o.offersGiftAnnuities ? GT.callout('warn', '<p><b>Please note:</b> ' + o.name + ' does not currently issue charitable gift annuities. This illustration shows how one works so you can discuss it with your advisor or a community foundation that issues annuities for the benefit of charities you choose. We are glad to talk through it with you.</p>') : null,
          h('div.stats', [
            GT.stat(res.label, money(res.payment), res.rateNote, 'good'),
            GT.stat('Estimated income-tax deduction', money(res.deduction), 'About ' + pct(res.deduction / gift, 0) + ' of the gift; worth roughly ' + money(res.deduction * dr) + ' at your bracket if you itemize.', 'highlight'),
            s.kind === 'cga' ? GT.stat('Portion of each payment that is tax-free', money(res.taxFree), 'For about ' + le.toFixed(1) + ' years (your life expectancy), assuming a cash gift. After that, payments are fully taxable.', 'muted') : GT.stat('Estimated years of payments', n.toFixed(1), s.termType === 'years' && s.kind !== 'cga' ? 'Fixed term.' : 'Life expectancy at age ' + s.age + ' — actual payments continue for your lifetime.', 'muted')
          ]),
          GT.bars([{ label: 'Your payments (est. total)', value: res.payment * n, tone: 'muted' }, { label: 'Deduction now', value: res.deduction, tone: 'highlight' }, { label: 'Gift amount', value: gift, tone: 'good' }]),
          !passes ? GT.callout('warn', 'The charitable portion must be at least <b>10% of the gift</b> for the arrangement to qualify. At these inputs it is about ' + pct(res.deduction / gift, 0) + '. A lower payout, a shorter term, or an older annuitant would fix that.') : null,
          gain > 0 ? GT.callout('info', '<p><b>Funding with appreciated stock:</b> no capital gains tax is due when you transfer the shares. ' + (s.kind === 'cga' ? 'The gain attributable to the annuity portion is reported gradually as part of your payments over your life expectancy rather than all at once.' : 'The trust sells the shares tax-free; gain is passed out to you over time as part of your payments under the trust’s tiered accounting rules.') + ' The deduction is generally limited to ' + pct(dedLimit, 0) + ' of AGI per year with a five-year carryover.</p>') : GT.callout('info', 'Deductions for cash-funded life-income gifts are limited to ' + pct(dedLimit, 0) + ' of adjusted gross income per year, with a five-year carryover.'),
          s.kind === 'cga' ? GT.callout('info', '<p><b>One-time IRA option:</b> people 70½ and older may make a once-in-a-lifetime qualified charitable distribution of up to ' + money(t.qcd.splitInterestLimit) + ' (' + t.taxYear + ') from an IRA to fund a gift annuity or remainder trust. Payments from an IRA-funded annuity are fully taxable, but the transfer itself is excluded from income and can count toward your RMD.</p>') : null,
          (o.features && o.features.ndCredit) ? (function () {
            var nd = t.ndCredit, ndCap = nd.maxJoint, est = Math.min(res.deduction * nd.rate, ndCap);
            return GT.callout('good', '<p><b>North Dakota residents: this is where the state’s 40% credit is strongest.</b> The planned-gift credit is ' + pct(nd.rate, 0) + ' of the <i>deductible portion</i> — about <b>' + money(res.deduction * nd.rate) + '</b> on this illustration' + (res.deduction * nd.rate > nd.maxIndividual ? ', more than the ' + money(nd.maxIndividual) + ' one person can claim in a year (' + money(ndCap) + ' for a couple filing jointly)' : ', within the ' + money(nd.maxIndividual) + ' per-person cap') + ' — with a ' + nd.carryforwardYears + '-year carryforward and no minimum gift. Because North Dakota’s income-tax rates are so low, the credit is worth many times what the deduction alone would save on the state return. <a href="' + GT.toolUrl('ndcredit') + '?ndcredit.kind=planned&ndcredit.deduction=' + Math.round(res.deduction) + '" target="_blank" rel="noopener">Estimate your credit</a>.</p>');
          })() : null,
          GT.section('What to expect', GT.list(s.kind === 'cga' ? [
            'A gift annuity is a contract, not a trust — simple paperwork, usually a ' + money(10000) + ' to ' + money(25000) + ' minimum, and the payments are a general obligation of the issuing charity.',
            'Payments are fixed for life and never change. Two-life annuities can continue to a spouse.',
            'A “deferred” gift annuity starts payments at a later date you choose, with a higher rate and larger deduction.'
          ] : s.kind === 'crut' ? [
            'The trust is a separate legal entity with its own trustee, tax return, and annual valuation; most advisors suggest ' + money(250000) + ' or more to justify the cost.',
            'Payments are recalculated each year, so they can grow (or shrink) with the trust’s investments — a built-in inflation hedge.',
            'Additional contributions can be made to a unitrust later; a “flip” unitrust can hold real estate until it sells.'
          ] : [
            'The trust pays a fixed dollar amount every year regardless of performance, which is attractive if you want predictability.',
            'No additional contributions are permitted after funding, and the IRS applies an extra test to be sure the trust is unlikely to run out of money.',
            'Like a unitrust, it requires a trustee, a tax return, and professional setup.'
          ])),
          h('div.actions', [GT.linkBtn('Email the giving team', 'mailto:' + o.contactEmail, 'primary'), GT.linkBtn('Give from your IRA instead', GT.toolUrl('qcd'), 'secondary')]),
          GT.advisorQuestions([
            'Given my income needs and my heirs, is a gift annuity or a remainder trust the better fit — or neither?',
            'Which assets should fund it, and how would the capital gain be handled?',
            'Which month’s §7520 rate gives me the best deduction, and should I time the gift?',
            'Who would issue the annuity or serve as trustee, and what would it cost?',
            'How would the payments be taxed to me each year, and how does that change if I fund it from my IRA?',
            (o.features && o.features.ndCredit) ? 'If I pay North Dakota income tax, how much of the 40% planned-gift credit could I use over four years, and which year do I claim it?' : null
          ]),
          GT.contactLine()
        ]);
      }
      toggle(); calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Employer Matching Gift Impact
 * Shows what a gift becomes with an employer match and how to claim it. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG, money = GT.money;

  GT.register('matching', {
    yearSwitch: false,   // calendar-year or no tax figures; no tax-year switch
    title: 'Double your gift with an employer match',
    intro: 'Thousands of employers match their employees’ charitable gifts — some 2:1 or more, and many include retirees and spouses. See what your gift could become and how to claim the match.',
    disclaimer: true,
    disclaimerExtra: 'Matching programs are set by each employer and change often; the impact shown is an estimate. Membership dues and event tickets are usually not matched.',
    render: function (root, GT, opts) {
      var o = ORG();
      /* Optional: embed {{org}}'s Double the Donation employer search.
       * Pass data-dtd-key="<public API key>" on the placeholder (the same key
       * the plugin on trlibrary.com/matching-gifts uses). Nothing loads unless
       * a key is provided. */
      var dtdKey = opts.dtdKey || o.doubleTheDonationKey || '';
      var lookup = null;
      if (dtdKey) {
        lookup = GT.section('Search for your employer', [
          h('p.help', 'Type your company name to see whether it matches gifts, the ratio and limits, and how to submit. Powered by Double the Donation.'),
          h('div', { id: 'dd-container' })
        ]);
        window.DDCONF = window.DDCONF || { API_KEY: dtdKey };
        if (!document.getElementById('trpl-dtd-plugin')) {
          var sc = document.createElement('script'); sc.id = 'trpl-dtd-plugin'; sc.async = true; sc.src = 'https://doublethedonation.com/api/js/ddplugin.js';
          document.head.appendChild(sc);
        }
      }
      var s = GT.state('matching', { gift: 250, ratio: '1', cap: 0, monthly: false });
      var out = h('div.section');
      var ctl = {
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        ratio: GT.radios({ options: [['0.5', '0.5 : 1'], ['1', '1 : 1'], ['2', '2 : 1'], ['3', '3 : 1']], value: '1', onChange: function (v) { s.ratio = v; calc(); } }),
        cap: GT.moneyInput({ value: '', placeholder: 'Optional', onChange: function (v) { s.cap = v; calc(); } }),
        monthly: GT.checkbox('This is a monthly gift — show the annual total', { onChange: function (v) { s.monthly = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      ctl.cap.input.value = '';
      GT.append(root, [
        h('div.grid', [
          GT.field('Your gift', ctl.gift),
          GT.field('Your employer’s match ratio', ctl.ratio, 'Check your HR portal or ask your benefits team. 1:1 is most common.'),
          GT.field('Annual match limit per employee, if you know it', ctl.cap)
        ]),
        h('div', [ctl.monthly.el]),
        out,
        lookup
      ]);
      function calc() {
        GT.clear(out);
        var base = s.monthly ? s.gift * 12 : s.gift;
        var match = base * parseFloat(s.ratio);
        if (s.cap > 0) match = Math.min(match, s.cap);
        GT.append(out, [
          h('div.stats', [
            GT.stat(s.monthly ? 'Your gifts this year' : 'Your gift', money(base), null, 'muted'),
            GT.stat('Employer match', money(match), s.cap > 0 && base * parseFloat(s.ratio) > s.cap ? 'Limited by your employer’s ' + money(s.cap) + ' cap.' : null, 'good'),
            GT.stat('Total impact for {{org}}', money(base + match), null, 'highlight')
          ]),
          GT.bars([{ label: 'Your gift', value: base, tone: 'muted' }, { label: 'With match', value: base + match, tone: 'good' }]),
          GT.section('How to claim your match', h('ol.steps', [
            h('li', { html: 'Make your gift to {{org}} first (<a href="' + o.urls.donate + '" target="_blank" rel="noopener">give online</a>) and keep the receipt.' }),
            GT.li('Find your employer’s matching gift form or portal — usually under “Giving,” “Community,” or “Benefits” in HR — or ask your HR team. Many companies use Benevity, YourCause, CyberGrants, or Bright Funds.'),
            h('li', { html: 'Submit the request with {{org}}’s details: <b>' + o.name + '</b>, EIN <b>' + o.ein + '</b>, ' + o.address + '.' }),
            h('li', { html: 'The employer verifies the gift with {{org}} and sends the match — typically within a few weeks to a few months. Questions: <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a>.' })
          ])),
          GT.callout('info', '<p><b>Don’t assume you’re not eligible.</b> Many programs cover part-time employees, retirees, spouses, and board members, and some match volunteer hours with grants. Deadlines are often the end of the calendar year or a set number of months after the gift.</p>'),
          h('div.actions', [GT.linkBtn('Matching gifts page', o.urls.matching, 'primary'), GT.linkBtn('Give now', o.urls.donate, 'secondary')]),
          GT.contactLine()
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Monthly Giving Calculator
 * A friendly slider that shows what a monthly gift adds up to and links to
 * the monthly giving form with the amount pre-selected where supported. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG, T = GT.T, money = GT.money;

  GT.register('monthly', {
    title: 'Small monthly gifts, big yearly impact',
    intro: 'Monthly giving spreads your support across the year and gives {{org}} a steady base to plan on. Slide to see what your gift adds up to.',
    disclaimerExtra: function () { return 'Monthly gifts are charged to your card or bank account on the same day each month and can be changed or cancelled at any time. Cash gifts to {{org}} qualify for the ' + money(T().charitable.nonItemizer.single) + ' / ' + money(T().charitable.nonItemizer.mfj) + ' non-itemizer deduction in ' + T().taxYear + '.'; },
    render: function (root) {
      var o = ORG(), t = T();
      var s = GT.state('monthly', { amt: 25 }); this.getState = function () { return s; };
      var out = h('div.section');
      var presets = [10, 25, 50, 100, 250];
      var slider = h('input.range', { type: 'range', min: 5, max: 500, step: 5, value: GT.clamp(s.amt, 5, 500), 'aria-label': 'Monthly gift amount' });
      var custom = GT.moneyInput({ value: s.amt, onChange: function (v) { s.amt = Math.max(1, v); slider.value = GT.clamp(s.amt, 5, 500); calc(); } });
      slider.addEventListener('input', function () { s.amt = +slider.value; custom.set(s.amt); calc(); });
      var chips = h('div.radios', presets.map(function (p) { return GT.button(money(p) + '/mo', function () { s.amt = p; slider.value = p; custom.set(p); calc(); }, 'secondary'); }));
      GT.append(root, [
        h('div.grid.two', [GT.field('Monthly gift', custom), h('div.field', [h('label.label', 'Or slide'), slider, chips])]),
        out
      ]);
      function calc() {
        GT.clear(out);
        var a = s.amt, yr = a * 12;
        var perDay = a / 30.4;
        GT.append(out, [
          h('div.stats', [
            GT.stat('Per year', money(yr), 'That’s about ' + money(perDay, { cents: true }) + ' a day.', 'good'),
            GT.stat('Over three years', money(yr * 3), null, 'muted'),
            GT.stat('Over five years', money(yr * 5), null, 'highlight')
          ]),
          GT.bars([{ label: 'Year 1', value: yr, tone: 'good' }, { label: 'Year 3', value: yr * 3, tone: 'good' }, { label: 'Year 5', value: yr * 5, tone: 'highlight' }]),
          GT.callout('info', '<p>A monthly gift of ' + money(a) + ' gives {{org}} the same support as a ' + money(yr) + ' annual gift — spread out so it fits your budget. You’ll receive one year-end summary for your taxes.</p>'),
          h('div.actions', [GT.linkBtn('Start a ' + money(a) + ' monthly gift', o.urls.donateMonthly + (o.urls.donateMonthly.indexOf('?') >= 0 ? '&' : '?') + 'amount=' + a, 'primary'), GT.linkBtn('Give once instead', o.urls.donate, 'secondary'), GT.linkBtn('Become a member', o.urls.membership, 'secondary')]),
          GT.contactLine()
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool Giving Navigator
 * A short, friendly set of questions that points a visitor to the giving
 * method(s) that best fit their situation, with reasons, next steps, links
 * to the right trlibrary.com page and companion tool, and a tailored list of
 * questions to bring to their advisor. Designed for the top of /support. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG, T = GT.T, money = GT.money, pctFmt = GT.pct;

  var STEPS = [
    { key: 'goal', q: 'What would you like to do?', help: 'There is no wrong answer — this just helps us point you in the right direction.', type: 'radio', options: [
      ['now', '<b>Make a gift now</b> — support {{org}} this year'],
      ['later', '<b>Plan a gift for later</b> — through my will, trust, or accounts'],
      ['income', '<b>Give and receive income back</b> — a gift that pays me or a loved one'],
      ['explore', '<b>I’m not sure yet</b> — show me my options']] },
    { key: 'assets', q: 'What might you give from?', help: 'Choose everything that applies. Different assets have very different tax treatment — this is where most of the smart ideas come from.', type: 'checks', options: [
      ['cash', 'Cash, checking, or savings'],
      ['stock', 'Stocks, mutual funds, or ETFs I have held more than a year'],
      ['ira', 'An IRA or other retirement account'],
      ['daf', 'A donor-advised fund I already have'],
      ['estate', 'My estate, will, or a life insurance policy'],
      ['other', 'Real estate, a business interest, crypto, or other property']] },
    { key: 'age', q: 'Which age range are you in?', help: 'Some options open up at 59½ and again at 70½.', type: 'radio', options: [
      ['u59', 'Under 59½'], ['59', '59½ to 70'], ['70', '70½ or older']] },
    { key: 'itemize', q: 'Do you itemize deductions on your federal return?', help: 'Most households take the standard deduction. If you are not sure, that is a fine answer.', type: 'radio', options: [
      ['yes', 'Yes, I itemize'], ['no', 'No, I take the standard deduction'], ['unsure', 'Not sure']] },
    { key: 'size', q: 'Roughly how much are you thinking about?', help: 'A ballpark is plenty. It only changes which ideas rise to the top.', type: 'radio', options: [
      ['s', 'Under $1,000'], ['m', '$1,000 – $10,000'], ['l', '$10,000 – $100,000'], ['xl', 'More than $100,000']] },
    { key: 'nd', q: 'Do you pay North Dakota income tax?', help: 'North Dakota gives a 40% state tax credit for endowment and planned gifts to {{org}} — worth up to $10,000 per person. Residents and some nonresidents with North Dakota income can use it.', type: 'radio', options: [
      ['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']] },
    { key: 'match', q: 'Does your employer match charitable gifts?', help: 'Many companies match employee gifts 1:1 or better. Retirees are sometimes eligible too.', type: 'radio', options: [
      ['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']] }
  ].filter(function (st) { return st.key !== 'nd' || (window.TRPL_ORG.features && window.TRPL_ORG.features.ndCredit); });

  function recommend(a) {
    var o = ORG(), t = T(), u = o.urls, tools = u.tools;
    var recs = [], qs = [];
    var has = function (k) { return a.assets.indexOf(k) >= 0; };
    var big = a.size === 'l' || a.size === 'xl';
    var lim = money(t.qcd.annualLimit);

    if (has('ira') && a.age === '70') {
      recs.push({ score: 100, title: 'Give directly from your IRA (Qualified Charitable Distribution)', tag: 'Strong fit',
        why: 'At 70½ or older you can send up to ' + lim + ' a year from an IRA straight to {{org}}. The amount never shows up in your taxable income, which beats a deduction for most people — and if you are ' + t.qcd.rmdAge + ' or older it can count toward your required minimum distribution.',
        next: 'Ask your IRA custodian for a “qualified charitable distribution” payable to ' + o.name + ' (EIN ' + o.ein + ').',
        links: [['How to give from your IRA', u.ira], ['Estimate your QCD savings', GT.toolUrl('qcd')]] });
      qs.push('Should part or all of my required minimum distribution go to charity as a QCD this year?');
      qs.push('Would keeping this out of my adjusted gross income help with Medicare premiums or the taxation of my Social Security?');
    } else if (has('ira') && a.age !== '70') {
      recs.push({ score: 55, title: 'Name {{org}} as a beneficiary of your retirement account', tag: 'Tax-smart for later',
        why: 'Retirement accounts are often the most heavily taxed asset heirs can inherit. Leaving a percentage to {{org}} costs your family less than leaving them the same dollars in other assets — and it takes minutes on a beneficiary form, no attorney needed.',
        next: 'Log in to your plan or IRA account and add ' + o.name + ' (EIN ' + o.ein + ') as a primary or contingent beneficiary for a percentage of your choice.',
        links: [['Beneficiary designation guide', GT.toolUrl('beneficiary')], [o.legacySociety, u.heritage]] });
      if (a.age === 'u59' && a.goal === 'now') qs.push('Withdrawing from a retirement account before 59½ usually triggers a 10% penalty. Is there a better asset to give from now?');
      qs.push('Which of my assets are best left to charity and which to family, given how each is taxed when inherited?');
    }

    if (has('stock')) {
      recs.push({ score: 90, title: 'Give appreciated stock or fund shares', tag: 'Strong fit',
        why: 'When you give shares held more than a year, you generally avoid capital gains tax on the growth and may deduct the full market value if you itemize. {{Org}} receives more, and it costs you less than selling and giving cash.',
        next: 'Ask your broker to transfer shares to {{org}}’s brokerage account — the transfer instructions are on the stock gift page.',
        links: [['Stock gift instructions', u.stock], ['Compare giving shares vs. cash', GT.toolUrl('stock')]] });
      qs.push('Which of my holdings has the largest unrealized gain and has been held longer than a year?');
    }

    if (has('daf')) {
      recs.push({ score: 85, title: 'Recommend a grant from your donor-advised fund', tag: 'Easy today',
        why: 'You already took the deduction when you funded the DAF, so a grant to {{org}} is the simplest way to give. Most sponsors let you set it up online in a few minutes.',
        next: 'Log in to your fund sponsor and recommend a grant to ' + o.name + ' (EIN ' + o.ein + ').',
        links: [['DAF grant guide', GT.toolUrl('daf')], ['Donor-advised funds', u.daf]] });
      qs.push('Should I name {{org}} as a successor or beneficiary of my donor-advised fund?');
    }

    if (a.goal === 'later' || has('estate') || a.goal === 'explore') {
      recs.push({ score: a.goal === 'later' ? 95 : 60, title: 'Include {{org}} in your will or trust', tag: a.goal === 'later' ? 'Strong fit' : 'Worth considering',
        why: 'A gift in your will costs nothing today, can be a fixed amount or a percentage, and can be changed at any time. It is how most legacy gifts are made, and it qualifies you for the ' + o.legacySociety + '.',
        next: 'Share the sample language with your attorney, or add it when you next update your plan. Then let us know so we can thank you.',
        links: [['Write your bequest language', GT.toolUrl('bequest')], [o.legacySociety, u.heritage]] });
      qs.push('Would a percentage of my estate or a specific dollar amount make more sense for my family?');
      qs.push('Does my current will or trust reflect the charities I care about today?');
      if (has('estate') || a.size === 'xl') {
        recs.push({ score: 50, title: 'See how a charitable bequest affects estate tax', tag: 'Planning aid',
          why: 'Federal estate tax applies only above ' + money(t.estate.exemption) + ' per person in ' + t.taxYear + ', but a dozen states tax much smaller estates. Charitable bequests are fully deductible from the taxable estate.',
          next: 'Run a rough estimate, then bring it to your estate attorney.',
          links: [['Estate tax estimator', GT.toolUrl('estate')]] });
      }
    }

    if (a.goal === 'income') {
      recs.push({ score: 92, title: 'Explore a gift that pays you income', tag: 'Talk with an advisor',
        why: 'Charitable gift annuities and charitable remainder trusts let you make a gift now, receive payments for life or a term of years, and take a partial deduction. ' + (o.offersGiftAnnuities ? '{{Org}} can issue gift annuities directly.' : '{{Org}} does not currently issue gift annuities itself, but a community foundation or your advisor can set one up that ultimately benefits {{org}}.'),
        next: 'Use the illustrator to see ballpark numbers, then ask your advisor which vehicle fits.',
        links: [['Life-income gift illustrator', GT.toolUrl('lifeincome')]] });
      qs.push('Is a charitable gift annuity or a charitable remainder trust a better fit for my income needs and my heirs?');
      qs.push('If I funded a life-income gift with appreciated stock, how would the capital gains be treated?');
    }

    if (has('cash') && a.goal !== 'later') {
      var ni = t.charitable.nonItemizer;
      var cashWhy = a.itemize === 'no'
        ? 'Starting in ' + t.taxYear + ', you can deduct up to ' + money(ni.single) + ' (' + money(ni.mfj) + ' for joint filers) of cash gifts even without itemizing.'
        : 'A gift today is the fastest way to make an impact. If you itemize, gifts above ½% of your adjusted gross income are deductible.';
      recs.push({ score: a.size === 's' ? 80 : 45, title: 'Make a gift online today', tag: 'Simple',
        why: cashWhy + (a.size === 's' ? ' Monthly giving turns a modest amount into steady, year-round support.' : ''),
        next: 'Give once or set up a monthly gift in about a minute.',
        links: [['Give now', u.donate], ['Monthly giving calculator', GT.toolUrl('monthly')]] });
      if (big && a.itemize !== 'yes') {
        recs.push({ score: 70, title: 'Consider “bunching” several years of giving', tag: 'Tax idea',
          why: 'If you normally take the standard deduction, combining two or three years of gifts into one year — often through a donor-advised fund — can lift you over the itemizing threshold and save real money, while you keep supporting {{org}} every year.',
          next: 'Compare an every-year plan with a bunched plan.',
          links: [['Bunching comparison', GT.toolUrl('bunching')]] });
        qs.push('Would bunching my charitable gifts into one tax year let me itemize, and is a donor-advised fund the right way to do it?');
      }
      if (a.itemize === 'yes' || a.itemize === 'unsure') qs.push('Am I better off itemizing this year, and how does the ½%-of-AGI floor on charitable deductions affect me?');
    }

    if (has('other')) {
      recs.push({ score: 65, title: 'Talk with us about real estate, business interests, or other property', tag: 'Let’s talk',
        why: 'Gifts of property can be powerful and tax-efficient, but each one is different and needs an appraisal and a conversation before anything is transferred.',
        next: 'Email ' + o.contactEmail + ' and we will walk through it with you and your advisors.',
        links: [['Email the giving team', 'mailto:' + o.contactEmail]] });
      qs.push('What appraisal and paperwork does the IRS require for a gift of property, and what is the deduction based on?');
    }

    if (o.features && o.features.ndCredit && (a.nd === 'yes' || a.nd === 'unsure') && (big || a.size === 'm' || a.goal === 'income')) {
      var nd = t.ndCredit;
      recs.push({ score: a.nd === 'yes' ? 88 : 58, title: 'Claim North Dakota’s 40% charitable giving tax credit', tag: a.nd === 'yes' ? 'Strong fit' : 'If you pay ND tax',
        why: 'Gifts of ' + money(nd.minGift) + ' or more to {{org}}’s endowment — and planned gifts like gift annuities or remainder trusts — earn a North Dakota income tax credit of ' + pctFmt(nd.rate) + ' of the gift, up to ' + money(nd.maxIndividual) + ' per person or ' + money(nd.maxJoint) + ' for couples filing jointly, with a three-year carryforward. Because North Dakota’s income-tax rates are so low, the credit is worth many times what a deduction alone would save on the state return' + (a.goal === 'income' ? ', and a life-income gift qualifies with no minimum' : '') + '. Combined with federal benefits, a large gift can cost less than half its face value.',
        next: 'Run the numbers, then ask us how to designate your gift to the endowment so it qualifies.',
        links: [['ND tax credit calculator', GT.toolUrl('ndcredit')], ['Email the giving team', 'mailto:' + o.contactEmail]] });
      qs.push('Do I have enough North Dakota tax liability over the next four years to use the full 40% credit, and how does the credit affect my federal deduction?');
    }

    if (a.match === 'yes' || a.match === 'unsure') {
      recs.push({ score: 40, title: 'Double your gift with an employer match', tag: 'Free money',
        why: 'Many employers match gifts to nonprofits like {{org}} — sometimes 2:1 — and some match retirees’ gifts too.',
        next: 'Check your HR portal or the matching gifts page and submit the request after you give.',
        links: [['Matching gifts', u.matching], ['Matching gift impact', GT.toolUrl('matching')]] });
    }

    if (!recs.length) {
      recs.push({ score: 50, title: 'Start with a conversation', tag: 'Next step',
        why: 'Every situation is a little different. A short email is often the fastest way to find the right fit.',
        next: 'Email ' + o.contactEmail + '.', links: [['Email the giving team', 'mailto:' + o.contactEmail], ['Ways to give', u.support]] });
    }
    if (!qs.length) qs.push('Which of my assets would be most tax-efficient to give, now or later?');
    qs.push('How would this gift fit with the rest of my financial and estate plan?');
    recs.sort(function (x, y) { return y.score - x.score; });
    return { recs: recs, qs: qs };
  }

  GT.register('navigator', {
    title: 'Find the right way to give',
    intro: 'Answer a few quick questions and we’ll point you to the giving options that fit your situation — plus the questions worth asking your advisor.',
    disclaimerExtra: 'The Navigator suggests options to explore; it does not recommend a specific transaction.',
    render: function (root) {
      var a = GT.state('navigator', { goal: '', assets: [], age: '', itemize: '', size: '', nd: '', match: '', done: false }), step = 0; this.getState = function () { return a; };
      var view = h('div.section'), first = true; root.appendChild(view);

      function progress() { return h('div.progress', STEPS.map(function (_, i) { return h('span' + (i <= step ? '.on' : '')); })); }
      function renderStep() {
        GT.clear(view);
        var s = STEPS[step];
        var ctrl = s.type === 'checks'
          ? GT.checks({ options: s.options, value: a.assets, onChange: function (v) { a.assets = v; } })
          : GT.radios({ options: s.options, value: a[s.key], stacked: true, onChange: function (v) { a[s.key] = v; setTimeout(next, 180); } });
        var nextBtn = GT.button(step === STEPS.length - 1 ? 'See my options' : 'Continue', next, 'primary');
        var back = step > 0 ? GT.button('Back', function () { step--; renderStep(); }, 'secondary') : null;
        GT.append(view, [progress(), h('p.eyebrow', 'Question ' + (step + 1) + ' of ' + STEPS.length), h('h3.question', s.q), h('p.help', s.help), ctrl.el, h('div.actions', [back, nextBtn])]);
        if (!first) view.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        first = false;
      }
      function next() {
        var s = STEPS[step];
        if (s.type === 'radio' && !a[s.key]) return;
        if (s.type === 'checks' && !a.assets.length) { a.assets = ['cash']; }
        if (step < STEPS.length - 1) { step++; renderStep(); } else { a.done = true; renderResults(); }
      }
      function renderResults() {
        GT.clear(view);
        var r = recommend(a);
        GT.append(view, [
          h('p.eyebrow', 'Your options'),
          h('h3.question', 'Here’s where we’d start'),
          h('p.help', 'Ranked for your answers. Each card links to {{org}} page with instructions and, where useful, a calculator to test the idea with your own numbers.'),
          r.recs.map(function (rec, i) {
            return h('div.rec' + (i === 0 ? '.top' : ''), [
              h('span.tag', (i === 0 ? '★ ' : '') + rec.tag), h('h4', rec.title), h('p', rec.why), h('p', { html: '<b>Next step:</b> ' + rec.next }),
              h('div.actions', rec.links.map(function (l, j) { return GT.linkBtn(l[0], l[1], j === 0 ? 'primary' : 'secondary'); }))
            ]);
          }),
          GT.advisorQuestions(r.qs),
          GT.contactLine(),
          h('div.actions', [GT.button('Start over', function () { Object.assign(a, { goal: '', assets: [], age: '', itemize: '', size: '', nd: '', match: '', done: false }); step = 0; renderStep(); }, 'secondary')])
        ]);
        view.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      if (a.done && a.goal) renderResults(); else renderStep();
    }
  });
})(window.TRPLGivingTools);

/* @tool North Dakota Charitable Giving Tax Credit
 * Estimates the 40% ND income-tax credit for gifts to a qualified endowment
 * fund (or the deduction portion of a planned gift), how much of it a donor
 * can use given their ND tax, the federal deduction interplay, and the net
 * cost of the gift. N.D.C.C. § 57-38-01.21. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  function ndTax(taxable, status) {
    var b = T().ndBrackets[status] || T().ndBrackets.single, tax = 0, lo = 0;
    for (var i = 0; i < b.length; i++) { var hi = b[i][0]; if (taxable > lo) tax += (Math.min(taxable, hi) - lo) * b[i][1]; lo = hi; if (taxable <= hi) break; }
    return tax;
  }
  function ndMarginal(taxable, status) {
    var b = T().ndBrackets[status] || T().ndBrackets.single;
    for (var i = 0; i < b.length; i++) if (taxable <= b[i][0]) return b[i][1];
    return b[b.length - 1][1];
  }

  GT.register('ndcredit', {
    title: 'North Dakota’s 40% tax credit for endowment gifts',
    intro: 'North Dakota taxpayers who give $5,000 or more to a qualified endowment fund — or make a planned gift such as a gift annuity or remainder trust — can claim a state income tax credit worth 40% of the gift, up to $10,000 per person ($20,000 for couples filing jointly). Businesses, trusts, and estates can claim it too. See what your gift could really cost.',
    disclaimerExtra: 'The credit is nonrefundable: it offsets North Dakota income tax you would otherwise owe, with unused amounts carried forward up to three years. It generally requires North Dakota tax liability; nonresidents with North Dakota-source income should ask their preparer how credits apply to them. The Tax Department’s guidance does not say whether the endowment and planned-gift caps are separate when both kinds of gift are made in one year, so these estimates never combine them. Federal figures assume the IRS rule that reduces a charitable deduction by state credits received (Treas. Reg. § 1.170A-1(h)(3)).',
    render: function (root) {
      var t = T(), o = ORG(), c = t.ndCredit;
      var s = GT.state('ndcredit', { who: 'individual', entity: 'passthrough', kind: 'endowment', status: 'mfj', gift: 25000, deduction: 40000, ndIncome: 150000, rate: '0.24', itemize: 'no', saltRoom: false });
      var out = h('div.section');
      var ctl = {
        who: GT.radios({ options: [['individual', 'An individual or couple'], ['business', 'A business, trust, or estate']], value: 'individual', onChange: function (v) { s.who = v; toggle(); calc(); } }),
        entity: GT.select({ options: c.entityTypes, value: 'passthrough', onChange: function (v) { s.entity = v; calc(); } }),
        kind: GT.radios({ stacked: true, options: [
          ['endowment', '<b>An outright gift to the endowment</b> — cash, stock, or other assets given now to {{org}}’s permanent endowment fund'],
          ['planned', '<b>A planned gift</b> — a charitable gift annuity, remainder trust, lead trust, life estate, or paid-up life insurance policy']], value: 'endowment', onChange: function (v) { s.kind = v; toggle(); calc(); } }),
        status: GT.select({ options: GT.FILING, value: 'mfj', onChange: function (v) { s.status = v; calc(); } }),
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        deduction: GT.moneyInput({ value: s.deduction, onChange: function (v) { s.deduction = v; calc(); } }),
        ndIncome: GT.moneyInput({ value: s.ndIncome, onChange: function (v) { s.ndIncome = v; calc(); } }),
        rate: GT.select({ options: GT.BRACKETS(), value: '0.24', onChange: function (v) { s.rate = v; calc(); } }),
        itemize: GT.radios({ options: [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']], value: 'no', onChange: function (v) { s.itemize = v; calc(); } }),
        saltRoom: GT.checkbox('I itemize and my state and local taxes are <b>below</b> the federal SALT cap (' + money(t.salt.cap.mfj) + ')', { onChange: function (v) { s.saltRoom = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      var statusField = GT.field('Filing status', ctl.status);
      var entityField = GT.field('What kind of entity?', ctl.entity, 'The planned-gift credit is for individuals; entities claim the endowment credit, capped at ' + money(c.maxBusiness) + ' per entity per year, with no ' + money(c.minGift) + ' minimum.');
      var giftField = GT.field('Gift to the endowment', ctl.gift, 'Individuals must give at least ' + money(c.minGift) + ' in a year (one gift or several) to qualify. A gift of ' + money(c.maxIndividual / c.rate) + ' earns the full ' + money(c.maxIndividual) + ' credit for one person; ' + money(c.maxJoint / c.rate) + ' earns ' + money(c.maxJoint) + ' for a couple filing jointly.');
      var dedField = GT.field('Federal charitable deduction for the planned gift', ctl.deduction, 'The credit is 40% of the <i>deductible portion</i> of a planned gift — the present value of what {{org}} will eventually receive — not the whole amount you transfer. The <a href="' + GT.toolUrl('lifeincome') + '" target="_blank" rel="noopener">life-income illustrator</a> estimates it.');
      var ndField = GT.field('Your North Dakota taxable income', ctl.ndIncome, 'North Dakota starts from federal taxable income. Used only to estimate how much of the credit you can use this year versus carry forward.');
      var rateField = GT.field('Your federal tax bracket', ctl.rate);
      var itemField = GT.field('Do you itemize federal deductions?', ctl.itemize);
      var saltField = h('div', [ctl.saltRoom.el]);
      function toggle() {
        var biz = s.who === 'business';
        giftField.style.display = s.kind === 'endowment' || biz ? '' : 'none';
        dedField.style.display = s.kind === 'planned' && !biz ? '' : 'none';
        statusField.style.display = biz ? 'none' : '';
        entityField.style.display = biz ? '' : 'none';
        rateField.style.display = biz ? 'none' : '';
        itemField.style.display = biz ? 'none' : '';
        saltField.style.display = biz ? 'none' : '';
        ndField.style.display = biz ? 'none' : '';
      }
      GT.append(root, [
        GT.field('Who is making the gift?', ctl.who),
        h('div', { id: 'trpl-nd-kind' }, [GT.field('What kind of gift?', ctl.kind)]),
        h('div.grid', [entityField, statusField, giftField, dedField, ndField, rateField, itemField]),
        saltField,
        out
      ]);

      function calc() {
        GT.clear(out);
        var biz = s.who === 'business';
        var kind = biz ? 'endowment' : s.kind;
        var ENTITY = {
          ccorp: { who: 'The corporation', how: 'Claimed on the corporation’s North Dakota return against its own tax; unused credit carries forward ' + c.carryforwardYears + ' years.' },
          passthrough: { who: 'The owners', how: 'The entity passes its share of the credit to shareholders, partners, or members, who claim it on their own North Dakota returns.' },
          trust: { who: 'The trust or its beneficiaries', how: 'Claimed against the trust’s North Dakota fiduciary tax, or passed to beneficiaries with distributed income — the trustee’s preparer decides which.' },
          estate: { who: 'The estate or its heirs', how: 'An estate that gives to the endowment from estate assets can claim the credit against North Dakota fiduciary income tax, or pass it through to beneficiaries.' },
          bank: { who: 'The institution', how: 'Claimed against North Dakota financial institution tax.' }
        };
        var base = kind === 'endowment' ? s.gift : s.deduction;        // amount the 40% applies to
        var cap = biz ? c.maxBusiness : (s.status === 'mfj' ? c.maxJoint : c.maxIndividual);
        var tooSmall = !biz && kind === 'endowment' && s.gift < c.minGift;
        var credit = tooSmall ? 0 : Math.min(base * c.rate, cap);
        // Entity tax varies (C-corp rates, pass-through to owners), so for a business we show the credit without estimating liability.
        var ndLiab = biz ? credit : ndTax(s.ndIncome, s.status);
        var useNow = Math.min(credit, ndLiab), carry = credit - useNow;
        var yearsToUse = ndLiab > 0 ? Math.ceil(credit / ndLiab) : Infinity;
        var usable = ndLiab > 0 ? Math.min(credit, ndLiab * (1 + c.carryforwardYears)) : 0;
        var lost = credit - usable;

        // Federal interplay (individuals): deduction reduced by the credit; SALT safe harbor may recover it
        var r = parseFloat(s.rate), dr = GT.deductionRate(r);
        var fedDed = 0, fedNote = '';
        if (!biz) {
          var reduced = Math.max(0, base - credit);
          if (s.itemize === 'yes') {
            var floorHit = Math.max(0, reduced - t.charitable.itemizerFloorPct * s.ndIncome * 1.1); // rough AGI proxy
            fedDed = (Math.min(reduced, floorHit) + (s.saltRoom ? credit : 0)) * dr;
            fedNote = 'Deduction reduced from ' + money(base) + ' to ' + money(reduced) + ' because of the state credit' + (s.saltRoom ? '; the ' + money(credit) + ' difference is treated as state tax paid under the IRS safe harbor.' : '. If your SALT deduction is under the cap, the safe harbor may let you deduct the difference as state tax instead.');
          } else {
            fedDed = GT.nonItemizerDeduction(kind === 'endowment' ? reduced : 0, s.status) * r;
            fedNote = 'Taking the standard deduction: only the ' + money(t.charitable.nonItemizer[s.status]) + ' non-itemizer deduction applies' + (kind === 'planned' ? ' (cash gifts only, so not to a planned gift)' : '') + '.';
          }
        }
        var gross = kind === 'endowment' ? s.gift : s.deduction;
        var netCost = gross - usable - fedDed;

        GT.append(out, [
          tooSmall ? GT.callout('warn', '<p><b>Below the minimum.</b> Individuals must give at least ' + money(c.minGift) + ' to a qualified endowment in a tax year to claim the credit. Several gifts during the year can be combined to reach it — or a gift of appreciated stock can get you there tax-efficiently.</p>') : null,
          h('div.stats', [
            GT.stat('North Dakota tax credit', money(credit), credit >= cap ? 'The maximum — ' + money(cap) + (biz ? ' per entity' : s.status === 'mfj' ? ' for a couple filing jointly' : ' per taxpayer') + '.' : pct(c.rate, 0) + ' of ' + money(base) + '.', 'good'),
            !biz ? GT.stat('Usable this year', money(useNow), ndLiab > 0 ? 'Against an estimated ' + money(ndLiab) + ' of North Dakota tax.' : 'No North Dakota tax estimated at this income.', useNow > 0 ? 'good' : 'muted') : GT.stat('Who uses it', ENTITY[s.entity].who, ENTITY[s.entity].how, 'muted'),
            !biz ? GT.stat('Carried forward', money(carry), carry > 0 ? (isFinite(yearsToUse) ? 'Used over about ' + Math.min(yearsToUse, 4) + ' years; up to ' + c.carryforwardYears + ' carryforward years allowed.' : 'Needs North Dakota tax to use.') : 'Nothing to carry forward.', carry > 0 ? 'highlight' : 'muted') : null,
            !biz ? GT.stat('Federal tax saved (est.)', money(fedDed), fedNote, 'muted') : null,
            GT.stat('Net cost of your ' + money(gross) + ' gift', money(Math.max(0, netCost)), 'After the ' + money(usable) + ' of credit you can realistically use' + (!biz && fedDed > 0 ? ' and ' + money(fedDed) + ' in federal savings' : '') + '.', 'highlight')
          ]),
          GT.bars([{ label: 'Your gift', value: gross, tone: 'muted' }, { label: 'ND credit (usable)', value: usable, tone: 'good' }, !biz ? { label: 'Federal savings', value: fedDed, tone: 'good' } : null, { label: 'Net cost to you', value: Math.max(0, netCost), tone: 'highlight' }].filter(Boolean)),
          lost > 0 ? GT.callout('warn', '<p>About <b>' + money(lost) + '</b> of the credit would expire unused after the three carryforward years at this level of North Dakota income. Splitting the gift across two tax years, or giving as a couple filing jointly, can capture more of it.</p>') : null,
          !biz && ndLiab === 0 ? GT.callout('warn', '<p><b>This credit only helps if you owe North Dakota income tax.</b> At the income entered, North Dakota tax is zero — the credit would have no value. If you live elsewhere, your own state may have similar incentives; the federal benefits of endowment and planned gifts still apply.</p>') : null,
          kind === 'endowment' && !tooSmall && credit < cap && !biz ? GT.callout('info', 'A gift of <b>' + money(cap / c.rate) + '</b> would earn the full ' + money(cap) + ' credit' + (s.status !== 'mfj' ? '; couples filing jointly can claim up to ' + money(c.maxJoint) + ' on ' + money(c.maxJoint / c.rate) : '') + '.') : null,
          biz && (s.entity === 'estate' || s.entity === 'trust') ? GT.callout('info', '<p><b>For estates and trusts.</b> A gift to the endowment made from ' + (s.entity === 'estate' ? 'estate assets during administration — including one directed by the will —' : 'trust assets') + ' can earn this credit against North Dakota fiduciary income tax. Whether the credit is worth claiming depends on how much North Dakota income the ' + s.entity + ' has before it closes, so the ' + (s.entity === 'estate' ? 'executor and the estate’s attorney' : 'trustee') + ' should raise it with the preparer early. A ' + money(c.maxBusiness) + ' credit is the most the ' + s.entity + ' can claim in a year.</p>') : null,
          !biz && !tooSmall && credit > 0 ? (function () {
            var mr = ndMarginal(s.ndIncome, s.status), dedValue = base * mr, mult = dedValue > 0 ? Math.round(credit / dedValue) : 0;
            return GT.callout('info', '<p><b>Why the credit matters more in North Dakota than a deduction.</b> The state’s income-tax rates top out at ' + pct(t.ndBrackets.mfj[t.ndBrackets.mfj.length - 1][1], 1) + ', so the same ' + money(base) + ' given outright would save at most about <b>' + money(dedValue) + '</b> of North Dakota tax' + (mr === 0 ? ' — nothing at your income' : '') + ', and only if you itemize. Directed to the endowment' + (kind === 'planned' ? ' or made as a planned gift' : '') + ', it earns a credit of <b>' + money(credit) + '</b>' + (mult > 1 ? ' — roughly ' + mult + ' times more' : '') + '.</p>');
          })() : null,
          GT.callout('good', '<p><b>Stack the benefits.</b> Give appreciated stock to the endowment and you avoid capital gains tax, may deduct it federally (net of the credit), and claim the 40% state credit. A qualified charitable distribution from an IRA (age 70½+) can also fund the endowment and earn the credit; it stays out of your <i>federal</i> income.</p><p><b>No double-dip on the state return:</b> North Dakota adds the federally deducted portion of the gift — or the IRA amount excluded federally — back to state taxable income (Form ND-1, line 2). At North Dakota’s 1.95–2.5% rates that costs a few hundred dollars at most against a credit worth thousands.</p>'),
          o.ndEndowment.confirmed && o.ndEndowment.fundName
            ? GT.callout('info', '<p>Gifts designated to the <b>' + o.ndEndowment.fundName + '</b> qualify. Please note “endowment” on your gift so it is recorded correctly, and keep {{org}}’s acknowledgment for your ' + (kind === 'endowment' ? c.formEndowment : c.formPlanned) + '.</p>')
            : GT.callout('warn', '<p><b>Before you count on the credit:</b> it applies only to gifts directed to a qualified endowment fund — a permanent, irrevocable fund that spends only its earnings. Please email <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a> and we will confirm how to designate your gift to {{org}}’s endowment so it qualifies.</p>'),
          GT.section('How to claim it', h('ol.steps', [
            GT.li('Make your gift to the ' + o.name + ' and designate it for the <b>endowment</b>' + (kind === 'planned' ? ', or complete the planned gift with your advisor' : '') + '. Ask us for the <b>qualification letter</b> — the schedule requires a statement from the nonprofit that it and the fund meet N.D.C.C. § 57-38-01.21 — and keep it with your acknowledgment.'),
            GT.li('File <b>' + (kind === 'endowment' ? c.formEndowment : c.formPlanned) + '</b> with your North Dakota return' + (biz ? ' (Schedule QEC for entities)' : '') + '. The statute is ' + c.statute + '.' + (biz && s.entity === 'passthrough' ? ' Owners receive their share on the North Dakota Schedule K-1.' : '')),
            GT.li('If the credit exceeds your North Dakota tax, carry the balance forward — up to ' + c.carryforwardYears + ' more years.'),
            GT.li('On your federal return, reduce the charitable deduction by the credit (your preparer will know the rule) — or use the SALT safe harbor if you have room under the cap.')
          ])),
          (!biz && kind === 'endowment' && !tooSmall) ? worksheet(credit, base, cap, ndLiab) : null,
          h('div.actions', [GT.linkBtn('Give to the endowment', o.ndEndowment.giveUrl || o.urls.donate, 'primary'), GT.linkBtn('Stock gift calculator', GT.toolUrl('stock'), 'secondary'), GT.linkBtn('ND Tax Commissioner: endowment credit', 'https://www.tax.nd.gov/income-tax-incentives/endowment-fund-contribution-tax-credit', 'secondary')]),
          GT.advisorQuestions([
            'Does my gift qualify — is the fund a “qualified endowment” under N.D.C.C. § 57-38-01.21, and have I met the ' + money(c.minGift) + ' minimum this year?',
            'How much North Dakota tax will I owe this year and the next three, and should I size or split the gift to use the whole credit?',
            'How does the credit reduce my federal charitable deduction, and can I use the SALT safe harbor for the difference?',
            'Would a QCD from my IRA or a gift of appreciated stock to the endowment be better than cash?',
            'For a planned gift, what is the deductible portion the 40% applies to, and which year do I claim it?',
            biz ? 'Which of my entities should make the gift, and how does the credit flow through to owners?' : 'If I file jointly, can we claim up to ' + money(c.maxJoint) + '?',
            biz && s.entity === 'estate' ? 'Can the estate claim the credit for the bequest to the endowment, and should the distribution be made while the estate is still open?' : null,
            !biz ? 'If I make an outright endowment gift and a planned gift in the same year, are the ' + money(c.maxIndividual) + ' caps separate or combined?' : null
          ]),
          GT.contactLine()
        ]);
      }
      /* ---- Pre-filled Schedule ND-1QEC worksheet (client-side, nothing uploaded) ---- */
      var ws = { name: '', carry: 0 };
      var wsName = GT.numberInput({ value: '', placeholder: 'As shown on your return (optional)' }); wsName.input.type = 'text'; wsName.input.autocomplete = 'name'; wsName.input.addEventListener('input', function () { ws.name = wsName.input.value; });
      var wsCarry = GT.moneyInput({ value: 0, onChange: function (v) { ws.carry = v; } });
      var wsStatus = h('p.help');
      function worksheet(credit, base, cap, ndLiab) {
        var f = t.ndForms.qec;
        var btn = GT.button('Download pre-filled ' + f.title + ' (' + f.formYear + ')', function () { fillQEC(credit, base, cap, ndLiab, btn); }, 'primary');
        return GT.section('Draft your ' + f.title, [
          h('p.help', { html: 'We can pre-fill the state’s own fillable ' + f.title + ' with the numbers above so you or your preparer can finish it. The PDF is built in your browser — nothing you type is sent anywhere. Lines 10–16 (the North Dakota add-back) depend on your federal Schedule A, so those are left for your preparer.' }),
          h('div.grid', [GT.field('Your name', wsName), GT.field('Unused credit carried over from earlier years', wsCarry, 'From line 9 of last year’s schedule, if any.')]),
          h('div.actions', [btn, GT.linkBtn('Blank form at tax.nd.gov', f.source, 'secondary')]),
          wsStatus
        ]);
      }
      function loadPdfLib() {
        return new Promise(function (res, rej) {
          if (window.PDFLib) return res(window.PDFLib);
          var sc = document.createElement('script'); sc.src = GT.base + 'vendor/pdf-lib.min.js'; sc.async = true;
          sc.onload = function () { res(window.PDFLib); }; sc.onerror = function () { rej(new Error('pdf-lib failed to load')); };
          document.head.appendChild(sc);
        });
      }
      function money0(n) { return Math.round(n).toLocaleString('en-US'); }
      function fillQEC(credit, base, cap, ndLiab, btn) {
        var f = t.ndForms.qec, F = f.fields;
        btn.disabled = true; wsStatus.textContent = 'Preparing your worksheet…';
        var eligible = Math.min(base, t.ndCredit.eligibleContributionCap[s.status]);
        var l5 = eligible * t.ndCredit.rate, l6 = ws.carry, l7 = l5 + l6, l8 = Math.min(l7, ndLiab), l9 = l7 - l8;
        Promise.all([loadPdfLib(), fetch(GT.base + f.file).then(function (r) { if (!r.ok) throw new Error('form not found'); return r.arrayBuffer(); })])
          .then(function (rs) {
            var PDFLib = rs[0];
            return PDFLib.PDFDocument.load(rs[1]).then(function (doc) {
              var form = doc.getForm();
              function set(k, v, size) { try { var fld = form.getTextField(F[k]); fld.setText(String(v)); if (size) fld.setFontSize(size); } catch (e) { /* field missing on this form year */ } }
              set('name', ws.name); set('fundName', (o.ndEndowment.fundName || o.name + ' Endowment Fund'), 7); set('fundAddress', o.address, 7); set('amount', money0(base));
              set('l2', money0(base)); set('l3', money0(t.ndCredit.eligibleContributionCap[s.status])); set('l4', money0(eligible)); set('l5', money0(l5));
              set('l6', money0(l6)); set('l7', money0(l7)); set('l8', money0(l8)); set('l9', money0(l9));
              var page = doc.getPages()[0], font = null;
              return doc.embedFont(PDFLib.StandardFonts.HelveticaBold).then(function (fnt) {
                page.drawText(GT.pdfSafe('DRAFT WORKSHEET — prepared with {{org}}’s giving tools on ' + new Date().toLocaleDateString('en-US') + '. Estimates only; review with your tax preparer before filing.'), { x: 36, y: page.getHeight() - 24, size: 8, font: fnt, color: PDFLib.rgb(0.82, 0.46, 0.34) });
                return doc.save();
              });
            });
          })
          .then(function (bytes) {
            var blob = new Blob([bytes], { type: 'application/pdf' }), url = URL.createObjectURL(blob);
            var a = h('a', { href: url, download: 'Schedule-ND-1QEC-' + f.formYear + '-draft.pdf' }); document.body.appendChild(a); a.click(); document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            wsStatus.innerHTML = 'Downloaded. Line 8 uses your <b>estimated</b> North Dakota tax (' + money(ndLiab) + '); your preparer will replace it with the actual figure and complete lines 10–16. Also attach {{org}}’s qualification letter.';
          })
          .catch(function (e) { wsStatus.textContent = 'Sorry — the worksheet could not be prepared (' + e.message + '). Use the blank form link instead.'; })
          .then(function () { btn.disabled = false; });
      }
      toggle(); calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool IRA Qualified Charitable Distribution Calculator
 * Shows whether a visitor is eligible for a QCD, estimates their RMD, and
 * compares giving straight from the IRA with withdrawing and giving cash. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  GT.register('qcd', {
    title: 'Give from your IRA',
    intro: 'If you are 70½ or older, a Qualified Charitable Distribution (QCD) sends money from your IRA directly to {{org}} — and it never counts as taxable income. See what that could mean for you.',
    disclaimerExtra: 'RMD estimates use the IRS Uniform Lifetime Table and your age this year; your custodian’s figure governs. QCDs must go directly from the custodian to the charity and cannot fund a donor-advised fund.',
    render: function (root) {
      var t = T(), o = ORG();
      var s = GT.state('qcd', { age: 73, status: 'mfj', rate: '0.22', balance: 500000, gift: 10000, itemize: 'no', agi: 120000 });
      var out = h('div.section');
      var ctl = {
        age: GT.numberInput({ min: 18, max: 110, value: s.age, onChange: function (v) { s.age = v; calc(); } }),
        status: GT.select({ options: GT.FILING, value: s.status, onChange: function (v) { s.status = v; calc(); } }),
        rate: GT.select({ options: GT.BRACKETS(), value: s.rate, onChange: function (v) { s.rate = v; calc(); } }),
        balance: GT.moneyInput({ value: s.balance, onChange: function (v) { s.balance = v; calc(); } }),
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        itemize: GT.radios({ options: [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']], value: s.itemize, onChange: function (v) { s.itemize = v; calc(); } }),
        agi: GT.moneyInput({ value: s.agi, onChange: function (v) { s.agi = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      GT.append(root, [
        h('div.grid', [
          GT.field('Your age this year', ctl.age, 'QCDs begin at 70½. Required minimum distributions begin at ' + t.qcd.rmdAge + ' (' + t.qcd.rmdAgeBornAfter1959 + ' if you were born in 1960 or later).'),
          GT.field('Filing status', ctl.status),
          GT.field('Your federal tax bracket', ctl.rate, 'Your best guess is fine.'),
          GT.field('IRA balance (traditional, rollover, SEP or SIMPLE)', ctl.balance, 'Optional — used only to estimate your required minimum distribution. Employer plans such as 401(k)s cannot make QCDs directly.'),
          GT.field('Gift you are considering', ctl.gift),
          GT.field('Approximate adjusted gross income', ctl.agi, 'Used for the ½%-of-AGI floor that applies to itemized charitable deductions.'),
          GT.field('Do you itemize deductions?', ctl.itemize)
        ]),
        out
      ]);

      function calc() {
        GT.clear(out);
        var age = s.age, gift = s.gift, r = parseFloat(s.rate);
        if (age < t.qcd.minAge) {
          var wait = Math.ceil(t.qcd.minAge - age);
          GT.append(out, [
            GT.callout('warn', '<p><b>Not eligible yet.</b> QCDs are available once you reach 70½ — about ' + wait + ' year' + (wait === 1 ? '' : 's') + ' from now.</p><p>In the meantime, two ideas: naming {{org}} as a <b>beneficiary of the IRA</b> is one of the most tax-efficient legacy gifts available, and if you own <b>appreciated stock</b>, giving shares is usually better than giving cash.</p>'),
            h('div.actions', [GT.linkBtn('Beneficiary designation guide', GT.toolUrl('beneficiary'), 'primary'), GT.linkBtn('Stock gift calculator', GT.toolUrl('stock'), 'secondary')]),
            GT.advisorQuestions(['Which of my accounts should name a charity as beneficiary, and which should go to family?', 'When I reach 70½, how should QCDs fit into my withdrawal plan?'])
          ]);
          return;
        }
        var limit = t.qcd.annualLimit, capped = Math.min(gift, limit), over = gift > limit;
        var rmd = 0, factor = null;
        if (age >= t.qcd.rmdAge && s.balance > 0) { factor = t.uniformLifetime[Math.min(100, Math.max(72, Math.round(age)))]; rmd = s.balance / factor; }

        // Scenario A: QCD — excluded from income entirely
        var saveQCD = capped * r;
        // Scenario B: withdraw, give cash, deduct (if itemizing) or take the non-itemizer deduction
        var dedRate = GT.deductionRate(r);
        var saveCash, cashNote;
        if (s.itemize === 'yes') {
          var dedAmt = GT.charitableAfterFloor(capped, s.agi);
          saveCash = dedAmt * dedRate;
          cashNote = 'Itemizing: after the ½%-of-AGI floor, ' + money(dedAmt) + ' is deductible' + (dedRate < r ? ', and the deduction is worth at most 35¢ per dollar' : '') + '.';
        } else {
          var ni = GT.nonItemizerDeduction(capped, s.status);
          saveCash = ni * r;
          cashNote = (s.itemize === 'unsure' ? 'Assuming the standard deduction: ' : 'Taking the standard deduction: ') + 'only the ' + money(t.charitable.nonItemizer[s.status]) + ' non-itemizer deduction applies.';
        }
        var advantage = saveQCD - saveCash;
        var rows = [{ label: 'Give from IRA (QCD)', value: saveQCD, tone: 'good' }, { label: 'Withdraw, then give cash', value: saveCash, tone: 'muted' }];

        GT.append(out, [
          h('div.stats', [
            GT.stat('Estimated federal tax saved with a QCD', money(saveQCD), 'The ' + money(capped) + ' never enters your taxable income.', 'good'),
            GT.stat('Versus withdrawing and giving cash', money(saveCash), cashNote, 'muted'),
            GT.stat('QCD advantage', money(Math.max(0, advantage)), advantage > 0 ? 'Roughly ' + pct(advantage / capped, 1) + ' of the gift.' : 'About the same either way for this gift size.', 'highlight')
          ]),
          GT.bars(rows),
          rmd > 0 ? GT.callout('info', '<p><b>Your estimated ' + t.taxYear + ' required minimum distribution is about ' + money(rmd) + '</b> (balance ÷ ' + factor + ', the IRS Uniform Lifetime Table factor at age ' + Math.round(age) + '). ' + (capped >= rmd ? 'A QCD of ' + money(capped) + ' would satisfy the entire RMD' : 'A QCD of ' + money(capped) + ' would satisfy about ' + pct(capped / rmd, 0) + ' of it') + ' — without adding to your income.</p>') : (age >= t.qcd.rmdAge ? GT.callout('info', 'Enter your IRA balance above to estimate your required minimum distribution.') : GT.callout('info', 'You are eligible for QCDs now, though required minimum distributions do not begin until ' + t.qcd.rmdAge + '. Giving from the IRA today still keeps the amount out of your income and shrinks future RMDs.')),
          over ? GT.callout('warn', 'QCDs are capped at <b>' + money(limit) + ' per person</b> in ' + t.taxYear + ' (spouses with their own IRAs each have their own limit). The estimate above uses ' + money(limit) + '; the remainder could be given another way — appreciated stock is often the next-best choice.') : null,
          GT.callout('good', '<p><b>Why the QCD usually wins:</b> a deduction only helps if you itemize and only to the extent it clears the floor, while a QCD reduces income dollar-for-dollar. Lower adjusted gross income can also mean lower Medicare Part B and D premiums (IRMAA) and less of your Social Security being taxed — benefits this calculator does not count.</p>'),
          GT.section('How to make a QCD', h('ol.steps', [
            GT.li('Contact your IRA custodian and ask for a qualified charitable distribution payable to <b>' + o.name + '</b>, EIN <b>' + o.ein + '</b>, ' + o.address + '.'),
            GT.li('Ask that the check be sent directly to {{org}} (or to you, made out to {{org}} — you can forward it, but it must not be payable to you).'),
            h('li', { html: 'Email <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a> so we can watch for it — custodians often omit the donor’s name.' }),
            GT.li('Keep {{org}}’s acknowledgment letter for your tax records. Your custodian will report the distribution on Form 1099-R; you or your preparer mark it as a QCD on your return.')
          ])),
          h('div.actions', [GT.linkBtn('IRA giving instructions', o.urls.ira, 'primary'), GT.linkBtn('Email the giving team', 'mailto:' + o.contactEmail, 'secondary')]),
          letterSection(capped),
          GT.advisorQuestions([
            'How much of my ' + t.taxYear + ' RMD should I direct to charity as a QCD?',
            'Would lowering my AGI with a QCD reduce my Medicare IRMAA surcharge or the taxable share of my Social Security?',
            'I made deductible IRA contributions after age 70½ — does that reduce the amount I can treat as a QCD?',
            'Should I consider the one-time ' + money(t.qcd.splitInterestLimit) + ' QCD into a charitable gift annuity or remainder trust?',
            'Is my state’s treatment of QCDs the same as the federal treatment?'
          ]),
          GT.contactLine()
        ]);
      }
      /* ---- QCD request letter to the custodian ---- */
      var L = { donor: '', address: '', custodian: '', account: '' };
      function txt(ph, ac) { var i = GT.numberInput({ value: '', placeholder: ph }); i.input.type = 'text'; if (ac) i.input.autocomplete = ac; return i; }
      var lDonor = txt('Your full name', 'name'), lAddr = txt('Street, city, state, ZIP', 'street-address'), lCust = txt('e.g. Fidelity, Schwab, Vanguard, Edward Jones'), lAcct = txt('Last four digits are enough');
      var lStatus = h('p.help');
      function letterText(amount) {
        var d = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        return [d, '', (lCust.input.value || '[IRA custodian]') + '\nAttn: Retirement Distributions', '', 'Re: Qualified charitable distribution from IRA ending in ' + (lAcct.input.value || '[account]'),
          '', 'To whom it may concern:', '',
          'Please make a qualified charitable distribution under Internal Revenue Code § 408(d)(8) from my IRA in the amount of ' + money(amount) + ', payable to:', '',
          o.name + '\nTax ID (EIN) ' + o.ein + '\n' + o.address, '',
          'Please send the check directly to the address above (or to me, made payable to the ' + o.name + ', for forwarding). Do not withhold federal or state income tax from this distribution. Please include my name on the check or in the accompanying correspondence so {{org}} can identify the gift, and confirm the date the distribution is made so it can be applied to the ' + t.taxYear + ' tax year.', '',
          'Thank you.', '', '', (lDonor.input.value || '[Your name]') + '\n' + (lAddr.input.value || '[Your address]')].join('\n');
      }
      function letterSection(amount) {
        var btn = GT.button('Download letter (PDF)', function () {
          btn.disabled = true; lStatus.textContent = 'Preparing…';
          GT.makePDF({ title: 'Qualified charitable distribution request', subtitle: 'Letter to IRA custodian', blocks: GT.letterBlocks(letterText(amount)).concat([{ gap: 10 }, { sig: ['Signature', 'Date'] }]), disclaimer: false })
            .then(function (b) { GT.downloadBytes(b, 'qcd-request-letter.pdf'); lStatus.textContent = 'Downloaded. Many custodians also have their own QCD form — this letter works alongside it.'; })
            .catch(function (e) { lStatus.textContent = 'Could not build the PDF (' + e.message + '); use Copy text instead.'; })
            .then(function () { btn.disabled = false; });
        }, 'primary');
        return GT.section('Letter to your IRA custodian', [
          h('p.help', 'Fill in the blanks and download a ready-to-sign request for a ' + money(amount) + ' QCD payable to {{org}}. Nothing you type leaves your browser.'),
          h('div.grid', [GT.field('Your name', lDonor), GT.field('Your mailing address', lAddr), GT.field('IRA custodian', lCust), GT.field('Account number', lAcct)]),
          h('div.actions', [btn, GT.copyButton(function () { return letterText(amount); }, 'Copy letter text')]),
          lStatus
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);

/* @tool State-by-State Charitable Tax Benefits
 * An embeddable chart of how every state treats a charitable gift on its
 * income tax — with a dropdown to show just one state and what it means for
 * a gift to the organization. Data: TRPL_TAX.stateCharitable. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  var KINDS = {
    all: { label: 'All states' },
    none: { label: 'No income tax', short: 'No income tax', tone: 'muted', desc: 'No state income tax, so the federal rules are the whole story.' },
    nodeduct: { label: 'No charitable deduction', short: 'No deduction', tone: 'warn', desc: 'Has an income tax but gives no deduction or credit for charitable gifts.' },
    federal: { label: 'Follows the federal deduction', short: 'Itemizers deduct', tone: 'good', desc: 'Charitable gifts reduce state tax if you itemize, generally following the federal rules.' },
    nonitemizer: { label: 'Benefit without itemizing', short: 'Non-itemizers too', tone: 'highlight', desc: 'Gives a state benefit for charitable gifts even if you take the federal standard deduction.' },
    credit: { label: 'Credit instead of deduction', short: 'State credit', tone: 'highlight', desc: 'Turns charitable gifts into a state tax credit rather than a deduction.' }
  };

  function count(kind) { var S = T().stateCharitable; return Object.keys(S).filter(function (c) { return S[c].benefit === kind; }).length; }
  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function words(n) { return WORDS[n] || String(n); }

  GT.register('states', {
    title: 'What your state does with your gift',
    intro: 'Federal tax rules are the same everywhere; state rules are not. ' + words(count('none')).replace(/^./, function (c) { return c.toUpperCase(); }) + ' states have no income tax, ' + words(count('nodeduct')) + ' tax income but give nothing for charitable gifts, and a handful reward you even if you never itemize. Pick your state to see how a gift to {{org}} is treated where you live — and which giving method makes the most of it.',
    disclaimerExtra: function () { return 'State rules summarized from published guidance as of ' + T().stateCharitableAsOf + '; rates shown are the maximum state (or state plus city) benefit as a share of the gift, before federal effects. Legislatures change these every year. Your preparer has the final word on your state return.'; },
    render: function (root, GT, opts) {
      var t = T(), o = ORG(), S = t.stateCharitable;
      var codes = Object.keys(S).sort(function (a, b) { return S[a].name < S[b].name ? -1 : 1; });
      var s = GT.state('states', { st: '', kind: 'all' });
      var out = h('div.section');
      var ctl = {
        st: GT.select({ options: [['', 'Show all states']].concat(codes.map(function (c) { return [c, S[c].name]; })), value: '', onChange: function (v) { s.st = v; s.kind = 'all'; draw(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      var chips = h('div.chips');
      GT.append(root, [
        h('div.grid', [GT.field('Your state', ctl.st, 'Where you file your state income tax return.')]),
        chips, out
      ]);

      function deathTax(c) {
        var e = t.stateEstateTax[c], i = t.stateInheritanceTax.indexOf(c) >= 0;
        if (e && i) return 'Estate tax (exemption ' + money(e) + ') and inheritance tax';
        if (e) return 'Estate tax above ' + money(e);
        if (i) return 'Inheritance tax';
        return 'None';
      }
      function tag(kind) { return h('span.tag.' + (KINDS[kind].tone || 'muted'), KINDS[kind].short); }

      function drawChips() {
        GT.clear(chips);
        if (s.st) return;
        Object.keys(KINDS).forEach(function (k) {
          var n = k === 'all' ? codes.length : codes.filter(function (c) { return S[c].benefit === k; }).length;
          chips.appendChild(h('button.chip' + (s.kind === k ? '.on' : ''), { type: 'button', on: { click: function () { s.kind = k; draw(); } } }, KINDS[k].label + ' (' + n + ')'));
        });
      }

      function table(list) {
        return h('div.tablewrap', [h('table.trpl-table', [
          h('thead', [h('tr', [h('th', 'State'), h('th', 'Income tax'), h('th', 'Charitable gifts'), h('th.num', 'Top state benefit'), h('th', 'Estate or inheritance tax')])]),
          h('tbody', list.map(function (c) {
            var r = S[c];
            return h('tr', { on: { click: function () { s.st = c; ctl.st.input.value = c; draw(); } }, style: { cursor: 'pointer' } }, [
              h('td', [h('b', r.name)]),
              h('td', r.benefit === 'none' ? 'No' : 'Yes'),
              h('td', [tag(r.benefit)]),
              h('td.num', r.rate ? pct(r.rate, 2) : '—'),
              h('td', deathTax(c))
            ]);
          }))
        ])]);
      }

      function advice(c) {
        var r = S[c], items = [], links = [];
        var nd = c === 'ND' && o.features && o.features.ndCredit;
        if (r.benefit === 'none') {
          items.push('There is no state income tax to reduce, so your gift’s tax value is entirely federal: the non-itemizer deduction (' + money(t.charitable.nonItemizer.single) + ' single / ' + money(t.charitable.nonItemizer.mfj) + ' joint for cash gifts), itemized deductions above the ½%-of-AGI floor, or a QCD from your IRA.');
          items.push('Gifts of appreciated stock still avoid federal capital gains tax — and ' + r.name + ' has no capital gains tax to avoid, so the federal saving is the whole benefit.');
        } else if (r.benefit === 'nodeduct') {
          items.push(r.name + ' taxes your income but gives no deduction for gifts. ' + (r.retirementExempt ? (r.note || '') + ' Your gift’s tax value is federal: the non-itemizer deduction, itemized deductions, or a QCD.' : 'The one gift that <i>does</i> lower your state tax is a qualified charitable distribution from an IRA (age 70½+): the withdrawal never enters your income, so it is never taxed by the state either.' + (r.note ? ' ' + r.note : '')));
          items.push('Gifts of appreciated stock avoid capital gains tax at both levels, since ' + r.name + ' taxes gains as ordinary income.');
          links.push(['Give from your IRA', GT.toolUrl('qcd')], ['Stock gift calculator', GT.toolUrl('stock')]);
        } else if (r.benefit === 'nonitemizer') {
          items.push('You get a state benefit for giving even if you take the federal standard deduction — which most donors now do. ' + (r.note || ''));
          items.push('If you are close to itemizing, bunching two years of gifts into one can clear the federal threshold while ' + r.name + ' rewards you either way.');
          links.push(['Bunching comparison', GT.toolUrl('bunching')], ['Give from your IRA', GT.toolUrl('qcd')]);
        } else if (r.benefit === 'credit') {
          items.push(r.note || (r.name + ' uses a credit rather than a deduction.'));
          items.push('Credits are worth the same to every taxpayer regardless of bracket, so smaller, steady gifts capture the benefit as well as large ones. A monthly gift is a good fit.');
          links.push(['Monthly giving', GT.toolUrl('monthly')]);
        } else {
          items.push('Your gift reduces ' + r.name + ' tax when you itemize on the state return, worth up to about ' + pct(r.rate, 1) + ' of the gift on top of the federal saving.' + (r.note ? ' ' + r.note : ''));
          if (r.rate >= 0.07) { items.push('At ' + r.name + '’s rates, a gift of appreciated stock is worth noticeably more than the federal-only estimate: you avoid state capital gains tax too. Bunching gifts to itemize in alternate years also pays off more here than in low-rate states.'); links.push(['Stock gift calculator', GT.toolUrl('stock')], ['Bunching comparison', GT.toolUrl('bunching')]); }
          else if (!nd) { items.push('If you take the standard deduction, a QCD from your IRA (age 70½+) is the simplest way to get a state benefit, because the distribution is excluded from the income ' + r.name + ' starts from.'); links.push(['Give from your IRA', GT.toolUrl('qcd')]); }
        }
        if (nd) { items.push('<b>The big one:</b> North Dakota’s 40% credit for gifts to {{org}}’s endowment and for planned gifts — worth up to ' + money(t.ndCredit.maxIndividual) + ' per person or ' + money(t.ndCredit.maxJoint) + ' filing jointly, roughly twenty times what the deduction alone saves at North Dakota’s rates.'); links.unshift(['ND tax credit calculator', GT.toolUrl('ndcredit')]); }
        var dt = deathTax(c);
        if (dt !== 'None') { items.push(r.name + ' has ' + (dt.charAt(0).toLowerCase() + dt.slice(1)) + '. A gift in your will or a beneficiary designation to {{org}} reduces the taxable estate at the state level as well as the federal.'); links.push(['Estate tax estimator', GT.toolUrl('estate')]); }
        else items.push(r.name + ' has no estate or inheritance tax; only the federal estate tax (above ' + money(t.estate.exemption) + ') applies.');
        links.push(['Giving Navigator', GT.toolUrl('navigator')]);
        return { items: items, links: links };
      }

      function draw() {
        GT.clear(out); drawChips();
        if (s.st && S[s.st]) {
          var c = s.st, r = S[c], a = advice(c);
          GT.append(out, [
            h('div.stats', [
              GT.stat('State income tax', r.benefit === 'none' ? 'None' : 'Yes', r.benefit === 'none' ? 'Federal rules only.' : '', 'muted'),
              GT.stat('Charitable gifts', KINDS[r.benefit].short, KINDS[r.benefit].desc, KINDS[r.benefit].tone),
              GT.stat('Top state benefit', r.rate ? pct(r.rate, 2) : '—', r.rate ? 'Of each dollar given, at the highest rate.' : 'No state income-tax saving.', r.rate ? 'good' : 'muted'),
              GT.stat('Estate or inheritance tax', deathTax(c) === 'None' ? 'None' : 'Yes', deathTax(c) === 'None' ? '' : deathTax(c), deathTax(c) === 'None' ? 'muted' : 'warn')
            ]),
            GT.section('What it means for a gift to {{org}}', GT.list(a.items)),
            h('div.actions', a.links.map(function (l, i) { return GT.linkBtn(l[0], l[1], i === 0 ? 'primary' : 'secondary'); })),
            GT.button('Show all states', function () { s.st = ''; ctl.st.input.value = ''; draw(); }, 'link'),
            GT.advisorQuestions([
              'How does ' + r.name + ' treat my charitable gifts this year — deduction, subtraction, credit, or nothing — and does it matter whether I itemize federally?',
              'Would a qualified charitable distribution from my IRA lower my state tax as well as my federal tax?',
              'Does ' + r.name + ' tax capital gains as ordinary income, and how much would a gift of appreciated stock save me at the state level?',
              dt(c) ? 'Is my estate likely to owe ' + r.name + ' estate or inheritance tax, and how would a charitable bequest change that?' : 'Are there any ' + r.name + ' credits or incentives for gifts to out-of-state charities that I should know about?'
            ]),
            GT.contactLine()
          ]);
        } else {
          var list = s.kind === 'all' ? codes : codes.filter(function (x) { return S[x].benefit === s.kind; });
          GT.append(out, [
            s.kind !== 'all' ? GT.callout('info', '<b>' + KINDS[s.kind].label + '.</b> ' + KINDS[s.kind].desc) : null,
            table(list),
            h('p.help', { html: 'Tap a state for what it means for your gift. Rates are the top state (and city) benefit per dollar given, as of ' + t.stateCharitableAsOf + '. No state outside North Dakota offers a credit for gifts to {{org}}; the endowment credits in Montana, Iowa, Kentucky, Maryland, and Mississippi apply only to in-state organizations.' }),
            GT.contactLine()
          ]);
        }
        function dt(c) { return deathTax(c) !== 'None'; }
      }
      draw();
    }
  });
})(window.TRPLGivingTools);

/* @tool Appreciated Stock Gift Calculator
 * Compares giving shares directly with selling the shares and giving the
 * after-tax cash. */
(function (GT) {
  var h = GT.h, T = GT.T, ORG = GT.ORG, money = GT.money, pct = GT.pct;

  GT.register('stock', {
    title: 'Give stock instead of cash',
    intro: 'Giving shares you have held more than a year lets you skip the capital gains tax and, if you itemize, deduct the full market value. Compare the two paths with your own numbers.',
    disclaimerExtra: 'Assumes publicly traded securities held more than one year and given to a public charity. Deductions for appreciated property are limited to 30% of adjusted gross income per year, with a five-year carryover. Mutual-fund cost basis and wash-sale rules can complicate the picture — ask your advisor.',
    render: function (root) {
      var t = T(), o = ORG();
      var s = GT.state('stock', { fmv: 25000, basis: 8000, held: 'long', status: 'mfj', rate: '0.24', cg: '0.15', niit: false, state: 0, itemize: 'yes', agi: 200000 });
      var out = h('div.section');
      var ctl = {
        fmv: GT.moneyInput({ value: s.fmv, onChange: function (v) { s.fmv = v; calc(); } }),
        basis: GT.moneyInput({ value: s.basis, onChange: function (v) { s.basis = v; calc(); } }),
        held: GT.radios({ options: [['long', 'More than one year'], ['short', 'One year or less']], value: s.held, onChange: function (v) { s.held = v; calc(); } }),
        status: GT.select({ options: GT.FILING, value: s.status, onChange: function (v) { s.status = v; calc(); } }),
        rate: GT.select({ options: GT.BRACKETS(), value: s.rate, onChange: function (v) { s.rate = v; calc(); } }),
        cg: GT.select({ options: [['0', '0%'], ['0.15', '15%'], ['0.20', '20%']], value: s.cg, onChange: function (v) { s.cg = v; calc(); } }),
        niit: GT.checkbox('Add the 3.8% net investment income tax (applies above ' + money(t.niit.threshold.mfj) + ' MAGI for joint filers, ' + money(t.niit.threshold.single) + ' single)', { value: s.niit, onChange: function (v) { s.niit = v; calc(); } }),
        state: GT.percentInput({ value: s.state, max: 20, onChange: function (v) { s.state = v; calc(); } }),
        itemize: GT.radios({ options: [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']], value: s.itemize, onChange: function (v) { s.itemize = v; calc(); } }),
        agi: GT.moneyInput({ value: s.agi, onChange: function (v) { s.agi = v; calc(); } })
      };
      GT.applyState(ctl, s); this.getState = function () { return s; };
      GT.append(root, [
        h('div.grid', [
          GT.field('Current market value of the shares', ctl.fmv),
          GT.field('What you paid for them (cost basis)', ctl.basis, 'Your brokerage statement lists this. If you don’t know, a rough guess still shows the pattern.'),
          GT.field('How long have you held them?', ctl.held),
          GT.field('Filing status', ctl.status),
          GT.field('Your federal income tax bracket', ctl.rate),
          GT.field('Your long-term capital gains rate', ctl.cg, 'In ' + t.taxYear + ' the 15% rate begins at ' + money(t.ltcg[s.status][0]) + ' of taxable income and 20% at ' + money(t.ltcg[s.status][1]) + ' (joint filers: ' + money(t.ltcg.mfj[0]) + ' / ' + money(t.ltcg.mfj[1]) + ').'),
          GT.field('State capital gains / income tax rate (optional)', ctl.state, 'Enter your state’s income or capital gains tax rate, or leave at 0 if your state has none or you are unsure.'),
          GT.field('Approximate adjusted gross income', ctl.agi, 'For the ½%-of-AGI floor and the 30%-of-AGI limit.'),
          GT.field('Do you itemize deductions?', ctl.itemize)
        ]),
        h('div', [ctl.niit.el]),
        out
      ]);

      function calc() {
        GT.clear(out);
        var fmv = s.fmv, basis = Math.min(s.basis, s.fmv), gain = Math.max(0, fmv - basis), r = parseFloat(s.rate), cg = parseFloat(s.cg);
        var gainRate = (s.held === 'long' ? cg : r) + (s.niit ? t.niit.rate : 0) + s.state;
        var taxOnSale = gain * gainRate;
        var cashGift = fmv - taxOnSale;
        var dedRate = GT.deductionRate(r);
        var itemizing = s.itemize === 'yes';
        // deduction for shares: FMV if long-term, basis if short-term
        var dedShares = s.held === 'long' ? fmv : basis;
        var dedSharesUsable = Math.min(dedShares, t.charitable.agiLimitAppreciated * s.agi);
        var dedCashUsable = Math.min(cashGift, t.charitable.agiLimitCash * s.agi);
        var valShares = itemizing ? GT.charitableAfterFloor(dedSharesUsable, s.agi) * dedRate : GT.nonItemizerDeduction(0, s.status) * r; // stock gifts don't qualify for the non-itemizer cash deduction
        var valCash = itemizing ? GT.charitableAfterFloor(dedCashUsable, s.agi) * dedRate : GT.nonItemizerDeduction(cashGift, s.status) * r;
        var costShares = fmv - valShares;               // what the gift really costs you
        var costCash = fmv - valCash;                    // you gave up the whole position either way; tax already paid out of proceeds
        var carry = dedShares - dedSharesUsable;

        GT.append(out, [
          s.held === 'short' ? GT.callout('warn', '<b>Held one year or less:</b> the deduction for short-term shares is limited to what you paid (' + money(basis) + '), not market value, and the gain would be taxed at ordinary rates if sold. If you can, wait until you have held the shares more than a year.') : null,
          h('div.stats', [
            GT.stat('Capital gains tax you avoid', money(taxOnSale), 'On ' + money(gain) + ' of gain at ' + pct(gainRate, 1) + ' combined.', 'good'),
            GT.stat('{{OrgBare}} receives if you give shares', money(fmv), 'Full market value, no tax taken out first.', 'good'),
            GT.stat('{{OrgBare}} receives if you sell, then give', money(cashGift), 'After ' + money(taxOnSale) + ' in tax on the sale.', 'muted'),
            GT.stat('Your deduction for the share gift', itemizing ? money(GT.charitableAfterFloor(dedSharesUsable, s.agi)) : '—', itemizing ? 'Worth about ' + money(valShares) + ' at ' + pct(dedRate, 0) + '.' : 'Non-itemizers can’t deduct stock gifts (the ' + money(t.charitable.nonItemizer[s.status]) + ' non-itemizer deduction is for cash only) — the avoided capital gains tax is still yours to keep.', 'highlight')
          ]),
          GT.section('Side by side', h('table.table', [
            h('thead', h('tr', [h('th', ''), h('th.num', 'Give the shares'), h('th.num', 'Sell, then give cash')])),
            h('tbody', [
              h('tr', [h('td', 'You part with'), h('td.num', money(fmv)), h('td.num', money(fmv))]),
              h('tr', [h('td', 'Capital gains tax paid'), h('td.num', money(0)), h('td.num', money(taxOnSale))]),
              h('tr', [h('td', '{{OrgBare}} receives'), h('td.num', money(fmv)), h('td.num', money(cashGift))]),
              h('tr', [h('td', 'Value of your deduction'), h('td.num', money(valShares)), h('td.num', money(valCash))]),
              h('tr', [h('td', { html: '<b>Net cost to you</b>' }), h('td.num', { html: '<b>' + money(costShares) + '</b>' }), h('td.num', { html: '<b>' + money(costCash) + '</b>' })])
            ])
          ])),
          h('p.help', { html: 'Same position either way. Giving the shares delivers <b>' + money(fmv - cashGift) + ' more</b> to {{org}}' + (valShares > valCash ? ' and saves you about ' + money(valShares - valCash) + ' more in income tax' : '') + '.' }),
          carry > 0 ? GT.callout('info', 'Deductions for appreciated securities are limited to <b>30% of AGI</b> in a single year. About ' + money(carry) + ' of this deduction would carry forward (up to five years).') : null,
          GT.callout('info', '<p><b>A favorite move:</b> give the shares to {{org}}, then use the cash you would have given to buy the same stock back. You keep the position with a fresh, higher cost basis — and no wash-sale problem, because you didn’t sell at a loss.</p>'),
          GT.section('How to transfer shares', h('ol.steps', [
            h('li', { html: 'Tell your broker you want to transfer shares to <b>' + o.name + '</b>. {{Org}}’s brokerage (DTC) instructions are on the <a href="' + o.urls.stock + '" target="_blank" rel="noopener">stock gift page</a>.' }),
            GT.li('Transfer the shares — do not sell them. The gift date is the date the shares arrive in {{org}}’s account, which can take several days; plan ahead near year-end.'),
            h('li', { html: 'Email <a href="mailto:' + o.contactEmail + '">' + o.contactEmail + '</a> with the security, share count, and expected date so we can identify your gift and send a receipt.' }),
            GT.li('For gifts over $500 you will file IRS Form 8283 with your return; publicly traded stock does not require an appraisal.')
          ])),
          h('div.actions', [GT.linkBtn('Stock transfer instructions', o.urls.stock, 'primary'), GT.linkBtn('Email the giving team', 'mailto:' + o.contactEmail, 'secondary')]),
          paperwork(fmv, basis),
          GT.advisorQuestions([
            'Which lot of my shares has the highest gain and longest holding period? (Give those first.)',
            'Will the 30%-of-AGI limit apply to me this year, and would a carryover be usable?',
            'Should I repurchase the same stock after giving, to reset my basis?',
            'Would giving mutual fund shares or ETF shares work the same way with my custodian?',
            'How does my state treat the deduction and the avoided gain?'
          ]),
          GT.contactLine()
        ]);
      }
      /* ---- Broker transfer letter and Form 8283 (Section A) draft ---- */
      var P = { donor: '', address: '', broker: '', account: '', desc: '', acquired: '', how: 'Purchase', giftDate: '' };
      function txt(ph, type) { var i = GT.numberInput({ value: '', placeholder: ph }); i.input.type = type || 'text'; return i; }
      var pDonor = txt('Name(s) as shown on your return'), pAddr = txt('Street, city, state, ZIP'), pBroker = txt('e.g. Schwab, Fidelity, Morgan Stanley'), pAcct = txt('Last four digits are enough'),
          pDesc = txt('e.g. 100 shares Apple Inc. (AAPL) common stock'), pAcq = txt('Month and year, e.g. 03/2015'), pGift = txt('', 'date'),
          pHow = GT.select({ options: [['Purchase', 'Purchase'], ['Gift', 'Gift'], ['Inheritance', 'Inheritance'], ['Exchange', 'Exchange']], value: 'Purchase' });
      var pStatus = h('p.help');
      var brk = o.brokerage || {};
      var brokerLine = brk.dtcNumber ? ('Receiving firm: ' + brk.firm + ' · DTC # ' + brk.dtcNumber + ' · Account name: ' + brk.accountName + ' · Account # ' + brk.accountNumber + (brk.contact ? ' · Contact: ' + brk.contact : '')) : ('Receiving account: please use the DTC instructions on ' + o.urls.stock + '.');
      function letterText(fmv) {
        var d = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        return [d, '', (pBroker.input.value || '[Brokerage firm]') + '\nAttn: Transfers', '', 'Re: Charitable transfer of securities from account ending in ' + (pAcct.input.value || '[account]'), '', 'To whom it may concern:', '',
          'Please transfer the following securities from my account as an outright charitable gift to the ' + o.name + ' (EIN ' + o.ein + '): ' + (pDesc.input.value || '[description and number of shares]') + '. Please transfer the shares in kind; do not sell them.', '',
          brokerLine, '',
          'Please notify {{org}} at ' + o.contactEmail + ' when the transfer is complete, and confirm the transfer date to me. The gift is intended for the ' + t.taxYear + ' tax year.', '', 'Thank you.', '', '', (pDonor.input.value || '[Your name]') + '\n' + (pAddr.input.value || '[Your address]')].join('\n');
      }
      function f8283(fmv, basis) {
        var fm = t.irsForms.f8283, F = fm.fields;
        var gd = pGift.input.value ? new Date(pGift.input.value + 'T12:00:00').toLocaleDateString('en-US') : '';
        var fields = {};
        fields[F.name] = pDonor.input.value; fields[F.doneeA] = o.name + ', ' + o.address; fields[F.descA] = pDesc.input.value || 'Publicly traded securities';
        fields[F.dateA] = gd; fields[F.acquiredA] = pAcq.input.value; fields[F.howA] = pHow.get(); fields[F.costA] = Math.round(basis).toLocaleString('en-US'); fields[F.fmvA] = Math.round(fmv).toLocaleString('en-US'); fields[F.methodA] = 'Average of high and low quoted prices on date of gift';
        return GT.fillForm(fm.file, fields, { stamp: GT.draftStamp(), fontSize: 8 });
      }
      function paperwork(fmv, basis) {
        var b1 = GT.button('Download broker letter (PDF)', function () {
          b1.disabled = true; pStatus.textContent = 'Preparing…';
          GT.makePDF({ title: 'Securities transfer instructions', subtitle: 'Letter to broker', blocks: GT.letterBlocks(letterText(fmv)).concat([{ gap: 10 }, { sig: ['Signature', 'Date'] }]), disclaimer: false })
            .then(function (b) { GT.downloadBytes(b, 'stock-transfer-letter.pdf'); pStatus.textContent = 'Downloaded. Most brokers also accept this by secure message or have their own charitable transfer form.'; })
            .catch(function (e) { pStatus.textContent = 'Could not build the PDF (' + e.message + ').'; }).then(function () { b1.disabled = false; });
        }, 'primary');
        var b2 = GT.button('Download Form 8283 draft (PDF)', function () {
          b2.disabled = true; pStatus.textContent = 'Preparing…';
          f8283(fmv, basis).then(function (b) { GT.downloadBytes(b, 'form-8283-section-a-draft.pdf'); pStatus.innerHTML = 'Downloaded a draft of IRS Form 8283 with Section A, row A completed. Your preparer attaches it to your return when noncash gifts exceed $500 for the year; publicly traded securities need no appraisal. Identifying number and signature are left for you.'; })
            .catch(function (e) { pStatus.textContent = 'Could not build the form (' + e.message + ').'; }).then(function () { b2.disabled = false; });
        }, 'highlight');
        return GT.section('Paperwork for this gift', [
          h('p.help', 'Optional. Fill in what you know and download a ready-to-sign transfer letter for your broker and a draft of IRS Form 8283 (required with your return when noncash gifts total more than $500). Built in your browser; nothing is sent anywhere.'),
          h('div.grid', [GT.field('Your name', pDonor), GT.field('Your mailing address', pAddr), GT.field('Brokerage firm', pBroker), GT.field('Account number', pAcct), GT.field('Securities to transfer', pDesc), GT.field('Date of gift', pGift, 'The date the shares reach {{org}}’s account.'), GT.field('Date you acquired them (mo/yr)', pAcq), GT.field('How you acquired them', pHow)]),
          h('div.actions', [b1, b2, GT.copyButton(function () { return letterText(fmv); }, 'Copy letter text')]),
          pStatus
        ]);
      }
      calc();
    }
  });
})(window.TRPLGivingTools);
