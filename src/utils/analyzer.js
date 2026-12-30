/**
 * FinePrint Local Contract Red-Flag Engine
 * Runs 100% client-side with zero external dependencies or API calls.
 */

const DOC_TYPES = [
  {
    id: 'internship',
    label: 'Employment / Internship Offer',
    keywords: ['internship', 'intern ', 'employment', 'stipend', 'salary', 'severance', 'overtime', 'employee', 'offer letter', 'joining'],
  },
  {
    id: 'rental',
    label: 'Rental / Lease Agreement',
    keywords: ['lease', 'landlord', 'tenant', 'premises', 'monthly rent', 'security deposit', 'eviction', 'move-out', 'flat ', 'apartment'],
  },
  {
    id: 'freelance',
    label: 'Freelance / Services Contract',
    keywords: ['independent contractor', 'contractor', 'deliverables', 'milestone', 'kill fee', 'revisions', 'invoice', 'scope of work', 'project fee'],
  },
  {
    id: 'saas',
    label: 'App / SaaS Terms of Service',
    keywords: ['terms of service', 'terms of use', 'subscription', 'account', 'user content', 'privacy', 'cookies', 'platform', 'ai model'],
  },
  {
    id: 'nda',
    label: 'Non-Disclosure Agreement (NDA)',
    keywords: ['non-disclosure', 'confidential information', 'receiving party', 'disclosing party', 'trade secret'],
  },
  {
    id: 'loan',
    label: 'Loan / Financial Agreement',
    keywords: ['borrower', 'lender', 'apr', 'interest rate', 'principal', 'repayment', 'default interest', 'collateral'],
  },
];

const RED_FLAG_RULES = [
  // === FINANCIAL & HIDDEN COSTS ===
  {
    id: 'auto-renewal-trap',
    title: 'Automatic Renewal Trap',
    category: 'Financial & Costs',
    severity: 'high',
    penalty: 14,
    patterns: [
      /automatically\s+renew\w*[^.?!]{0,180}/gi,
      /auto-?renew\w*[^.?!]{0,150}/gi,
      /successive\s+(?:annual|monthly|\d+-month)\s+terms?\s+unless[^.?!]{0,140}/gi,
    ],
    explanation:
      'Your agreement silently locks you into another billing cycle or contract term unless you cancel well ahead of time—often with hard-to-meet notice rules.',
    risk: 'Unexpected charges, missed cancellation windows, or being trapped for another full year.',
    suggestion:
      'Ask for opt-in renewal instead of automatic renewal, or reduce the notice window to 7–14 days via email.',
    question: 'Can we switch auto-renewal to explicit opt-in renewal, or allow email cancellation up to 7 days before expiry?',
  },
  {
    id: 'non-refundable-fee',
    title: 'Non-Refundable Fees / Deposit Deductions',
    category: 'Financial & Costs',
    severity: 'high',
    penalty: 13,
    patterns: [
      /non-refundable[^.?!]{0,160}/gi,
      /no\s+(?:partial\s+)?refunds?\b[^.?!]{0,140}/gi,
      /forfeits?\s+the\s+entire\s+(?:security\s+)?deposit[^.?!]{0,120}/gi,
    ],
    explanation:
      'Money you pay upfront (or your security deposit) is marked non-refundable even if you cancel early, leave the property spotless, or receive poor service.',
    risk: 'You lose significant money regardless of actual damage or unused time.',
    suggestion:
      'Request itemized deductions backed by receipts, or a pro-rata refund policy for unused time.',
    question: 'Could you clarify why this fee is non-refundable and agree to itemized, receipt-backed deductions instead?',
  },
  {
    id: 'training-bond-penalty',
    title: 'Training Bond / Liquidated Damages Penalty',
    category: 'Financial & Costs',
    severity: 'high',
    penalty: 16,
    patterns: [
      /liquidated\s+damages[^.?!]{0,160}/gi,
      /training\s+(?:bond|costs?|reimbursement)[^.?!]{0,160}/gi,
      /pay\s+[^.?!]{0,60}(?:resign|leave|early\s+termination)[^.?!]{0,100}/gi,
    ],
    explanation:
      'Leaving early triggers a steep cash penalty framed as "training costs" or "liquidated damages." These penalties can trap workers or tenants in bad situations.',
    risk: 'Heavy financial penalty if you get a better offer, face a bad environment, or need to exit early.',
    suggestion:
      'Ask to remove the exit penalty entirely or cap it strictly to documented, pro-rated external certification costs.',
    question: 'Can we remove the liquidated damages / training bond clause or replace it with a standard notice period?',
  },
  {
    id: 'price-hike-clause',
    title: 'Unilateral Price or Fee Increase',
    category: 'Financial & Costs',
    severity: 'medium',
    penalty: 9,
    patterns: [
      /increase\s+by\s+\d+%[^.?!]{0,120}/gi,
      /change\s+pricing[^.?!]{0,140}/gi,
      /then-current\s+rate[^.?!]{0,120}/gi,
      /update\s+house\s+rules\s+and\s+fees[^.?!]{0,120}/gi,
    ],
    explanation:
      'The other party can raise what you owe automatically or whenever they choose without needing your fresh approval.',
    risk: 'Surprise rent hikes, subscription jumps, or added fees mid-relationship.',
    suggestion:
      'Cap annual increases (e.g., 5–7%) and require at least 30 days written notice with the right to opt out penalty-free.',
    question: 'Can we cap any annual price/rent increase and require 30 days advance notice before changes take effect?',
  },
  {
    id: 'delayed-payment',
    title: 'Slow Payment Cycle (Net-45 / Net-60 / Net-90)',
    category: 'Financial & Costs',
    severity: 'medium',
    penalty: 10,
    patterns: [
      /net[-\s]?(?:45|60|90|120)\b[^.?!]{0,130}/gi,
      /payable\s+within\s+(?:45|60|90|120)\s+days[^.?!]{0,100}/gi,
      /withhold\s+any\s+(?:disputed\s+or\s+)?undisputed\s+portion[^.?!]{0,120}/gi,
    ],
    explanation:
      'You must wait 45–90+ days after finishing work to get paid—or they can hold back undisputed money while debating a small detail.',
    risk: 'Serious cash-flow strain and unpaid labor if approval stalls.',
    suggestion:
      'Negotiate 50% upfront / 50% on delivery or Net-15/Net-30, plus a stipulation that undisputed portions are never withheld.',
    question: 'Can we adjust payment terms to Net-15 (or 50% upfront, 50% on delivery) and prevent withholding undisputed amounts?',
  },
  {
    id: 'harsh-late-fee',
    title: 'Aggressive Late Fee Penalty',
    category: 'Financial & Costs',
    severity: 'medium',
    penalty: 8,
    patterns: [
      /late\s+fee\s+of\s+[^.?!]{0,100}/gi,
      /default\s+interest\s+of\s+\d+%[^.?!]{0,100}/gi,
    ],
    explanation:
      'Even a brief payment delay triggers steep daily or compounding fees.',
    risk: 'A small banking glitch can quickly snowball into thousands in extra charges.',
    suggestion:
      'Request a 5–7 day grace period and cap total late fees at a reasonable flat amount or 1–2%.',
    question: 'Could we include a 5-day grace period before any late fee applies and cap the total late charge?',
  },
  {
    id: 'postal-cancel-friction',
    title: 'Dark-Pattern Cancellation Friction',
    category: 'Financial & Costs',
    severity: 'medium',
    penalty: 8,
    patterns: [
      /via\s+postal\s+mail\s+only[^.?!]{0,100}/gi,
      /written\s+notice\s+at\s+least\s+(?:60|90|120)\s+days[^.?!]{0,100}/gi,
      /by\s+certified\s+mail\s+only[^.?!]{0,100}/gi,
    ],
    explanation:
      'Easy to sign up online, hard to cancel—requiring postal mail or months of advance notice.',
    risk: 'You miss the deadline and get charged even when you wanted to leave.',
    suggestion:
      'Insist on simple email or in-app cancellation with a shorter notice window (14–30 days).',
    question: 'Can cancellation be accepted by email or directly in the dashboard instead of postal mail / 90-day notice?',
  },

  // === IP & DATA OWNERSHIP ===
  {
    id: 'side-project-ip-grab',
    title: 'Broad IP Grab (Includes Personal Time / Side Projects)',
    category: 'IP & Data',
    severity: 'high',
    penalty: 18,
    patterns: [
      /(?:personal\s+time|unrelated\s+side\s+projects|open-source\s+contributions|personal\s+equipment)[^.?!]{0,160}/gi,
      /all\s+inventions[^.?!]{0,180}sole\s+and\s+exclusive\s+property[^.?!]{0,80}/gi,
    ],
    explanation:
      'This clause claims ownership over code, designs, and ideas you build even on weekends, with your own laptop, or for unrelated personal projects.',
    risk: 'The company could legally claim ownership of your GitHub repos, hackathon projects, or startup idea.',
    suggestion:
      'Limit IP assignment strictly to work created during paid hours, using company resources, and directly related to company business.',
    question: 'Can we carve out personal side projects, open-source work, and anything built on my own time/equipment unrelated to the company?',
  },
  {
    id: 'ai-training-rights',
    title: 'Trains AI Models on Your Content',
    category: 'IP & Data',
    severity: 'high',
    penalty: 16,
    patterns: [
      /train,?\s*(?:improve|fine-?tune|develop)[^.?!]{0,160}(?:artificial\s+intelligence|machine\s+learning|\bai\b|\bml\b)[^.?!]{0,100}/gi,
      /use\s+your\s+content\s+to\s+train[^.?!]{0,140}/gi,
      /commercialize\s+our\s+artificial\s+intelligence[^.?!]{0,120}/gi,
    ],
    explanation:
      'The platform gets permission to feed your uploaded files, notes, or client work into AI training pipelines—including third-party partners.',
    risk: 'Private business info, code, or creative work could be exposed or monetized inside AI models.',
    suggestion:
      'Look for an explicit opt-out of AI training or switch to a vendor with a zero-training privacy commitment.',
    question: 'Is there an option to opt out of using my uploaded content for AI/ML model training?',
  },
  {
    id: 'data-resale',
    title: 'Third-Party Data Selling & Broker Sharing',
    category: 'IP & Data',
    severity: 'high',
    penalty: 15,
    patterns: [
      /(?:sell|rent|license|share)\s+[^.?!]{0,100}(?:data\s+brokers?|advertising\s+networks?|third-party\s+partners?)[^.?!]{0,100}/gi,
      /retained\s+indefinitely[^.?!]{0,100}/gi,
    ],
    explanation:
      'Your personal data, usage metadata, or files may be sold to brokers/advertisers or kept forever even after you delete your account.',
    risk: 'Loss of privacy, targeted profiling, and higher exposure in future data breaches.',
    suggestion:
      'Demand a guarantee against selling personal data and a hard deletion timeline (e.g., 30 days after account closure).',
    question: 'Can you confirm my personal data will not be sold to brokers and will be permanently deleted within 30 days of closure?',
  },
  {
    id: 'ip-before-payment',
    title: 'IP Transfers Before Full Payment',
    category: 'IP & Data',
    severity: 'high',
    penalty: 14,
    patterns: [
      /immediately\s+upon\s+creation[^.?!]{0,120}(?:whether\s+or\s+not|paid)[^.?!]{0,80}/gi,
      /assigns?\s+and\s+transfers?\s+all\s+right[^.?!]{0,180}upon\s+creation[^.?!]{0,80}/gi,
    ],
    explanation:
      'The client owns your files and code the moment you create them—even before they pay your invoice.',
    risk: 'You lose all leverage if a client stops paying or cancels late.',
    suggestion:
      'Change transfer timing so IP assigns only upon receipt of full final payment, and exclude pre-existing templates/libraries.',
    question: 'Can we make IP assignment effective only upon full payment, while licensing (not transferring) my reusable templates?',
  },
  {
    id: 'perpetual-license',
    title: 'Perpetual, Irrevocable Worldwide License',
    category: 'IP & Data',
    severity: 'medium',
    penalty: 10,
    patterns: [
      /perpetual,?\s*irrevocable,?\s*(?:worldwide|royalty-free|transferable)[^.?!]{0,180}/gi,
      /waives?\s+all\s+moral\s+rights[^.?!]{0,100}/gi,
    ],
    explanation:
      'You grant an unlimited, permanent license (or give up credit/moral rights) to your content, name, or likeness that you can never take back.',
    risk: 'Your work or identity can be repurposed indefinitely without pay or attribution.',
    suggestion:
      'Narrow the license strictly to what is needed to deliver the service or project, revocable if the contract ends.',
    question: 'Can we narrow this license solely to operating the service / project and make it revocable upon termination?',
  },

  // === TERMINATION & LOCK-IN ===
  {
    id: 'asymmetric-termination',
    title: 'One-Sided Termination Without Notice',
    category: 'Termination & Lock-In',
    severity: 'high',
    penalty: 13,
    patterns: [
      /terminate\s+[^.?!]{0,90}immediately[^.?!]{0,100}without\s+(?:court\s+order\s+or\s+)?(?:prior\s+)?(?:written\s+)?notice[^.?!]{0,80}/gi,
      /suspend\s+or\s+terminate\s+your\s+account[^.?!]{0,100}without\s+notice[^.?!]{0,80}/gi,
    ],
    explanation:
      'The other party can cut you off instantly with zero warning, while you are locked in with penalties or long notice periods.',
    risk: 'Sudden loss of income, housing, or access to critical data with no transition time.',
    suggestion:
      'Ask for mutual written notice (e.g., 14–30 days), payment for accrued work, and a window to export your data.',
    question: 'Can we make termination mutual with at least 15–30 days written notice and a data export / wind-down window?',
  },
  {
    id: 'no-kill-fee',
    title: 'Zero Kill Fee / Unpaid Work on Cancellation',
    category: 'Termination & Lock-In',
    severity: 'high',
    penalty: 14,
    patterns: [
      /no\s+kill\s+fee[^.?!]{0,120}/gi,
      /owe\s+no\s+[^.?!]{0,60}compensation\s+for\s+work\s+already\s+performed[^.?!]{0,80}/gi,
      /may\s+not\s+cancel\s+this\s+agreement\s+under\s+any\s+circumstances[^.?!]{0,100}/gi,
    ],
    explanation:
      'The client can pull the plug mid-project and pay you nothing for weeks of completed work, while you are barred from walking away.',
    risk: 'Complete loss of time and revenue if priorities shift on the client side.',
    suggestion:
      'Add a pro-rata payment clause for all work done plus a 20–25% kill fee on remaining milestones.',
    question: 'If the project is canceled mid-way, can we include payment for work completed to date plus a modest kill fee?',
  },
  {
    id: 'lockout-eviction',
    title: 'Self-Help Lockout / Unlawful Eviction Clause',
    category: 'Termination & Lock-In',
    severity: 'high',
    penalty: 17,
    patterns: [
      /lock\s+out\s+tenant[^.?!]{0,120}/gi,
      /without\s+court\s+order[^.?!]{0,120}/gi,
    ],
    explanation:
      'Allows the landlord to lock you out without legal process. In many jurisdictions, self-help lockouts are actually unenforceable or illegal.',
    risk: 'Intimidation, sudden displacement, or loss of personal belongings.',
    suggestion:
      'Require formal written cure notice (15–30 days) and state that any eviction must follow applicable local law.',
    question: 'Can we replace immediate lockout language with a standard written cure period following local tenancy law?',
  },
  {
    id: 'early-exit-forfeit',
    title: 'Heavy Early-Exit Lock-In',
    category: 'Termination & Lock-In',
    severity: 'medium',
    penalty: 10,
    patterns: [
      /may\s+not\s+terminate\s+early[^.?!]{0,140}/gi,
      /remaining\s+rent\s+if\s+tenant\s+vacates\s+early[^.?!]{0,100}/gi,
      /prior\s+to\s+completing\s+(?:12|18|24|36)\s+months[^.?!]{0,100}/gi,
    ],
    explanation:
      'Even if your life or job changes, exiting early costs months of extra rent or cash penalties.',
    risk: 'Being financially trapped in an apartment or contract that no longer fits.',
    suggestion:
      'Request a reasonable break clause (e.g., 30–60 days notice after an initial 3–6 months).',
    question: 'Can we include a mutual break clause allowing exit with 30–60 days notice without forfeiting the deposit?',
  },

  // === LIABILITY & DISPUTE TRAPS ===
  {
    id: 'binding-arbitration',
    title: 'Mandatory Binding Arbitration & Class-Action Waiver',
    category: 'Liability & Disputes',
    severity: 'medium',
    penalty: 10,
    patterns: [
      /binding\s+(?:individual\s+)?arbitration[^.?!]{0,160}/gi,
      /waives?\s+any\s+right\s+to\s+(?:participate\s+in\s+a\s+)?class\s+action[^.?!]{0,100}/gi,
      /waive\s+any\s+right\s+to\s+trial\s+by\s+jury[^.?!]{0,100}/gi,
    ],
    explanation:
      'Blocks you from suing in ordinary court or joining a group lawsuit if something goes seriously wrong, forcing private arbitration instead.',
    risk: 'Private arbitration can be costly, opaque, and harder for individuals to win against large companies.',
    suggestion:
      'Request local court jurisdiction or small-claims court access, or an opt-out window (typically 30 days).',
    question: 'Can we use local courts (or preserve small-claims rights) instead of mandatory binding arbitration?',
  },
  {
    id: 'foreign-jurisdiction',
    title: 'Distant / Foreign Legal Jurisdiction',
    category: 'Liability & Disputes',
    severity: 'medium',
    penalty: 8,
    patterns: [
      /arbitration\s+in\s+delaware[^.?!]{0,100}/gi,
      /laws?\s+of\s+the\s+state\s+of\s+(?:delaware|california|new\s+york)[^.?!]{0,100}/gi,
      /exclusive\s+jurisdiction\s+of\s+[^.?!]{0,100}/gi,
    ],
    explanation:
      'Any dispute must be fought in a distant city or foreign country, making enforcing your rights practically unaffordable.',
    risk: 'Even a valid legal claim becomes too expensive to pursue.',
    suggestion:
      'Ask to change governing law and venue to your home city/country, or allow remote online proceedings.',
    question: 'Can we move the dispute venue to my local jurisdiction or allow remote virtual proceedings?',
  },
  {
    id: 'unlimited-indemnity',
    title: 'Unlimited Indemnification Liability',
    category: 'Liability & Disputes',
    severity: 'high',
    penalty: 15,
    patterns: [
      /indemnify[^.?!]{0,160}without\s+limitation[^.?!]{0,100}/gi,
      /indemnify[^.?!]{0,160}unlimited\s+liability[^.?!]{0,100}/gi,
      /including\s+losses\s+caused\s+by\s+(?:landlord|company|client)(?:'s|’s)?\s+negligence[^.?!]{0,80}/gi,
    ],
    explanation:
      'You agree to pay the other side’s legal bills and damages with NO dollar cap—sometimes even when the fault was theirs.',
    risk: 'A single mistake or third-party claim could wipe out your personal savings.',
    suggestion:
      'Cap indemnity strictly to total fees paid under the contract and exclude losses caused by the other party’s negligence.',
    question: 'Can we cap my liability at the total fees paid under this agreement and exclude losses caused by your negligence?',
  },
  {
    id: 'tiny-liability-cap',
    title: 'Provider Caps Liability at Near-Zero ($0–$100)',
    category: 'Liability & Disputes',
    severity: 'medium',
    penalty: 9,
    patterns: [
      /liability\s+[^.?!]{0,100}shall\s+not\s+exceed\s+(?:\$0|\$100|₹0|the\s+amount\s+paid\s+in\s+the\s+last\s+1\s+month)[^.?!]{0,80}/gi,
      /no\s+warranty\s+of\s+uptime,\s*accuracy,\s*or\s+data\s+preservation[^.?!]{0,80}/gi,
    ],
    explanation:
      'If they lose your files, breach your account, or breach the contract, the most they owe you is practically nothing.',
    risk: 'All financial risk falls entirely on you while they have minimal accountability.',
    suggestion:
      'Ask for a mutual liability cap equal to 12 months of fees paid (or the full contract value).',
    question: 'Can we make the liability cap mutual and equal to the total contract value (or 12 months of fees)?',
  },

  // === SCOPE, RIGHTS & PRIVACY ===
  {
    id: 'broad-non-compete',
    title: 'Overbroad Non-Compete Restriction',
    category: 'Scope & Rights',
    severity: 'high',
    penalty: 16,
    patterns: [
      /non-?compete[^.?!]{0,160}/gi,
      /shall\s+not\s+(?:engage\s+in|work\s+for|accept\s+work\s+from|consult\s+with)[^.?!]{0,160}(?:months?|years?|industry|business)[^.?!]{0,80}/gi,
    ],
    explanation:
      'Blocks you from working for other employers or clients across an entire industry—sometimes globally—for 6–24 months after leaving.',
    risk: 'Seriously restricts your career mobility or freelance livelihood after this short contract ends.',
    suggestion:
      'Remove the non-compete entirely (especially for interns/freelancers) or replace it with a narrow non-solicitation + NDA clause.',
    question: 'Since this is a short-term / freelance role, can we remove the non-compete and rely on confidentiality instead?',
  },
  {
    id: 'unpaid-overtime',
    title: 'Unpaid Overtime & Weekend Expectations',
    category: 'Scope & Rights',
    severity: 'medium',
    penalty: 11,
    patterns: [
      /without\s+additional\s+compensation\s+or\s+overtime\s+pay[^.?!]{0,100}/gi,
      /weekends,?\s+and\s+holidays\s+as\s+requested[^.?!]{0,100}/gi,
    ],
    explanation:
      'Allows management to mandate extra nights, weekends, and holidays with zero extra pay or comp-off.',
    risk: 'Burnout, lower effective hourly pay, and disruption to classes or personal life.',
    suggestion:
      'Set a clear weekly hour ceiling and request compensatory time off or overtime pay for weekend/holiday work.',
    question: 'What are the typical weekly hours, and would weekend/holiday work receive comp-off or extra pay?',
  },
  {
    id: 'unlimited-revisions',
    title: 'Unlimited Revisions / Scope Creep',
    category: 'Scope & Rights',
    severity: 'high',
    penalty: 14,
    patterns: [
      /unlimited\s+revisions[^.?!]{0,140}/gi,
      /completely\s+satisfied\s+in\s+client(?:'s|’s)?\s+sole\s+discretion[^.?!]{0,100}/gi,
    ],
    explanation:
      'The client can ask for endless changes forever for the same flat price, and payment waits on their subjective "satisfaction."',
    risk: 'A 2-week project turns into 3 months of unpaid rework.',
    suggestion:
      'Cap included revisions (e.g., 2–3 rounds) with extra rounds billed at an agreed hourly rate, tied to objective acceptance criteria.',
    question: 'Can we cap this at 2–3 rounds of revisions per milestone, with additional changes billed separately?',
  },
  {
    id: 'unilateral-modification',
    title: 'Can Change Rules Anytime Without Notice',
    category: 'Scope & Rights',
    severity: 'medium',
    penalty: 9,
    patterns: [
      /modify\s+(?:the\s+terms\s+of\s+this\s+agreement|these\s+terms)\s+at\s+any\s+time[^.?!]{0,120}/gi,
      /continued\s+use\s+constitutes\s+binding\s+acceptance[^.?!]{0,100}/gi,
      /unilaterally\s+update[^.?!]{0,120}/gi,
    ],
    explanation:
      'The deal you sign today can be rewritten tomorrow without your active signature.',
    risk: 'Material terms (pricing, privacy, duties) can worsen silently over time.',
    suggestion:
      'Require both parties to sign written amendments for contracts, or 30 days advance notice for Terms of Service.',
    question: 'Can we require mutual written agreement (or 30 days advance notice) before any material term changes?',
  },
  {
    id: 'entry-without-notice',
    title: 'Landlord Entry Without Prior Notice',
    category: 'Scope & Rights',
    severity: 'high',
    penalty: 13,
    patterns: [
      /enter\s+the\s+premises\s+at\s+any\s+time\s+without\s+(?:prior\s+)?notice[^.?!]{0,100}/gi,
    ],
    explanation:
      'Lets the landlord or agents walk into your home anytime unannounced.',
    risk: 'Major loss of privacy, safety, and quiet enjoyment of your living space.',
    suggestion:
      'Require at least 24 hours advance written notice for non-emergency entry during reasonable daytime hours.',
    question: 'Can we require at least 24 hours written notice before entry, except in genuine emergencies?',
  },
  {
    id: 'repair-shifting',
    title: 'Shifts Structural Repairs to Tenant',
    category: 'Scope & Rights',
    severity: 'medium',
    penalty: 11,
    patterns: [
      /solely\s+responsible\s+for\s+all\s+structural\s+repairs[^.?!]{0,140}/gi,
      /regardless\s+of\s+fault\s+or\s+age[^.?!]{0,100}/gi,
    ],
    explanation:
      'Makes the tenant pay for major building failures (pipes, wiring, structure) even when it’s normal aging or the landlord’s responsibility.',
    risk: 'Unexpected repair bills worth months of rent.',
    suggestion:
      'Limit tenant responsibility to minor damage they cause; landlord handles structural, plumbing, electrical, and age-related repairs.',
    question: 'Can we specify that the landlord covers structural, plumbing, electrical, and normal wear-and-tear repairs?',
  },
  {
    id: 'indefinite-confidentiality',
    title: 'Indefinite Confidentiality Obligation',
    category: 'Scope & Rights',
    severity: 'low',
    penalty: 4,
    patterns: [
      /maintain\s+strict\s+confidentiality\s+indefinitely[^.?!]{0,100}/gi,
    ],
    explanation:
      'Binds you to secrecy forever, even for non-trade-secret info that becomes outdated or public.',
    risk: 'Makes it harder to describe past experience on your resume or portfolio years later.',
    suggestion:
      'Limit confidentiality to 2–3 years post-termination (except genuine trade secrets) and allow standard portfolio/resume descriptions.',
    question: 'Can we limit confidentiality to 2–3 years (excluding public info and general trade secrets)?',
  },
];

const POSITIVE_SIGNALS = [
  { label: 'Mutual Termination Notice', regex: /mutual\s+(?:written\s+)?notice|either\s+party\s+may\s+terminate\s+with\s+\d+\s+days/i },
  { label: 'Explicit Grace Period', regex: /grace\s+period\s+of\s+\d+\s+days/i },
  { label: 'Clear Refund Policy', regex: /pro-?rata\s+refund|full\s+refund\s+within\s+\d+\s+days/i },
  { label: 'Data Deletion Commitment', regex: /permanently\s+delet\w*\s+within\s+\d+\s+days|opt\s+out\s+of\s+(?:ai\s+)?training/i },
  { label: 'Mutual Liability Cap', regex: /mutual\s+liability|neither\s+party(?:'s|’s)?\s+liability\s+shall\s+exceed/i },
  { label: 'Defined Revision Cap', regex: /(?:up\s+to\s+|maximum\s+of\s+)?[1-4]\s+rounds?\s+of\s+revisions/i },
  { label: 'Prior Notice for Entry', regex: /(?:24|48)\s+hours?(?:'|’)?\s+(?:prior\s+)?(?:written\s+)?notice\s+(?:before|prior\s+to)\s+entry/i },
];

const MISSING_PROTECTIONS_BY_TYPE = {
  internship: [
    { label: 'Personal side-project carve-out', check: /side\s+project|personal\s+equipment.*retain|prior\s+inventions/i, impact: 'Protects your GitHub & hackathon work from being claimed.' },
    { label: 'Exact payment date & late-pay protection', check: /paid\s+on\s+the\s+\d+(?:st|nd|rd|th)|salary\s+disbursement\s+date/i, impact: 'Prevents delayed stipends with no accountability.' },
    { label: 'Completion certificate / letter guarantee', check: /completion\s+certificate|experience\s+letter|recommendation/i, impact: 'Ensures you receive proof of internship for college & resumes.' },
    { label: 'Defined working hours cap', check: /maximum\s+of\s+\d+\s+hours|comp-?off|overtime\s+pay/i, impact: 'Protects you from unpaid burnout hours.' },
  ],
  rental: [
    { label: 'Deposit return timeline (e.g., 15–30 days)', check: /deposit\s+(?:shall\s+be\s+)?refund\w*\s+within\s+\d+\s+days/i, impact: 'Stops landlord from holding your money indefinitely after move-out.' },
    { label: 'Itemized move-in / move-out inspection', check: /move-?in\s+(?:checklist|inspection|inventory)/i, impact: 'Protects you against being billed for pre-existing damage.' },
    { label: '24-hour notice before landlord entry', check: /(?:24|48)\s+hours?.*notice.*enter|enter.*(?:24|48)\s+hours?/i, impact: 'Protects your privacy and personal safety.' },
    { label: 'Owner responsibility for structural repairs', check: /landlord\s+shall\s+(?:be\s+responsible\s+for|maintain|repair)\s+structural/i, impact: 'Keeps you from paying for aging pipes or wiring.' },
  ],
  freelance: [
    { label: 'Defined kill fee on client cancellation', check: /kill\s+fee\s+of|cancellation\s+fee\s+of|\d+%\s+of\s+the\s+remaining/i, impact: 'Compensates you if the client cancels mid-project.' },
    { label: 'Revision limit (e.g., 2–3 rounds)', check: /[1-4]\s+rounds?\s+of\s+revisions|additional\s+revisions?\s+billed/i, impact: 'Stops endless unpaid scope creep.' },
    { label: 'IP transfer conditional on full payment', check: /upon\s+receipt\s+of\s+full\s+payment|only\s+after\s+full\s+payment/i, impact: 'Your strongest leverage if an invoice goes unpaid.' },
    { label: 'Late-payment interest clause', check: /late\s+payment\s+interest|\d+%\s+per\s+month\s+on\s+overdue/i, impact: 'Discourages clients from paying months late.' },
  ],
  saas: [
    { label: 'Explicit AI training opt-out', check: /opt\s+out\s+of\s+ai|do\s+not\s+(?:use|train)\s+(?:your\s+)?(?:data|content)/i, impact: 'Confirms your private files aren’t recycled into models.' },
    { label: 'Data export / portability guarantee', check: /export\s+your\s+data|data\s+portability/i, impact: 'Prevents vendor lock-in if you leave.' },
    { label: 'Account deletion timeline', check: /delete\w*\s+within\s+\d+\s+days|permanent\s+deletion\s+upon/i, impact: 'Ensures your data isn’t archived forever.' },
    { label: 'Refund / cooling-off window', check: /refund\s+within\s+(?:7|14|30)\s+days|money-?back\s+guarantee/i, impact: 'Lets you recover money if the product disappoints.' },
  ],
  default: [
    { label: 'Mutual termination notice period', check: /either\s+party\s+may\s+terminate.*days/i, impact: 'Ensures fairness if either side wants to exit.' },
    { label: 'Mutual liability cap', check: /liability\s+cap|total\s+liability\s+of\s+either\s+party/i, impact: 'Protects both sides from catastrophic claims.' },
    { label: 'Advance notice for term changes', check: /\d+\s+days?\s+(?:prior\s+)?(?:written\s+)?notice.*(?:change|amend|modify)/i, impact: 'Prevents silent rule changes after signing.' },
  ],
};

function detectDocType(text) {
  const lower = text.toLowerCase();
  let best = { id: 'default', label: 'General Contract / Agreement', score: 0 };
  for (const type of DOC_TYPES) {
    let score = 0;
    for (const kw of type.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > best.score) {
      best = { id: type.id, label: type.label, score };
    }
  }
  return best;
}

function extractSentenceAround(text, start, end) {
  let s = start;
  let e = end;
  while (s > 0 && !['\n', '.', '!', '?'].includes(text[s - 1]) && start - s < 320) {
    s--;
  }
  // If we stopped because of the length cap rather than punctuation, snap forward to a clean word boundary
  if (s > 0 && !['\n', '.', '!', '?'].includes(text[s - 1]) && !/\s/.test(text[s - 1])) {
    while (s < start && !/\s/.test(text[s])) s++;
  }
  while (e < text.length && !['\n', '.', '!', '?'].includes(text[e]) && e - end < 320) {
    e++;
  }
  if (e < text.length && ['.', '!', '?'].includes(text[e])) {
    e++;
  } else if (e < text.length && !['\n', ' '].test(text[e])) {
    while (e > end && !/\s/.test(text[e])) e--;
  }
  while (s < e && /\s/.test(text[s])) s++;
  return {
    start: s,
    end: e,
    snippet: text.slice(s, e).trim(),
  };
}

function extractKeyFacts(text) {
  const facts = [];
  const seen = new Set();

  const moneyRegex = /(?:₹|Rs\.?|\$|€|£)\s?\d[\d,]*(?:\.\d{1,2})?/g;
  const moneyMatches = text.match(moneyRegex) || [];
  for (const m of moneyMatches) {
    const norm = m.replace(/\s+/g, '');
    if (!seen.has(norm) && facts.length < 10) {
      seen.add(norm);
      facts.push({ kind: 'amount', label: 'Amount', value: m.trim() });
    }
  }

  const timeRegex = /\b(\d+\s+(?:days?|months?|years?|hours?))\b/gi;
  let match;
  while ((match = timeRegex.exec(text)) !== null && facts.length < 12) {
    const val = match[1].replace(/\s+/g, ' ').trim();
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      facts.push({ kind: 'duration', label: 'Window / Term', value: val });
    }
  }

  const pctRegex = /\b(\d{1,3}%)\b/g;
  while ((match = pctRegex.exec(text)) !== null && facts.length < 14) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      facts.push({ kind: 'percent', label: 'Percentage', value: match[1] });
    }
  }

  return facts.slice(0, 10);
}

function computeGradeAndVerdict(score) {
  // Higher score = higher RISK (0 safe -> 100 very risky)
  if (score >= 70) {
    return {
      grade: 'F',
      verdict: 'High Risk — Pause Before Signing',
      tone: 'high',
      summaryPrefix: 'This document contains multiple aggressive, one-sided clauses that expose you to heavy financial, legal, or IP risk.',
    };
  }
  if (score >= 48) {
    return {
      grade: 'D',
      verdict: 'Negotiate Before Signing',
      tone: 'high',
      summaryPrefix: 'Several important terms heavily favor the other party. Ask for targeted edits before you sign or click Agree.',
    };
  }
  if (score >= 28) {
    return {
      grade: 'C',
      verdict: 'Review Carefully',
      tone: 'medium',
      summaryPrefix: 'Mostly standard, with a few clauses worth clarifying or narrowing before committing.',
    };
  }
  if (score >= 12) {
    return {
      grade: 'B',
      verdict: 'Fairly Balanced',
      tone: 'low',
      summaryPrefix: 'Only minor watch-outs detected. Double-check the key numbers and missing protections below.',
    };
  }
  return {
    grade: 'A',
    verdict: 'Low Risk Detected',
    tone: 'safe',
    summaryPrefix: 'No major predatory patterns were spotted by our local scan. Still skim numbers and dates before signing.',
  };
}

export function buildNegotiationEmail(analysis, tone = 'polite') {
  const topIssues = analysis.issues.filter((i) => i.severity === 'high' || i.severity === 'medium').slice(0, 4);
  const bullets = topIssues
    .map((issue, idx) => `${idx + 1}. ${issue.title}: ${issue.question || issue.suggestion}`)
    .join('\n');

  const greeting =
    tone === 'firm'
      ? 'Hello,'
      : tone === 'student'
        ? 'Hi there,'
        : 'Hi [Name],';

  const opener =
    tone === 'firm'
      ? `Thank you for sending over the ${analysis.docType}. After reviewing the terms, I am ready to move forward once we clarify and balance a few key provisions:`
      : tone === 'student'
        ? `Thank you so much for sharing the ${analysis.docType} — I’m really excited about this opportunity! Before I sign, I read through carefully and had a few quick questions on these points:`
        : `Thanks for sending over the ${analysis.docType}. I’m looking forward to working together. I reviewed the agreement and had a few small adjustments I’d love to discuss before signing:`;

  const closer =
    tone === 'firm'
      ? 'Please let me know if you can share an updated draft reflecting these points so we can finalize promptly.'
      : tone === 'student'
        ? 'I’d really appreciate a quick clarification or updated draft when you have a moment. Thanks again!'
        : 'Happy to hop on a quick 10-minute call to align on these. Looking forward to your thoughts!';

  return {
    subject: `Quick Questions on ${analysis.docType} Before Signing`,
    body: `${greeting}\n\n${opener}\n\n${bullets || '1. Could we review the notice period, cancellation terms, and data/IP ownership clauses?'}\n\n${closer}\n\nBest regards,\n[Your Name]`,
  };
}

export function analyzeContractLocal(rawText, meta = {}) {
  const text = (rawText || '').trim();
  const docTypeObj = detectDocType(text);
  const issues = [];
  const usedRanges = [];
  let rawPenalty = 0;

  for (const rule of RED_FLAG_RULES) {
    let bestMatch = null;
    for (const pattern of rule.patterns) {
      pattern.lastIndex = 0;
      const m = pattern.exec(text);
      if (m) {
        bestMatch = { index: m.index, length: m[0].length };
        break;
      }
    }

    if (bestMatch) {
      const ctx = extractSentenceAround(text, bestMatch.index, bestMatch.index + bestMatch.length);
      // Avoid exact duplicate overlapping highlight ranges for clarity
      const overlaps = usedRanges.some(
        (r) => ctx.start < r.end && ctx.end > r.start && Math.min(ctx.end, r.end) - Math.max(ctx.start, r.start) > 40
      );

      if (!overlaps) {
        usedRanges.push({ start: ctx.start, end: ctx.end });
      }

      rawPenalty += rule.penalty;
      issues.push({
        id: `${rule.id}-${issues.length}`,
        ruleId: rule.id,
        title: rule.title,
        category: rule.category,
        severity: rule.severity,
        quote: ctx.snippet,
        start: overlaps ? -1 : ctx.start,
        end: overlaps ? -1 : ctx.end,
        explanation: rule.explanation,
        risk: rule.risk,
        suggestion: rule.suggestion,
        question: rule.question,
      });
    }
  }

  // Sort issues by severity then document position
  const sevOrder = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);

  const missingChecks =
    MISSING_PROTECTIONS_BY_TYPE[docTypeObj.id] || MISSING_PROTECTIONS_BY_TYPE.default;
  const missingProtections = missingChecks
    .filter((item) => !item.check.test(text))
    .map((item) => ({
      label: item.label,
      impact: item.impact,
    }));

  const positiveSignals = POSITIVE_SIGNALS.filter((p) => p.regex.test(text)).map((p) => p.label);

  // Small risk addition for missing key protections
  const missingPenalty = missingProtections.length * 3;
  const riskScore = Math.min(98, Math.max(4, Math.round(rawPenalty * 0.78 + missingPenalty - positiveSignals.length * 4)));
  const { grade, verdict, tone, summaryPrefix } = computeGradeAndVerdict(riskScore);

  const highCount = issues.filter((i) => i.severity === 'high').length;
  const mediumCount = issues.filter((i) => i.severity === 'medium').length;
  const lowCount = issues.filter((i) => i.severity === 'low').length;

  const keyFacts = extractKeyFacts(text);
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(wordCount / 220));

  return {
    id: `scan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    engine: 'local',
    engineLabel: 'Local Instant Engine',
    filename: meta.filename || 'Pasted Document',
    fileType: meta.fileType || 'TEXT',
    pageCount: meta.pageCount || Math.max(1, Math.ceil(text.length / 2600)),
    wordCount,
    readingMinutes,
    rawText: text,
    docType: docTypeObj.label,
    docTypeId: docTypeObj.id,
    riskScore,
    grade,
    verdict,
    verdictTone: tone,
    summary: `${summaryPrefix} Found ${highCount} high-risk, ${mediumCount} medium-risk, and ${lowCount} low-risk clauses across ~${wordCount} words.`,
    counts: { high: highCount, medium: mediumCount, low: lowCount, missing: missingProtections.length, fair: positiveSignals.length },
    issues,
    missingProtections,
    positiveSignals,
    keyFacts,
    questions: issues.slice(0, 6).map((i) => i.question),
  };
}

/**
 * Offline Q&A helper: matches user question against detected issues & raw sentences.
 */
export function answerQuestionLocal(question, analysis) {
  const q = question.toLowerCase();
  const stop = new Set(['can', 'they', 'the', 'this', 'that', 'what', 'does', 'will', 'with', 'about', 'from', 'have', 'my', 'me', 'i', 'is', 'are', 'to', 'in', 'on', 'for', 'of', 'it', 'if', 'or', 'and', 'do']);
  const tokens = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stop.has(t));

  // Add helpful synonym expansion for natural questions
  const expanded = new Set(tokens);
  const syn = {
    quit: ['resign', 'terminate', 'exit', 'leave', 'cancel', 'penalty', 'bond'],
    leave: ['resign', 'terminate', 'exit', 'penalty', 'notice'],
    code: ['intellectual', 'property', 'inventions', 'side', 'projects', 'open-source'],
    project: ['intellectual', 'property', 'side', 'inventions'],
    weekend: ['overtime', 'weekends', 'personal', 'time'],
    money: ['fee', 'payment', 'deposit', 'refund', 'stipend', 'rent', 'penalty'],
    pay: ['payment', 'net-90', 'invoice', 'stipend', 'overtime', 'withhold'],
    deposit: ['deposit', 'refund', 'deduct', 'non-refundable'],
    data: ['privacy', 'ai', 'train', 'sell', 'broker', 'delete', 'retained'],
    sue: ['arbitration', 'class', 'court', 'jury', 'dispute', 'jurisdiction'],
    cancel: ['cancel', 'renew', 'postal', 'refund', 'kill'],
    evict: ['lock', 'out', 'evict', 'notice', 'court'],
  };
  for (const t of tokens) {
    for (const [k, vals] of Object.entries(syn)) {
      if (t.includes(k)) vals.forEach((v) => expanded.add(v));
    }
  }

  let bestIssue = null;
  let bestScore = 0;
  for (const issue of analysis.issues) {
    const hay = `${issue.title} ${issue.category} ${issue.quote} ${issue.explanation} ${issue.suggestion}`.toLowerCase();
    let score = 0;
    for (const tok of expanded) {
      if (hay.includes(tok)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIssue = issue;
    }
  }

  if (bestIssue && bestScore >= 2) {
    return {
      answer: `**${bestIssue.title} (${bestIssue.severity.toUpperCase()} RISK)**\n\n${bestIssue.explanation}\n\n**What to watch out for:** ${bestIssue.risk}\n\n**Suggested move:** ${bestIssue.suggestion}`,
      quote: bestIssue.quote,
      source: 'local',
    };
  }

  // Fallback sentence match in raw document
  const sentences = analysis.rawText.split(/(?<=[.?!])\s+|\n+/).filter((s) => s.trim().length > 20);
  let bestSent = '';
  let sentScore = 0;
  for (const s of sentences) {
    const lower = s.toLowerCase();
    let sc = 0;
    for (const tok of expanded) {
      if (lower.includes(tok)) sc += 1;
    }
    if (sc > sentScore) {
      sentScore = sc;
      bestSent = s.trim();
    }
  }

  if (bestSent && sentScore > 0) {
    return {
      answer: `Here is the closest matching sentence I found in the document. Review it carefully—and if it feels vague or one-sided, ask for written clarification before signing.`,
      quote: bestSent,
      source: 'local',
    };
  }

  return {
    answer: `I didn’t spot an explicit clause matching "${question}". That could mean this protection is **missing** from the contract—consider asking the other party to confirm it in writing before you sign (or add a Gemini/OpenAI key in Settings for deep semantic Q&A).`,
    quote: null,
    source: 'local',
  };
}
