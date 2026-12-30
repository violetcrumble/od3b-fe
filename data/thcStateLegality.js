// status values:
//   legal      - you can buy real THC drinks at ordinary retail (caps may apply)
//   restricted - only dispensaries/licensed channels, or caps so low that
//                mainstream drinks do not qualify
//   banned     - no legal retail path for hemp THC drinks
//   unclear    - no clear framework; enforcement climate makes it a gray area

export const FEDERAL_BAN = {
  effectiveDate: 'December 11, 2026',
  summary:
    'A federal law signed in November 2025 (P.L. 119-37, Section 781) redefines hemp to cap finished products at 0.4 milligrams of total THC per container. Almost every THC drink on the market is above that line, so hemp THC drinks lost their federal legal basis on December 11, 2026 no matter what your state says. Dispensary drinks sold under state marijuana laws are not affected. The date moved on September 2, 2026, when the president signed H.R. 6500, the Continuing Appropriations and Extensions Act, 2027; the House passed it 370 to 48 on September 1 and the Senate 90 to 6 on August 8. It pushed most of the new hemp restrictions, including the 0.4mg per container cap and the total THC standard that counts THCA, from November 12 back to December 11, 2026. Read the fine print, because this was not a blanket delay. Products containing cannabinoids the plant cannot produce on its own did not get the extension, so they lost hemp status on November 12, 2026 exactly as originally scheduled. Naturally derived delta-9 drinks are the ones that got the extra month. There was no second extension, and the bills that would replace the cap with a real regulatory framework have not advanced. The Beverage Regulatory Parity Act (H.R. 10079), introduced August 10, would carve hemp drinks out of the per-container limit, cap them at 5mg of THC per serving, and regulate them like alcohol under a three-tier system. It has backing from alcohol wholesalers and retailers, but it has not had a committee vote, and it is still a proposal, not a rescue.',
  postUrl: '/blog/thc-drink-ban-november-2026',
};

const THC_STATE_LEGALITY = [
  {
    code: 'AL',
    name: 'Alabama',
    status: 'unclear',
    summary:
      'State rules are on the books, but Alabama’s law gives way to later federal law and the ABC Board hasn’t said what that means.',
    details:
      'HB 445 (2025) built a real framework: 21+, caps of 10mg per serving and 40mg per package, lab testing, and licensing through the ABC Board. Drinks that followed the rules were sold openly through December 10, 2026. HB 445 also says federal legislation passed after July 1, 2025 overrides any part of the state law it conflicts with, and the federal 0.4mg cap took effect December 11, 2026. As of December 15 the ABC Board hasn’t published anything telling license holders whether 10mg drinks can stay on shelves, and at least one Alabama maker has stopped making hemp products. Ask the store before you make the trip.',
    shipping:
      'Officially no. HB 445 banned online, mail-order, and direct-delivery hemp sales effective January 1, 2026, so the legal route is in person at licensed retailers. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Alabama ABC Board hemp page',
        url: 'https://alabcboard.gov/licensing-compliance/hemp',
      },
      {
        label: 'Cullman Tribune on Alabama after the federal change, December 12, 2026',
        url: 'https://www.cullmantribune.com/2026/12/12/part-5-hemp-at-a-crossroads-federal-hemp-restrictions-take-effect-as-wagon-trail-awaits-medical-cannabis-license/',
      },
    ],
  },
  {
    code: 'AK',
    name: 'Alaska',
    status: 'restricted',
    summary: 'Dispensary only. Hemp THC drinks are off the table.',
    details:
      'Alaska’s hemp rules bar any detectable delta-9 THC in hemp products meant to be eaten or drunk, so hemp seltzers can’t be sold at ordinary retail. A federal magistrate judge upheld those limits in May 2025. The Division of Agriculture has said the federal 0.4mg cap doesn’t change anything here, because the state rule was already stricter. THC drinks exist, but only through licensed cannabis stores.',
    shipping:
      'Officially no. THC products here move through licensed cannabis stores, and dispensaries cannot mail THC, so the legal route is a licensed cannabis store. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Alaska Division of Agriculture industrial hemp page',
        url: 'https://plants.alaska.gov/industrialhemp.htm',
      },
      {
        label: 'Alaska Public Media on the May 2025 ruling',
        url: 'https://alaskapublic.org/news/politics/2025-05-29/judge-alaska-limits-on-intoxicating-hemp-products-do-not-violate-the-u-s-constitution',
      },
      {
        label: 'Alaska Current on the federal change, December 15, 2025',
        url: 'https://thealaskacurrent.com/?p=23419',
      },
    ],
  },
  {
    code: 'AZ',
    name: 'Arizona',
    status: 'restricted',
    summary: 'Dispensary only.',
    details:
      'Arizona doesn’t have a hemp drink law. The Attorney General reads existing law to say only licensed marijuana dispensaries can sell THC products made to be eaten or drunk, sent warning letters in March 2025, and began enforcing on April 24, 2025. A Maricopa County judge declined to block that in June 2025 and the hemp trade group appealed; no ruling on the appeal has been reported. You can buy THC drinks, just not at grocery or liquor stores.',
    shipping:
      'Officially no. The Attorney General’s position routes THC drinks through licensed dispensaries, so mail order isn’t a legal sales channel. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Fennemore on the Arizona AG enforcement letters',
        url: 'https://www.fennemorelaw.com/arizona-attorney-general-warns-sale-of-the-thc-infused-products-by-non-licensed-entities-is-illegal/',
      },
      {
        label: 'AZFamily on the licensing rules, November 2025',
        url: 'https://www.azfamily.com/2025/11/18/spending-bill-close-thc-loophole-arizona-clarifies-licensing-rules/',
      },
      {
        label: 'KJZZ on the federal ban in Arizona, December 15, 2026',
        url: 'https://www.kjzz.org/text/politics/2026-12-15/a-new-federal-ban-will-eviscerate-the-market-for-hemp-thc-seltzers-and-gummies-industry-says',
      },
    ],
  },
  {
    code: 'AR',
    name: 'Arkansas',
    status: 'restricted',
    summary: 'Medical card only. Hemp THC drinks are banned, with active enforcement.',
    details:
      'Act 629 (2023) banned intoxicating hemp products. A federal judge blocked it that year, the Eighth Circuit reversed that in June 2025, and the state later won a final judgment. Act 934 (2025) expanded the law and took effect April 22, 2026, when the attorney general certified that the lawsuit was over. The only hemp products allowed now top out at 1mg of total THC per container, with far more CBD than THC, sold by stores holding a state Tobacco Control permit. The attorney general says the state seized more than 6,000 hemp products in under three months after the 2025 ruling. The legal route is the medical marijuana program: its rules allow food or drink with up to 10mg of THC per portion, and licensed dispensaries sell THC sodas to cardholders. Out-of-state patients can apply for a 90-day visiting patient approval, but the Department of Health says some dispensaries stopped serving visitors in late 2026, so call first.',
    shipping:
      'No. The ban covers mail order, and the state actively enforces it. Some out-of-state sites will still take your order and ship it; we do not recommend testing that in a state that seizes product.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Arkansas Department of Health medical marijuana program',
        url: 'https://healthy.arkansas.gov/programs-services/data-statistics-registries/medical-marijuana/',
      },
      {
        label: 'Arkansas medical marijuana amendment and rules',
        url: 'https://www.dfa.arkansas.gov/wp-content/uploads/Medical%5FMarijuana%5FRules%5F1.pdf',
      },
      {
        label: 'Arkansas Attorney General on certifying Act 934, April 22, 2026',
        url: 'https://arkansasag.gov/news-release/attorney-general-griffin-certifies-act-934-of-2025-expanding-the-law-on-intoxicating-hemp-derived-products/',
      },
      {
        label: 'Arkansas hemp statutes (Department of Finance and Administration)',
        url: 'https://www.dfa.arkansas.gov/wp-content/uploads/Hemp-Statutes-for-Website.pdf',
      },
      {
        label: 'Arkansas Advocate on the certification',
        url: 'https://arkadelphian.com/2026/04/22/arkansas-advocate-attorney-general-certifies-hemp-regulating-law/',
      },
    ],
  },
  {
    code: 'CA',
    name: 'California',
    status: 'restricted',
    summary: 'Dispensary only, and only cannabis drinks. Hemp THC drinks can’t be sold anywhere.',
    details:
      'AB 8, signed October 2, 2025, made California’s 2024 emergency rules permanent, and most of it took effect January 1, 2026. Hemp food and drinks can’t contain any detectable THC, which is stricter than the federal 0.4mg cap. THC drinks made from cannabis are on dispensary shelves, not at the corner store. Hemp-derived THC drinks aren’t sold there either: the Department of Cannabis Control says licensed retailers can’t sell hemp products, and that doesn’t change until January 1, 2028, when intoxicating hemp moves into the licensed cannabis system.',
    shipping:
      'Officially no. California keeps intoxicating hemp out of ordinary retail, and some brands, Crescent Canna included, list it as a no-ship state, so the legal route is dispensary shelves. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'California Department of Cannabis Control hemp page',
        url: 'https://www.cannabis.ca.gov/cannabis-laws/hemp/',
      },
      {
        label: 'California Department of Public Health AB 8 FAQ',
        url: 'https://www.cdph.ca.gov/Programs/CEH/DFDCS/Pages/FDBPrograms/FoodSafetyProgram/AssemblyBill8FAQ.aspx',
      },
      {
        label: 'Gilmore Law on AB 8 and the federal ban',
        url: 'https://shaygilmorelaw.com/new-federal-ban-set-to-meet-californias-ab-8-in-regulatory-squeeze-hemp-industry/',
      },
    ],
  },
  {
    code: 'CO',
    name: 'Colorado',
    status: 'restricted',
    summary: 'Dispensary only.',
    details:
      'Colorado routes intoxicating hemp products through its licensed cannabis system. THC drinks are available, but only from dispensaries and state-regulated retailers. The federal change on December 11, 2026 didn’t move anything here. State regulators said Colorado’s hemp rules stay as they are, and those rules cap hemp products at 1.75mg of THC per serving, so THC drinks were already a dispensary product.',
    shipping:
      'Officially no. Same dispensary-only logic as retail, so the legal route is a licensed dispensary. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Marijuana Moment on Colorado’s December 11, 2026 statement',
        url: 'https://www.marijuanamoment.net/colorado-governor-and-willie-nelson-team-up-to-slam-new-federal-hemp-ban/',
      },
    ],
  },
  {
    code: 'CT',
    name: 'Connecticut',
    status: 'restricted',
    summary: 'Licensed channels only: 5mg per container at package stores, 10mg at cannabis retailers.',
    details:
      'Connecticut treats hemp products with meaningful THC as cannabis, so sales run through licensed retailers. Since October 1, 2026, package stores with an infused-beverage endorsement can sell drinks with up to 5mg of THC per container, and dispensaries and cannabis retailers can sell up to 10mg per container. You have to be 21. The federal change didn’t alter this. On December 4, 2026 the Department of Consumer Protection told package stores and manufacturers there’s no change to state law for drinks with 5mg or less of THC, though drinks can no longer cross state lines, so expect Connecticut-made brands.',
    shipping:
      "Not really. Sales run through Connecticut's licensed system, so out-of-state mail order is off the table.",
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Connecticut Department of Consumer Protection notice, December 4, 2026',
        url: 'https://portal.ct.gov/cannabis/-/media/cannabis/notices/2026/12042026-federal-law-re-infused-beverages.pdf',
      },
      {
        label: 'Connecticut cannabis portal on THC-infused beverages',
        url: 'https://portal.ct.gov/cannabis/knowledge-base/articles/thc-infused-beverages',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'DE',
    name: 'Delaware',
    status: 'restricted',
    summary:
      'Liquor store sales ended with the federal change. State regulators told stores to pull THC drinks by December 12, 2026.',
    details:
      'Delaware kept intoxicating hemp out of ordinary retail and inside its cannabis program. HB 373, signed July 23, 2026, changes that: licensed liquor stores and marijuana retailers can sell THC drinks to adults 21+, capped at 10mg of delta-9 per single-serving container and 60mg per package, and the THC has to be extracted from hemp rather than converted from other cannabinoids. Most of the law takes effect October 21, 2026, which gives the new market about three weeks before the federal date lands on it. In October 2026 the alcohol commissioner’s office published its guidance for licensees, and it tempers the launch. Liquor stores can’t just start selling on October 21. They have to email the office a permit request with a floor plan and an inventory, pass an inspection, and buy only from a wholesaler the marijuana commissioner has endorsed, and the office says it won’t process permits until those wholesaler endorsements are underway. Compliant stock already on the shelf can stay if it’s reported first. Single-serving containers have to be at least 12 ounces, 750ml bottles top out at 170mg, and anything over the caps, mixed with alcohol, or made with THC other than delta-9 extract has to be gone by October 21. Bars, taprooms, and restaurants get no pathway at all and were told to clear their products by the same date. HB 373 was written to repeal itself the day the federal hemp change took effect. It did on December 11, 2026, and the alcohol and marijuana commissioners told license holders that their permits were no longer valid, that it was no longer legal to make, transport or sell THC-infused beverages in their stores, and that everything had to come off the shelves or they’d risk their license. Only THC products made and sold inside Delaware’s regulated marijuana program are legal now.',
    shipping:
      'No. The law that allowed liquor store sales repealed itself on December 11, 2026, and it never allowed mail order. Most national brands stopped taking online orders around then too.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Delaware alcohol and marijuana commissioners’ notice to licensees, December 11, 2026',
        url: 'https://oabcc.delaware.gov/wp-content/blogs.dir/221/files/sites/221/2026/12/OABCC-and-OMC-Communication-12.10.26.pdf',
      },
      {
        label: 'Marijuana Moment on Delaware HB 373',
        url: 'https://www.marijuanamoment.net/delaware-governor-signs-bill-to-regulate-and-tax-hemp-thc-drinks/',
      },
      {
        label: 'Delaware OABCC THC-infused beverages guidance (October 2026)',
        url: 'https://oabcc.delaware.gov/wp-content/blogs.dir/221/files/sites/221/2026/10/Fall-2026-OABCC-Communication-HB-373.pdf',
      },
    ],
  },
  {
    code: 'FL',
    name: 'Florida',
    status: 'restricted',
    summary: 'The state began treating hemp THC drinks as adulterated on December 11, 2026, with stop-sale orders.',
    details:
      'Hemp drinks under 0.3% delta-9 THC were sold to adults 21+ under the state hemp program. Lawmakers have tried repeatedly to pass a beverage framework, and the 2026 session ended with every hemp beverage bill dead. That open shelf ended on December 11, 2026. On December 4, 2026 the state Department of Agriculture and Consumer Services told food establishments that, unless something changes at the federal level, any hemp product the new federal definition turns into a controlled substance would be treated as adulterated under Florida law from December 11, with stop-sale orders and possible fines. That’s nearly every THC drink that was sold here. In mid-December a Florida hemp trade group and several businesses sued the department in Broward County circuit court, saying it’s enforcing a federal standard the legislature never adopted, and asked a judge to stop it. There’s no ruling yet.',
    shipping:
      'Not anymore, in practice. Florida was one of the easiest states to order into until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-20',
    sources: [
      {
        label: 'Florida Department of Agriculture notice to food establishments, December 4, 2026',
        url: 'https://foodpermit.fdacs.gov/Documents/Notice-December-2026.pdf',
      },
      {
        label: 'Florida Phoenix on the lawsuit against the department, December 17, 2026',
        url: 'https://floridaphoenix.com/2026/12/17/florida-hemp-companies-file-lawsuit-against-state-for-enforcing-federal-ban/',
      },
    ],
  },
  {
    code: 'GA',
    name: 'Georgia',
    status: 'legal',
    summary:
      'Still legal under state law with a 10mg serving cap, and the state says it’s enforcing its own rules. Supply is thinner since December 11.',
    details:
      'Georgia regulates hemp beverages through the Department of Agriculture under SB 494: 21+, 10mg of delta-9 per 12oz serving, with testing and warning labels required. Two 2026 attempts to tighten that went nowhere. SB 33 started as a hemp bill that would have set new total THC limits, but in the last days of the session its hemp language was stripped out and replaced with a property tax measure, and that is what the governor signed on May 11, 2026. SB 254, which would have cut drinks to 5mg per serving and confined sales to liquor stores, died in a House committee in March 2026. One local quirk: liquor stores are the one place in Georgia that cannot sell these, so look in convenience stores and hemp shops instead. The federal cap that took effect December 11, 2026 didn’t change Georgia’s law. On December 14 Agriculture Commissioner Tyler Harper told license holders the department will keep enforcing Georgia’s hemp law as written and doesn’t expect to change its licensing, inspections or enforcement because of the federal change. He also warned that following Georgia law doesn’t protect a business from federal enforcement. In practice some shops have pulled product and some brands have paused production, so what’s on the shelf varies.',
    shipping:
      'Mostly not anymore. Most national brands shipped to Georgia until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-29',
    sources: [
      {
        label: 'Georgia Department of Agriculture statement and regulatory advisory, December 14, 2026',
        url: 'https://agr.georgia.gov/pr/commissioner-tyler-harper-issues-statement-regulatory-advisory-federal-hemp-changes',
      },
      {
        label: 'Georgia General Assembly: SB 33 history',
        url: 'https://www.legis.ga.gov/legislation/69550',
      },
      {
        label: 'The Current on SB 33 becoming a property tax bill',
        url: 'https://thecurrentga.org/2026/05/12/governor-kemp-signs-property-tax-measure-igniting-constitutional-debate/',
      },
      {
        label: 'Georgia DOR bulletin on hemp in liquor stores',
        url: 'https://dor.georgia.gov/document/document/atd-policy-bulletin-2025-01-overview-restriction-hemp-products-retail-package/download',
      },
    ],
  },
  {
    code: 'HI',
    name: 'Hawaii',
    status: 'restricted',
    summary:
      'Hemp drinks are capped at 0.5mg of THC per container. Medical dispensaries sell cannabis drinks to cardholders only.',
    details:
      'Hawaii uses a total-THC standard and bans converted cannabinoids like delta-8. State hemp rules do allow beverages, but only up to 0.5mg of total THC per container, so the 5mg and 10mg drinks sold elsewhere can’t be sold here. Since July 1, 2026 anyone selling hemp products in Hawaii, online sellers included, needs a state registration. On December 11, 2026 the Department of Health said it will keep regulating hemp products under state law, and that following Hawaii’s rules doesn’t make a product legal under federal law, where the cap is 0.4mg. Hawaii has no adult-use stores. Medical dispensary rules allow cannabis drinks, and you need a medical cannabis card to shop there.',
    shipping:
      'No. Out-of-state sellers need a Hawaii registration and have to meet the 0.5mg cap, so mainstream THC drinks can’t legally be shipped in.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Hawaii Department of Health hemp retailer and distributor FAQ',
        url: 'https://health.hawaii.gov/hempprogram/retailer-distributor-registry-faq/',
      },
      {
        label: 'Hawaii Department of Health notice on the federal change, December 11, 2026',
        url: 'https://health.hawaii.gov/hempprogram/files/2026/12/FedHempNotification-12112026.pdf',
      },
      {
        label: 'Hawaii Department of Health medical cannabis edibles FAQ',
        url: 'https://health.hawaii.gov/medicalcannabis/?p=2225',
      },
    ],
  },
  {
    code: 'ID',
    name: 'Idaho',
    status: 'banned',
    summary: 'Banned. Zero tolerance for any THC.',
    details:
      'Idaho requires 0% THC in any hemp product sold. The Department of Agriculture’s hemp FAQ says THC is illegal in all manufactured hemp products, drinks included. HB 879, in effect since July 1, 2026, put stores that sell hemp products under the state hemp law without loosening anything, and a medical cannabis initiative didn’t make the November 2026 ballot. There is no legal THC drink of any kind here.',
    shipping: 'No. Zero-tolerance means zero shipping. Any vendor offering to ship THC to Idaho is one to avoid.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Idaho State Department of Agriculture hemp FAQ',
        url: 'https://agri.idaho.gov/ag-inspections/agricultural-services/hemp/frequently-asked-questions/',
      },
      {
        label: 'Idaho HB 879 (2026)',
        url: 'https://legislature.idaho.gov/sessioninfo/2026/legislation/H0879/',
      },
    ],
  },
  {
    code: 'IL',
    name: 'Illinois',
    status: 'restricted',
    summary:
      'Dispensary-only since November 12, 2026. A federal judge declined to pause the law on November 19, so the reprieve for the businesses that sued is over.',
    details:
      'Illinois was one of the friendlier states for hemp drinks until SB 3222 ended that. The governor signed it on June 12, 2026. Sales to anyone under 21 stopped immediately, and on November 12, 2026 the state adopted the same 0.4mg total THC per container line the federal government is using, which pushes anything stronger into the licensed cannabis system. Illinois wrote the 0.4mg cap and the November 12 date into its own statute, deliberately aligned with the federal timetable rather than adopted by reference to it, so when Congress pushed the federal drinks deadline to December 11, 2026, the Illinois date did not move with it. That is why the cap landed here a month before most of the country. The Department of Agriculture’s October 21, 2026 bulletin spells out the rules: delta-9, delta-8, THCa, THC-O, HHC and THC-P all count toward the 0.4mg total, and anything over that line can only be sold by a licensed cannabis dispensary, with unlicensed sales treated as unlicensed cannabis sales and penalties to match. Retailers don’t need a license for what still counts as hemp, and the bulletin says nothing about a sell-through period for stock over the cap. A court challenge hasn’t stopped it. On November 5, 2026 the Illinois Healthy Alternatives Association and five hemp businesses sued Attorney General Raoul and the heads of five state agencies in federal court in Chicago (Illinois Healthy Alternatives Association v. Raoul, N.D. Ill. 1:26-cv-13799, assigned to Judge Martha Pacold on November 6) and asked for a temporary restraining order, arguing the law discriminates against out-of-state companies under the Commerce Clause. In a joint court filing reported on November 9, the state agreed not to enforce the Hemp Act against the plaintiffs or the association’s members, roughly 250 companies, until the court hears the request for a restraining order and preliminary injunction on November 19. That agreement never suspended the law statewide, and it’s over now. On November 19 Judge Pacold denied the restraining order from the bench, and the state’s promise not to enforce expired at 5pm that day, so the cap applies to every seller, the plaintiffs included. The state’s lawyers didn’t say when enforcement against those businesses would start. The judge left the door open to a preliminary injunction, and a December 15 court date has passed with no ruling reported, so the cap is still in force for everyone. The plaintiffs’ attorney said in November they were exploring an appeal. For shoppers, most of the shelf was already gone: liquor stores and breweries were clearing their THC drinks the first week of November, the United Center and the Salt Shed planned to drop them on November 12, and Governor Pritzker’s post-election agenda, released November 4, asked Congress to let the federal ban take effect on December 11 too, which it did.',
    shipping:
      'Officially no, since November 12, 2026. Illinois now treats anything over 0.4mg of total THC per container as cannabis, so the legal route is a licensed dispensary. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Marijuana Moment on the signed bill',
        url: 'https://www.marijuanamoment.net/illinois-governor-signs-bill-to-double-marijuana-possession-limit-restrict-hemp-thc-products-and-reform-rules-for-businesses/',
      },
      {
        label: 'Daily Herald on the November 19 ruling',
        url: 'https://www.dailyherald.com/2026/11/19/illinois-hemp-businesses-lose-block-state-law/',
      },
      {
        label: 'NBC Chicago on the November 19 ruling',
        url: 'https://www.nbcchicago.com/news/local/thc-drinks-can-officially-only-be-purchased-and-sold-in-dispensaries-in-illinois/4019312/',
      },
      {
        label: 'IDFPR SB 3222 fact sheet',
        url: 'https://idfpr.illinois.gov/content/dam/soi/en/web/idfpr/forms/cannabis/sb-3222-fact-sheet.pdf',
      },
      {
        label: 'Illinois Department of Agriculture bulletin on the Hemp Act (October 21, 2026)',
        url: 'https://agr.illinois.gov/content/dam/soi/en/web/cannabis/documents/idoa/informational-bulletin-illinois-hemp-act-update.pdf',
      },
      {
        label: 'Block Club Chicago on the November 5 lawsuit',
        url: 'https://blockclubchicago.org/2026/11/06/illinois-hemp-industry-advocates-sue-state-ahead-of-sweeping-hemp-derived-thc-ban/',
      },
      {
        label: 'Block Club Chicago on the enforcement pause and the November 19 hearing',
        url: 'https://blockclubchicago.org/2026/11/10/illinois-delays-hemp-thc-ban-for-250-businesses-that-sued-over-it/',
      },
      {
        label: 'Marijuana Herald on who the pause covers',
        url: 'https://themarijuanaherald.com/2026/11/illinois-agrees-to-pause-hemp-thc-enforcement-for-250-businesses-until-november-19-amid-federal-lawsuit/',
      },
      {
        label: 'Docket for Illinois Healthy Alternatives Association v. Raoul (N.D. Ill. 1:26-cv-13799)',
        url: 'https://www.courtlistener.com/docket/75081497/illinois-healthy-alternatives-association-v-kwame-raoul/',
      },
      {
        label: 'Marijuana Herald on Governor Pritzker’s congressional agenda',
        url: 'https://themarijuanaherald.com/2026/11/illinois-governor-jb-pritzker-calls-on-congress-to-let-federal-ban-on-intoxicating-hemp-take-effect/',
      },
    ],
  },
  {
    code: 'IN',
    name: 'Indiana',
    status: 'legal',
    summary: 'Legal under state law, but the regulator and the attorney general disagree about what happens next.',
    details:
      'Hemp drinks are widely sold under the federal farm bill definition and there is no beverage-specific state law. The attorney general has taken a hostile view of delta-8 products, so the broader hemp market has some legal fog, but delta-9 drinks under 0.3% are on shelves. On December 11, 2026 the Alcohol and Tobacco Commission said it and the State Excise Police won’t enforce the new federal hemp definition, because that’s the federal government’s job, and that Indiana law hasn’t changed. It also said that doesn’t stop federal authorities from enforcing it. The attorney general’s office answered on December 13 that it wasn’t consulted and is working to get these products off shelves under consumer protection law. It hasn’t said which stores or how. The governor’s office backed the commission, saying it will change its approach only if state law changes.',
    shipping:
      'Not anymore, in practice. Brands shipped to Indiana under the federal default until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Indiana Alcohol and Tobacco Commission letter, December 11, 2026',
        url: 'https://www.in.gov/atc/files/Federal%20Hemp%20Ban%20Letter%202026.pdf',
      },
      {
        label: '14 News on the attorney general’s response, December 13, 2026',
        url: 'https://www.14news.com/2026/12/13/indiana-atc-says-it-wont-enforce-new-federal-hemp-definition-ag-pursues-action/',
      },
      {
        label: 'WISH-TV on the governor’s and attorney general’s offices, December 14, 2026',
        url: 'https://www.yahoo.com/news/politics/articles/braun-rokitas-offices-split-response-121231350.html',
      },
      {
        label: 'WTHR on the Alcohol and Tobacco Commission statement, December 11, 2026',
        url: 'https://www.wthr.com/article/money/consumer/indiana-atc-says-it-will-not-enforce-federal-hemp-ban-thc-marijuana-law-regulation-delta-8-delta-9-products/531-1f4eb379-b09e-4420-9fba-65ceef9552ca',
      },
      {
        label: '21Alive on the commission and State Excise Police',
        url: 'https://www.21alivenews.com/2026/12/12/indiana-atc-state-excise-police-say-they-wont-enforce-federal-thc-restrictions/',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'IA',
    name: 'Iowa',
    status: 'restricted',
    summary:
      'The state says its hemp registration doesn’t cover anything over the federal limit as of December 11, 2026.',
    details:
      'Iowa’s 2024 consumable hemp law allows drinks up to 4mg THC per serving and 10mg per container, 21+. That kept the lightest seltzers legal and pushed anything stronger off the shelf. The federal cap of 0.4mg per container, in effect since December 11, 2026, is far below that. The state health department says “An Iowa consumable hemp registration does not authorize the sale of products prohibited under federal law,” and that federal law gives no sell-through period for what’s already on shelves.',
    shipping:
      'Not anymore, in practice. Only low-dose drinks could ship to Iowa, under its 4mg per serving and 10mg per container caps, until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-11',
    sources: [
      {
        label: 'Iowa HHS FAQ on the federal hemp law changes',
        url: 'https://hhs.iowa.gov/health-prevention/consumable-hemp/consumable-hemp-federal-hemp-law-changes-faqs',
      },
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
    ],
  },
  {
    code: 'KS',
    name: 'Kansas',
    status: 'unclear',
    summary: 'Gray area. No framework, and officials read the law strictly.',
    details:
      'Kansas has no licensing program and no beverage law. Authorities interpret the hemp limit as covering all forms of THC, which puts most intoxicating products on shaky ground even though enforcement is uneven. Wichita shops cleared their shelves ahead of the federal cap on December 11, 2026 and told KCUR they couldn’t get an answer from the state.',
    shipping:
      'Gray, like everything else here. Many national brands shipped to Kansas, but the state’s strict reading of THC limits applies to mail order too. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'KCUR on Kansas hemp stores and the federal change, December 9, 2026',
        url: 'https://www.kcur.org/2026-12-09/kansas-hemp-store-owners-prepare-for-federal-ban-on-their-products',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'KY',
    name: 'Kentucky',
    status: 'legal',
    summary: 'Legal at retail with a 5mg serving cap.',
    details:
      'Kentucky regulates hemp beverages through Alcoholic Beverage Control: 21+, 5mg of intoxicating cannabinoids per 12 oz serving, sold in licensed liquor stores, with testing and labeling requirements. On December 11, 2026, the day the federal cap started, Governor Andy Beshear signed an executive order telling state agencies to keep enforcing Kentucky’s hemp laws. It covers only what’s grown, made and sold inside Kentucky, and these drinks are still illegal under federal law. Some stores and distributors had cleared their stock before the order came out, so shelves may be thin for a while.',
    shipping:
      'Not anymore, in practice. Compliant brands shipped to Kentucky within its 5mg serving cap until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Kentucky Public Health memo to hemp permit holders, December 11, 2026',
        url: 'https://governor.ky.gov/attachments/Hemp_Permit_Holder_Guidance_12.11.2026.pdf',
      },
      {
        label: 'Executive Order 2026-818, December 11, 2026',
        url: 'https://governor.ky.gov/attachments/2026_12_11_Executive_Order_2026_818%20Re-Hemp.pdf',
      },
      {
        label: 'Alcoholic Beverage Control memo to license holders, December 11, 2026',
        url: 'https://governor.ky.gov/attachments/2026_12_11_ABC_CIB_Guidance.pdf',
      },
    ],
  },
  {
    code: 'LA',
    name: 'Louisiana',
    status: 'restricted',
    summary:
      'The state health department is taking drinks over the federal limit off its registry as of December 11, 2026.',
    details:
      'Louisiana allows consumable hemp products at up to 5mg THC per serving, 21+, with testing and labeling enforced through the Office of Alcohol and Tobacco Control. On December 10, 2026 the state health department said it was preparing to take products over the federal 0.4mg limit off the state’s consumable hemp registry, and told stores to send that stock back to suppliers. The Office of Alcohol and Tobacco Control put it in writing on December 9: nothing over the federal limit can be sold, displayed or transferred from December 11, with no sell-through period. It said it “will initially focus on education and compliance.”',
    shipping:
      'No. The Office of Alcohol and Tobacco Control told remote sellers on December 9, 2026 to take anything over the federal limit off any platform selling into Louisiana, and federal protection for shipping hemp drinks across state lines ended on December 11. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Louisiana ATC Public Advisory 2026-005, December 9, 2026',
        url: 'https://atc.louisiana.gov/news-events/newsfeed-archive/2026-005-atc-public-advisory-federal-change-to-the-definition-of-hemp-effective-december-11-2026',
      },
      {
        label: 'KALB on the Louisiana Department of Health notice, December 10, 2026',
        url: 'https://www.kalb.com/2026/12/10/louisiana-department-health-warns-new-federal-hemp-restrictions/',
      },
    ],
  },
  {
    code: 'ME',
    name: 'Maine',
    status: 'restricted',
    summary: 'Out of ordinary stores since December 11, 2026. Maine’s hemp law follows the federal definition.',
    details:
      'Maine handles these drinks under its hemp law, not its cannabis program. The hemp program sits with the Department of Agriculture, Conservation and Forestry, and a 2025 law set a minimum age of 21 plus packaging and labeling rules for what the statute calls potentially intoxicating hemp products. Drinks were sold at ordinary retail under that law until December 11, 2026. Maine’s hemp law defines hemp by the federal definition, so the federal cap carried over. The liquor bureau and the Office of Cannabis Policy told sellers in November that these products “will be prohibited from sale at gas stations, liquor stores, bars, restaurants and many other retail locations,” and News Center Maine reported on December 11 that stores, bars and restaurants had taken them off shelves and menus. How it’ll be enforced isn’t clear yet. Drinks made inside the state’s cannabis program are a separate product and aren’t affected. A lawmaker filed an emergency bill on December 11 to bring hemp drinks back, and nothing has passed.',
    shipping:
      'Officially no. Maine’s rules keep most national brands from shipping here, and Crescent Canna lists it as a no-ship state, so the legal route is Maine’s own licensed retail. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'WGME on the state’s joint notice',
        url: 'https://wgme.com/news/local/hemp-derived-thc-drinks-to-be-banned-in-maine-next-month-maine-marijuana-cannabis',
      },
      {
        label: 'News Center Maine on drinks leaving stores, December 11, 2026',
        url: 'https://www.yahoo.com/news/us/articles/ban-certain-thc-drinks-begins-171240030.html',
      },
      {
        label: 'Maine Revised Statutes, Title 7, section 2231 (hemp)',
        url: 'https://legislature.maine.gov/statutes/7/title7sec2231.html',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'MD',
    name: 'Maryland',
    status: 'restricted',
    summary: 'Dispensary only since 2023.',
    details:
      'Maryland requires hemp products over 0.5mg of THC per serving or 2.5mg per package to be sold through licensed cannabis dispensaries. A court order kept the state from enforcing that against hemp shops from October 2023 until the Appellate Court of Maryland reversed it on September 9, 2025. On December 21, 2026 the Maryland Cannabis Administration told dispensaries they can sell hemp products in their public waiting areas, said it will keep enforcing state law, and warned that selling products over the federal 0.4mg cap carries federal risk. A 2026 bill to allow THC drinks in liquor stores didn’t pass.',
    shipping:
      'Officially no. Dispensary-only at retail means mail order is not a legal sales channel, so the legal route is a licensed dispensary. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Maryland Cannabis Administration bulletin, December 21, 2026',
        url: 'https://cannabis.maryland.gov/laws-reports/bulletins-notices/federal-changes-impacting-sale-hemp-derived-products-dispensaries-revision',
      },
      {
        label: 'Maryland Cannabis Administration notice on the appeals ruling, September 18, 2025',
        url: 'https://cannabis.maryland.gov/Documents/2025_PDF_Files/Bulletins/Update%20on%20Intoxicating%20THC%20Products.pdf',
      },
      {
        label: 'Maryland SB 1008 (2026)',
        url: 'https://mgaleg.maryland.gov/mgawebsite/Legislation/Details/SB1008?ys=2026RS',
      },
    ],
  },
  {
    code: 'MA',
    name: 'Massachusetts',
    status: 'restricted',
    summary: 'Not allowed outside dispensaries, and regulators mean it.',
    details:
      'A 2024 joint advisory from state agencies says hemp-derived THC and CBD cannot be added to food or drinks sold in the state, and the liquor commission has warned licensees they could lose licenses over it. Dispensary products are the only sanctioned route. The federal cap that took effect December 11, 2026 doesn’t change that. A state agriculture department spokesperson told the Telegram & Gazette on December 10 that nothing will change here.',
    shipping:
      'Officially no. Regulators have warned licensees directly, and the legal route is a licensed dispensary. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Telegram & Gazette on Massachusetts and the federal change, December 2026',
        url: 'https://www.yahoo.com/news/us/articles/federal-hemp-thc-ban-goes-101409512.html',
      },
      {
        label: 'Boston Globe on the hemp crackdown',
        url: 'https://www.bostonglobe.com/2026/04/05/business/intoxicating-hemp-ban-farm-bill/',
      },
    ],
  },
  {
    code: 'MI',
    name: 'Michigan',
    status: 'restricted',
    summary: 'Regulated like cannabis, sold through dispensaries.',
    details:
      'Michigan treats THC drinks as marijuana products. The limits are 10mg per serving and 100mg per container, and sales run through licensed marijuana retailers, not ordinary stores. On December 15, 2026 the Cannabis Regulatory Agency repeated that outside the licensed marijuana system, THC and CBD aren’t approved ingredients in food or drinks. Senate bills introduced in December 2026 would allow low-THC drinks through the alcohol system, but none has passed.',
    shipping:
      'Officially no. Hemp drinks route through licensed marijuana retailers, which cannot mail THC. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
      {
        label: 'Michigan Cannabis Regulatory Agency on the federal hemp changes, December 15, 2026',
        url: 'https://www.michigan.gov/lara/news-releases/2026/12/15/press-release-cra-provides-information-on-michigan-cannabis-requirements-and-federal-hemp-changes',
      },
      {
        label: 'Michigan SB 1236 (2026)',
        url: 'https://legislature.mi.gov/Bills/Bill?ObjectName=2026-SB-1236',
      },
    ],
  },
  {
    code: 'MN',
    name: 'Minnesota',
    status: 'legal',
    summary: 'The model state. Still legal under state law, though some stores have gone cash only.',
    details:
      'Minnesota built the country’s most visible hemp drink market: 5mg per serving, licensed and lab-tested, sold in liquor stores, taprooms, and big retail. It is the template everyone else argues about. The federal cap that took effect December 11, 2026 didn’t change Minnesota law. The Office of Cannabis Management says its definitions aren’t changing, and its director said on December 11 that products made and already in Minnesota “can continue to be sold in Minnesota through our licensed retail and licensed dispensary framework.” The squeeze is on the money side. Banks and card companies are backing away, so some stores and breweries have gone cash only, and some chains have thinned their shelves.',
    shipping:
      'Not anymore, in practice. Minnesota’s licensed market included compliant direct shipping until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Minnesota Office of Cannabis Management on the federal hemp changes',
        url: 'https://mn.gov/ocm/businesses/resources/hemp/federal-hemp-changes.jsp',
      },
      {
        label: 'MPR News on what continues in Minnesota, December 11, 2026',
        url: 'https://www.mprnews.org/story/2026/12/11/federal-hemp-thc-ban-now-in-effect-what-to-know',
      },
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
    ],
  },
  {
    code: 'MS',
    name: 'Mississippi',
    status: 'restricted',
    summary: 'Medical card only. Hemp THC drinks are effectively banned.',
    details:
      'Mississippi has no legal framework for hemp THC drinks. A June 2025 attorney general opinion says hemp products made to be eaten or drunk are illegal unless the FDA approved them or a licensed medical cannabis dispensary sells them. Enforcement was uneven, county by county, and some stores kept selling THC drinks until the federal cap took effect on December 11, 2026. A Gulf Coast shop that had sold THC soda for years told WLOX that week that everything it carried was over the new limit. SB 2645, which would have banned hemp, THC, and kratom beverages outright, died in committee in February 2026. The legal route is the medical cannabis program: its rules list beverages as an allowed product, and licensed dispensaries sell THC seltzers and drink shots to cardholders. Visitors with a card from another state can apply for a 15-day Mississippi card, twice a year at most. Without a card, don’t count on finding drinks here.',
    shipping: 'No. Effectively banned at retail and by mail alike.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Mississippi medical cannabis processing rules',
        url: 'https://www.mmcp.ms.gov/sites/default/files/Documents/Title15Part22Subpt6Processing.pdf',
      },
      {
        label: 'Mississippi Code 41-137-39, nonresident cards',
        url: 'https://codes.findlaw.com/ms/title-41-public-health/ms-code-sect-41-137-39/',
      },
      {
        label: 'Mississippi Public Broadcasting on the attorney general opinion',
        url: 'https://www.mpbonline.org/blogs/news/ag-opinion-on-hemp-triggers-legal-chaos-for-cbd-sellers-consumers/',
      },
      {
        label: 'WLOX on Gulf Coast shops and the federal ban, December 2026',
        url: 'https://www.wlox.com/2026/12/10/gulf-coast-business-owners-prepare-federal-ban-hemp-derived-thc-products-takes-effect-dec-11/',
      },
    ],
  },
  {
    code: 'MO',
    name: 'Missouri',
    status: 'restricted',
    summary:
      'Hemp THC drinks ended at ordinary retail on December 11, 2026. Other hemp THC products ended November 12.',
    details:
      'Missouri drinks were legal until December 11, 2026. HB 2641 (signed April 2026) adopts the federal 0.4mg total THC cap, and because the Missouri law carves out beverages specifically, Missouri tracks the federal date for drinks rather than fixing its own. That wrinkle paid off for a month: the federal delay signed on September 2, 2026 moved the drinks deadline to December 11, 2026, so Missouri beverages got the extra month too. Everything else intoxicating and hemp-derived came off the shelf on November 12, 2026, since the products made from cannabinoids the plant cannot produce on its own were left out of the delay entirely. The court challenge is over, at least for now. On November 4, 2026 a federal judge in the Western District of Missouri, M. Douglas Harpool, dismissed the suit the Missouri Hemp Trade Association, Lifted Liquids and MNG 2005 filed in July, rejecting their preemption, vagueness and interstate commerce arguments, and the plaintiffs say they’re weighing an appeal. The same day Attorney General Catherine Hanaway sued four shops in Aurora, Des Peres, Independence and Rock Port for selling what the state says was marijuana labeled as hemp flower, and promised more suits once the law gives her office its full powers on November 12. None of that touched compliant drinks before December 11, but it tells you how the state plans to enforce. Since December 11 the penalties are real: the Missouri Independent reports fines of $5,000 per sale and a felony charge for sellers. A state senator has pre-filed a bill to license the drinks like alcohol.',
    shipping:
      'Not anymore, in practice. Drinks shipped to Missouri until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Missouri Independent via KBIA on the drink ban and the bill to bring them back, December 14, 2026',
        url: 'https://www.kbia.org/missouri-news/2026-12-14/missouris-ban-on-hemp-thc-drinks-in-effect-but-a-push-to-bring-them-back-is-underway',
      },
      {
        label: 'KCUR on the Missouri ban and the federal stopgap',
        url: 'https://www.kcur.org/politics-elections-and-government/2026-08-17/missouri-hemp-thc-drinks-ban-congress',
      },
      {
        label: 'Missouri attorney general on the November 4 dismissal and retailer suits',
        url: 'https://ago.mo.gov/attorney-general-hanaway-launches-statewide-action-against-illegal-marijuana-defeats-challenge-to-intoxicating-cannabinoid-law/',
      },
      {
        label: 'Marijuana Herald on the dismissal',
        url: 'https://themarijuanaherald.com/2026/11/federal-judge-dismisses-challenge-to-missouri-hemp-law-as-attorney-general-sues-four-retailers/',
      },
    ],
  },
  {
    code: 'MT',
    name: 'Montana',
    status: 'restricted',
    summary: 'Hemp THC products can’t be sold to consumers. Licensed dispensaries only.',
    details:
      'Montana has capped hemp products at 0.5mg of THC per serving and 2mg per package since 2023. In May 2025, SB 375 went further: a hemp product containing any delta-9 THC can’t be sold to a consumer in Montana unless the FDA has authorized it as a food or drug. That rules out hemp THC drinks entirely. Marijuana products can only be sold by licensed dispensaries.',
    shipping: 'No. The ban covers any sale to a Montana consumer, however the product arrives.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Montana Code 50-31-239, hemp products containing THC',
        url: 'https://mca.legmt.gov/bills/mca/title_0500/chapter_0310/part_0020/section_0390/0500-0310-0020-0390.html',
      },
      {
        label: 'Montana Code 16-12-117, the per-serving and per-package caps',
        url: 'https://mca.legmt.gov/bills/mca/title_0160/chapter_0120/part_0010/section_0170/0160-0120-0010-0170.html',
      },
      {
        label: 'Montana Department of Revenue 2025 legislative updates',
        url: 'https://revenue.mt.gov/cannabis/2025-legislative-updates',
      },
    ],
  },
  {
    code: 'NE',
    name: 'Nebraska',
    status: 'unclear',
    summary:
      'Gray area, and getting thinner. Stores are pulling drinks and the attorney general won’t say how he’ll enforce.',
    details:
      'Nebraska law mirrors the federal farm bill with no beverage-specific rules, and drinks were sold in practice until December 11, 2026. But the attorney general has aggressively pursued hemp retailers, so treat this one as unsettled. Since the federal cap took effect, Omaha-area shops and a brewery have pulled their THC drinks, and WOWT reported on December 14 that the attorney general declined to say how the ban will be enforced.',
    shipping:
      'Gray. Many brands shipped to Nebraska under the permissive statute, but the enforcement climate made it unsettled, mail order included. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'WOWT on Omaha-area businesses after the federal change, December 14, 2026',
        url: 'https://www.wowt.com/2026/12/15/federal-ban-hemp-derived-thc-products-takes-effect-leaving-omaha-area-businesses-with-choice/',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'NV',
    name: 'Nevada',
    status: 'restricted',
    summary: 'Dispensary only.',
    details:
      'Nevada has no law allowing hemp THC drinks to be sold at bars, liquor stores, grocery stores, or convenience stores, and state food rules require hemp ingredients in food and drinks to be FDA approved. Converted THC like delta-8 is banned outright. That leaves licensed dispensaries as the only place for THC drinks. No hemp seltzers at the mini-mart, even in Vegas. A state study committee reported in 2026 and recommended staying in line with the federal 0.4mg cap; any new framework is up to the 2027 Legislature.',
    shipping:
      'Officially no. There’s no legal route for hemp THC drinks outside the licensed cannabis system, so the legal route is a licensed dispensary. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Nevada hemp study report to the Legislature under AB 76 (2026)',
        url: 'https://www.leg.state.nv.us/Division/Research/Documents/RTTL_2025_AB076_Sec54.3_2026.pdf',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'NH',
    name: 'New Hampshire',
    status: 'unclear',
    summary: 'Gray area. Sold in practice, frowned on by authorities.',
    details:
      'New Hampshire has no formal ban, and hemp drinks showed up at retail before the federal cap took effect on December 11, 2026. State authorities have signaled that intoxicating hemp cannabinoids are not legal under state law, though, so the ground here is soft. Senate Bill 624, a bill restricting hemp-derived THC products, was signed July 2, 2026 as chapter 275, with most of it taking effect January 1, 2027.',
    shipping:
      'Gray. Brands generally shipped to New Hampshire, but the state’s position on intoxicating hemp made it less settled than it looked. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'New Hampshire SB 624 (2026) bill history',
        url: 'https://bills.nhliberty.org/bills/2026/SB624',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'NJ',
    name: 'New Jersey',
    status: 'restricted',
    summary: 'Dispensary-only since December 11, 2026. Liquor stores could sell 5mg drinks until then.',
    details:
      'New Jersey’s 2026 laws let licensed liquor retailers and cannabis stores sell hemp drinks capped at 5mg per serving and 10mg per container. Those same laws set November 13, 2026 as the day anything over the new federal 0.4mg line would become cannabis and move to dispensaries only, but that date moved. Senate President Nicholas Scutari introduced S 4635 on October 1, 2026 to swap the fixed November 13 cutoff for the federal one, December 11 or later if Congress delays again. On October 15, 2026 the Senate Judiciary Committee and the Assembly State and Local Government Committee both advanced the bills without a no vote. On October 22 the full Senate passed S 4635 37 to 0, and on October 29 the Assembly substituted it for its own A 5604 and passed it 75 to 2, and Governor Sherrill signed it on November 12, the day before the old cutoff. So liquor stores and cannabis stores could keep selling 5mg drinks until the federal ban landed on December 11, 2026, and since then anything over 0.4mg is dispensary-only cannabis.',
    shipping:
      'Officially no. New Jersey’s 2026 law bans online sales of intoxicating hemp products outright, and since December 11, 2026 dispensaries are the only legal route. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-11',
    sources: [
      {
        label: 'NJ Cannabis Regulatory Commission FAQ',
        url: 'https://www.nj.gov/cannabis/resources/faqs/intoxicating-hemp/index.shtml',
      },
      {
        label: 'Marijuana Herald on S 4635 and the deadline extension bill',
        url: 'https://themarijuanaherald.com/2026/10/new-jersey-senate-president-introduces-bill-to-extend-intoxicating-hemp-beverage-sales-deadline-to-match-federal-law/',
      },
      {
        label: 'Marijuana Herald on the October 15 committee votes',
        url: 'https://themarijuanaherald.com/2026/10/new-jersey-senate-and-assembly-committees-unanimously-advance-bills-extending-intoxicating-hemp-beverage-sales-deadline/',
      },
      {
        label: 'Marijuana Herald on the October 22 Senate vote',
        url: 'https://themarijuanaherald.com/2026/10/new-jersey-senate-votes-37-to-0-to-extend-hemp-beverage-sales-deadline-align-it-with-future-federal-changes/',
      },
      {
        label: 'Heady NJ on the Assembly Appropriations vote',
        url: 'https://headynj.com/breaking/nj-legislature-ramming-hemp-drinks-ban-deadline-extension-through/',
      },
      {
        label: 'Marijuana Herald on the October 29 Assembly vote',
        url: 'https://themarijuanaherald.com/2026/10/new-jersey-assembly-votes-75-to-2-to-extend-hemp-beverage-sales-deadline-sending-bill-to-governor/',
      },
      {
        label: 'NJ Legislature bill history for S 4635',
        url: 'https://www.njleg.state.nj.us/bill-search/2026/S4635',
      },
      {
        label: 'Governor Sherrill’s November 12 bill signings, including S 4635',
        url: 'https://www.nj.gov/governor/news/2026/approved/20261112a.shtml',
      },
      {
        label: 'Marijuana Herald on the signing',
        url: 'https://themarijuanaherald.com/2026/11/new-jersey-governor-signs-hemp-beverages/',
      },
    ],
  },
  {
    code: 'NM',
    name: 'New Mexico',
    status: 'restricted',
    summary: 'Semi-synthetic hemp THC banned; dispensaries carry drinks.',
    details:
      'Regulators adopted emergency rules in 2025 banning semi-synthetic THC cannabinoids in hemp products, which sweeps up most hemp-derived drinks. THC beverages are available through the state’s licensed cannabis dispensaries. The emergency rule became a permanent one on January 28, 2026, and it caps hemp finished products at 2mg of total THC per serving.',
    shipping:
      'No. The semi-synthetic THC ban covers most hemp drinks however they arrive. Dispensaries carry drinks locally.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'New Mexico Environment Department hemp final rule',
        url: 'https://www.env.nm.gov/cannabis-hemp/hemp-final-rule/',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'NY',
    name: 'New York',
    status: 'restricted',
    summary: 'Technically legal, but capped at 1mg a can.',
    details:
      'New York’s hemp rules allow drinks at no more than 1mg THC per serving and 10mg per package with a required 15:1 CBD-to-THC ratio, sold under a state license. Beverages must also be packaged as a single serving, which fixes the real ceiling at 1mg a can. Mainstream 5mg seltzers miss that by five times over, so the compliant selection is thin. Licensed dispensaries sell cannabis beverages at up to 10mg per serving under the separate marijuana rules. On December 10, 2026 the Office of Cannabis Management told license holders that “New York State’s existing cannabinoid hemp regulations remain in effect” after the federal change, and that following state rules doesn’t protect a business under federal law.',
    shipping:
      'Officially no for anything mainstream. Drinks above 1mg per container cannot legally be sold to New Yorkers, online or off, and the state said on December 10, 2026 that bringing in hemp products that violate federal law isn’t permitted. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'NY Office of Cannabis Management bulletin, December 10, 2026',
        url: 'https://content.govdelivery.com/accounts/NYOCM/bulletins/43370e0',
      },
      {
        label: 'NY OCM Part 114 regulations',
        url: 'https://regulations.justia.com/states/new-york/title-9/subtitle-b/chapter-ii/part-114/section-114-8',
      },
    ],
  },
  {
    code: 'NC',
    name: 'North Carolina',
    status: 'legal',
    summary: 'Legal at retail with minimal state rules.',
    details:
      'North Carolina follows the federal 0.3% delta-9 standard with little extra regulation, and hemp drinks are widely available. Lawmakers keep debating tighter rules, so this could change. The federal cap that took effect December 11, 2026 didn’t change state law. In a message to police chiefs reported on December 10, the director of Alcohol Law Enforcement said North Carolina hasn’t adopted the new federal standards, and that a product that stops being hemp under federal law doesn’t automatically become marijuana under North Carolina law. House Bill 328, which would write the 0.4mg per container limit into state law, has been sitting in the House Rules Committee since July 30, 2026.',
    shipping:
      'Mostly not anymore. North Carolina was an easy ship-to state for national brands until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-29',
    sources: [
      {
        label: 'WCCB Charlotte on the Alcohol Law Enforcement message, December 10, 2026',
        url: 'https://www.wccbcharlotte.com/2026/12/10/federal-thc-ban-starts-but-state-law-remains-unchanged/',
      },
      {
        label: 'Carolina Journal on the federal cap and House Bill 328',
        url: 'https://www.carolinajournal.com/federal-hemp-ban-set-to-limit-legal-products-in-nc/',
      },
    ],
  },
  {
    code: 'ND',
    name: 'North Dakota',
    status: 'banned',
    summary: 'Banned.',
    details:
      'North Dakota adopted a strict total-THC hemp definition in 2023 and treats converted cannabinoids like delta-8 as controlled substances. State rules allowed hemp products with up to 5mg of total THC per serving, and that opening has closed. On November 24, 2026 the Department of Agriculture said North Dakota can’t be less restrictive than federal law, so since December 11, 2026 every hemp product sold here has to come in under 0.4mg of THC per container. Retailers were told to pull anything over that line before then. There is no retail path for THC drinks now.',
    shipping: 'No. Banned at retail and by mail alike.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'North Dakota Department of Agriculture notice, November 24, 2026',
        url: 'https://www.ndda.nd.gov/news/federal-hemp-changes-affect-north-dakota-retailers',
      },
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
    ],
  },
  {
    code: 'OH',
    name: 'Ohio',
    status: 'unclear',
    summary:
      'Gray area. Banned on paper since March 20, 2026. A federal injunction let named brands, Crescent Canna included, sell here until the courts cut it back in October.',
    details:
      'Senate Bill 56 reclassified anything over 0.4mg total THC per container as marijuana, and the governor vetoed a carve-out that would have spared drinks. Since March 20, 2026, THC beverages can only be sold through licensed dispensaries. A repeal effort failed to make the ballot. The courts have been punching holes in it since. On July 13, 2026 a federal judge issued a preliminary injunction barring the state from enforcing the ban against ten hemp beverage companies, ruling that it likely discriminates against out-of-state businesses. On August 7 the same judge granted a second temporary restraining order covering fourteen more, including Ohio breweries like Rhinegeist, Fifty West, Seventh Son, and Great Lakes Brewing, and their drinks started turning up on shelves again around August 10. On September 4 Judge Jeffrey Helmick replaced that restraining order with a preliminary injunction in Delta Beverages v. Canepa. It bars the state from enforcing SB 56’s hemp definition against the named plaintiffs, a list that includes Delta Beverages, Crescent Canna, Cheech & Chong’s, Torch, Hometown Hero, Uncle Arnie’s, and those four breweries, and it also covers anyone possessing, selling, distributing, or consuming their products, as long as the product is legal hemp under federal law. Read the fine print, though. The injunction protects the brands named in the case, not every can on every shelf, and the appeals court has started trimming. On September 26, 2026 the Sixth Circuit partially stayed the July order in Titan Logistics v. Tischler, so those ten companies now need approval from Ohio’s marijuana regulators to sell here, though the state still cannot turn them down for being out of state. The Delta Beverages order has now been cut back the same way. Ohio appealed it on October 5, 2026, and on October 7 Judge Helmick stayed his own September 4 injunction except for the part that blocks Ohio’s in-state sourcing rule, saying he saw no reason to think the Sixth Circuit would treat this case differently. He turned down the plaintiffs’ request to reconsider on October 14, while noting he still thinks the narrower remedy is too thin because Ohio is unlikely to write rules letting out-of-state companies in before the federal date. So as of October 7, Crescent Canna and the other brands named in that case need approval from Ohio’s marijuana regulators to sell here, just like the Titan Logistics plaintiffs, and the state can’t turn them down for being out of state. The Sixth Circuit heard Ohio’s full appeal of the July order on October 22, 2026, and on December 10 it threw that injunction out. The panel said the ten companies hadn’t shown they had standing to sue, didn’t decide whether the law discriminates against out-of-state businesses, and sent the case back to the district court. The federal cap took effect the next day, December 11, 2026. Ohio breweries named in the case, Great Lakes and Fifty West among them, pulled their THC drinks for December 11.',
    shipping:
      'Officially no, since October 7, 2026. The stay means even the brands named in the federal case, Crescent Canna included, need approval from Ohio’s marijuana regulators before they can legally sell or ship here, and none has been reported. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'News 5 Cleveland on breweries pulling THC drinks',
        url: 'https://www.news5cleveland.com/news/local-news/new-federal-hemp-restrictions-force-great-lakes-brewing-other-breweries-to-pull-thc-infused-drinks',
      },
      {
        label: 'Sixth Circuit opinion in Titan Logistics v. Tischler, December 10, 2026',
        url: 'https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0510n-06.pdf',
      },
      {
        label: 'Ohio Capital Journal on SB 56',
        url: 'https://ohiocapitaljournal.com/2026/03/20/new-ohio-law-banning-intoxicating-hemp-products-thc-and-cbd-beverages-takes-effect/',
      },
      {
        label: 'Cannabis Business Times on the federal injunction',
        url: 'https://www.cannabisbusinesstimes.com/us-states/ohio/news/15827739/federal-judge-grants-10-hemp-companies-tro-in-ohio',
      },
      {
        label: 'Local 12 on the August 7 order covering Cincinnati breweries',
        url: 'https://local12.com/news/local/cincinnati-breweries-fifty-west-rhinegeist-thc-beverage-sales-ohio-ban-intoxicating-hemp',
      },
      {
        label: 'NBC4 on Seventh Son and the second restraining order',
        url: 'https://www.nbc4i.com/news/politics/seventh-son-temporarily-allowed-to-sell-thc-drinks-in-ohio/',
      },
      {
        label: 'Marijuana Herald on the September 4 preliminary injunction',
        url: 'https://themarijuanaherald.com/2026/09/federal-judge-blocks-ohio-from-enforcing-new-hemp-restrictions-against-companies-challenging-law/',
      },
      {
        label: 'Marijuana Herald on the Sixth Circuit’s September 26 partial stay',
        url: 'https://themarijuanaherald.com/2026/09/ohio-can-enforce-hemp-licensing-requirements-under-new-federal-appeals-court-ruling/',
      },
      {
        label: 'Law360 on the October 22 Sixth Circuit argument',
        url: 'https://www.law360.com/retail/articles/2539764',
      },
      {
        label: 'Judge Helmick’s October 7 order staying the Delta Beverages injunction',
        url: 'https://www.govinfo.gov/content/pkg/USCOURTS-ohnd-3_26-cv-01793/pdf/USCOURTS-ohnd-3_26-cv-01793-3.pdf',
      },
      {
        label: 'Judge Helmick’s October 14 order denying reconsideration',
        url: 'https://www.govinfo.gov/content/pkg/USCOURTS-ohnd-3_26-cv-01793/pdf/USCOURTS-ohnd-3_26-cv-01793-4.pdf',
      },
    ],
  },
  {
    code: 'OK',
    name: 'Oklahoma',
    status: 'unclear',
    summary: 'Gray area. Liquor stores pulled drinks on December 11, 2026 and the state hasn’t given any guidance.',
    details:
      'Oklahoma applies a total-THC reading of the hemp limit, and January 2026 agency guidance points toward the federal 0.4mg per container standard. The legislature has now gone further. SB 1257, signed May 20, 2026 and in force since November 1, 2026, puts tetrahydrocannabinols on the state’s Schedule I and defines them to include anything chemically synthesized to mimic THC, specifically including THC derived from industrial hemp. It also writes the combined delta-9 and THCA test into the hemp definition. The attorney general pitched it as a trafficking bill that doesn’t touch licensed medical marijuana businesses or patients, and the law doesn’t say how it applies to drinks made with delta-9 that was extracted from hemp rather than converted from CBD. Delta-8 and other converted cannabinoids are the clearest targets. Liquor stores pulled their THC drinks at midnight on December 11, 2026, and the head of the retail liquor association told News 9 that nobody in state government had given them any guidance.',
    shipping:
      'Gray and tightening. Some brands shipped to Oklahoma, but converted hemp THC has been on Schedule I since November 1, 2026 and agency guidance points at a 0.4mg cap. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'News 9 on Oklahoma retailers after the federal change, December 2026',
        url: 'https://www.news9.com/oklahoma-city-news/oklahoma-retailers-losses-federal-hemp-restrictions',
      },
      {
        label: 'Oklahoma Legislature bill history for SB 1257 (2026)',
        url: 'http://www.oklegislature.gov/BillInfo.aspx?Bill=SB1257&Session=2600',
      },
      {
        label: 'Enrolled text of SB 1257',
        url: 'https://www.oklegislature.gov/cf_pdf/2025-26%20ENR/SB/SB1257%20ENR.PDF',
      },
      {
        label: 'Oklahoma attorney general on SB 1257',
        url: 'https://oklahoma.gov/oag/news/newsroom/2026/february/drummond-applauds-senate-passage-of-bill-closing-drug-trafficking-loophole.html',
      },
    ],
  },
  {
    code: 'OR',
    name: 'Oregon',
    status: 'restricted',
    summary: 'Dispensary only for anything over 2mg per serving.',
    details:
      'Oregon keeps full-strength THC drinks inside its regulated cannabis market. Outside dispensaries, licensed stores can sell hemp drinks with up to 2mg of THC per serving, so a 5mg or 10mg drink is easy to find, but only in a dispensary. On December 7, 2026 the agriculture department and the Liquor and Cannabis Commission said Oregon’s hemp definition “is not changing at this time” and that “Neither ODA nor OLCC enforces federal law regarding hemp.” They also warned that a state registration doesn’t make a product legal under federal law.',
    shipping:
      'Officially no. Anything over 2mg per serving is dispensary-only, and dispensaries cannot mail THC. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Oregon Department of Agriculture and OLCC notice, December 7, 2026',
        url: 'https://content.govdelivery.com/accounts/ORODA/bulletins/435793e',
      },
      {
        label: 'OLCC hemp-derived beverage guidance',
        url: 'https://www.oregon.gov/olcc/marijuana/Pages/Hemp-Beverage-Guidance.aspx',
      },
    ],
  },
  {
    code: 'PA',
    name: 'Pennsylvania',
    status: 'unclear',
    summary: 'Gray area. No hemp drink law, and the state says food and drinks can’t contain any THC.',
    details:
      'Pennsylvania has no state law written for hemp-derived THC drinks, and they were sold through ordinary retail under the federal definition. A Shapiro administration spokesperson told Spotlight PA in July 2026 that current law prevents the sale of food and beverages containing “any level” of THC, and the federal cap that took effect December 11, 2026 removed the federal footing those sales leaned on. State Police told WENY on December 14 that their “existing enforcement authority is unchanged,” and at least one county district attorney has said these products have to come off shelves. Charging decisions sit with each county’s district attorney, so what happens to a store depends on where it is.',
    shipping:
      'Not anymore, in practice. Pennsylvania was a standard ship-to state for national brands until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'WENY on Pennsylvania hemp businesses and the State Police, December 14, 2026',
        url: 'https://www.weny.com/news/harrisburg/hemp-businesses-shutter-from-new-laws/article_d681df2c-91b7-50c2-ba1d-a9571b8e4f5b.html',
      },
      {
        label: 'Spotlight PA on the Shapiro administration and hemp, July 8, 2026',
        url: 'https://www.spotlightpa.org/news/2026/07/josh-shapiro-stacy-garrity-legal-medical-marijuana-hemp-elections/',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
  {
    code: 'RI',
    name: 'Rhode Island',
    status: 'restricted',
    summary:
      'Since December 11, 2026 nothing over 0.4mg per container can be sold here. The state cap was already 1mg per serving.',
    details:
      'Rhode Island has let licensed retailers, including bars, restaurants, and liquor stores, sell hemp THC drinks since August 2024, which sounds friendlier than it is. State rules cap hemp consumables at 1mg of total THC per serving and 5mg per package, so the standard 5mg and 10mg cans do not qualify and what is on the shelf here is light by design. The Cannabis Control Commission recommended in March 2026 that the General Assembly also bar THC drinks at businesses licensed to serve alcohol on site. S 3215, which would have created an infused-beverage endorsement for liquor and cannabis retailers, was held for further study on June 2, 2026 and went nowhere. The commission has signaled its own rule rewrite could slip into 2027 while it waits to see what the federal government does. It isn’t waiting on the federal cap, though. On September 11, 2026 the commission told licensed hemp businesses to pull every product over 0.4mg of total THC per container from their shelves and websites before December 11, 2026, and it won’t let that stock be moved into cannabis stores instead. Even a 1mg can is over that line, so since December 11 there isn’t much left to call a THC drink here. The commission has since softened that order. An amended bulletin dated October 8, 2026, emailed to all 201 hemp licensees on October 9, lets businesses quarantine stock over 0.4mg instead of clearing it out, as long as none of it reaches a customer. Licensees had to file an inventory report with the commission by December 4, and since December 11 nothing can be added to or taken out of the quarantined stock, though a business can ask to destroy it under state supervision at any time. A spokesperson said the point was to avoid forcing destruction while Congress could still change the federal rule. The December 11 line didn’t move, and over-limit products can’t be offered for sale now, online included. Drinks are most of what’s at stake: THC seltzers and drinks were about 83 percent of the state’s $2.85 million in licensed hemp sales in 2025. Stores stopped selling on the morning of December 11 and are holding the stock they pulled.',
    shipping:
      'Officially no for anything mainstream. The 1mg per serving cap applies to any sale into Rhode Island, so ordinary-strength drinks cannot legally be shipped here; the low-dose products that clear the cap are sold through the state’s licensed retailers. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Since December 11, 2026 anything over 0.4mg per container is noncompliant in Rhode Island, online sales included.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'WJAR on Rhode Island stores pulling THC drinks, December 2026',
        url: 'https://turnto10.com/news/local/story/rhode-island-stores-to-pull-thc-drinks-as-federal-rules-take-effect-hemp-industry-loophole-beverages-regulation-stock-december-8-2026',
      },
      {
        label: 'Rhode Island Current on the CCC draft beverage rules',
        url: 'https://rhodeislandcurrent.com/2026/02/02/cannabis-regulators-review-draft-restrictions-on-hemp-derived-thc-drinks/',
      },
      {
        label: 'Rhode Island Current on the on-premise sales recommendation',
        url: 'https://rhodeislandcurrent.com/2026/03/17/cannabis-regulators-back-ban-on-thc-drinks-in-ri-bars-and-restaurants/',
      },
      {
        label: 'LegiScan bill history for RI S 3215 (2026)',
        url: 'https://legiscan.com/RI/bill/S3215/2026',
      },
      {
        label: 'Marijuana Herald on CCC Cannabis Office Bulletin 2026-7',
        url: 'https://themarijuanaherald.com/2026/09/rhode-island-orders-hemp-products-above-0-4-mg-thc-removed-from-licensed-facilities-before-december-11/',
      },
      {
        label: 'Marijuana Moment on the CCC’s planned revision of the bulletin',
        url: 'https://www.marijuanamoment.net/rhode-island-grapples-with-hemp-policy-as-federal-ban-on-thc-products-looms/',
      },
      {
        label: 'Rhode Island Current on the October 8 quarantine guidance',
        url: 'https://rhodeislandcurrent.com/2026/10/21/hemp-businesses-dont-have-to-destroy-their-stock-after-federal-ban-starts-they-just-cant-sell-it/',
      },
    ],
  },
  {
    code: 'SC',
    name: 'South Carolina',
    status: 'unclear',
    summary:
      'State law hasn’t changed, but some stores have pulled drinks and the state police chief says he won’t ignore the federal law.',
    details:
      'Hemp drinks are sold here with almost no state regulation. H.3924 would have imposed the 0.4mg total THC cap, but the House rejected the conference report on June 25, 2026 and the bill died with the session. South Carolina stays one of the least regulated markets in the country, which cuts both ways. The federal cap that took effect December 11, 2026 didn’t change state law, and local police told the Post and Courier there’s no state rule that matches it. But nobody at the state level has told stores they’re fine. The State Law Enforcement Division’s only answer was that it “will continue to enforce the laws of this state,” the attorney general’s office pointed to its letter backing the federal ban, and some stores sold off their stock before the deadline or stopped carrying the drinks. Three lawmakers wrote to SLED’s chief on December 11 asking him to stick to state law. Chief Mark Keel answered on December 15 that SLED’s partnerships with federal agencies “will continue” and that he won’t “selectively enforce this or any other law.” We haven’t seen a report of any action against a store since.',
    shipping:
      'Not anymore, in practice. Brands shipped to South Carolina freely until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-26',
    sources: [
      {
        label: 'ABC News 4 on the SLED chief’s reply to lawmakers, December 16, 2026',
        url: 'https://abcnews4.com/news/state/sled-chief-defends-federal-thc-enforcement-as-south-carolina-lawmakers-push-back',
      },
      {
        label: 'Post and Courier on South Carolina police and the federal change, December 12, 2026',
        url: 'https://www.postandcourier.com/news/hemp-thc-legal-law-police-south-carolina/article_1c1a0360-ad1f-4504-84b3-0b60d7a992bb.html',
      },
      {
        label: 'SC Legislature bill history for H.3924',
        url: 'https://www.scstatehouse.gov/sess126_2025-2026/bills/3924.htm',
      },
      {
        label: 'Copper Dome Chronicle session wrap (August 2026)',
        url: 'https://www.advocatususa.com/blog/copper-dome-chronicle-2026-session-overtime-week-13',
      },
    ],
  },
  {
    code: 'SD',
    name: 'South Dakota',
    status: 'restricted',
    summary: 'Medical card only. Hemp THC drinks are banned.',
    details:
      'South Dakota banned chemically converted cannabinoids from hemp in 2024 and tightened its hemp definitions again in 2026. Delta-9 drinks were still sold in some bars, liquor stores and grocery stores until December 11, 2026, when businesses pulled them. Attorney General Marty Jackley told KELO he’ll “work with federal authorities and law enforcement to provide the resources needed to uphold the new regulations.” The legal route is the medical cannabis program: its rules allow cannabis beverages, and licensed dispensaries sell THC drink mixes to cardholders. Patients with a card from another state can register with the Department of Health to buy at up to two dispensaries. Without a card, there’s no retail path for THC drinks now.',
    shipping: 'No. Banned at retail and by mail alike.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'South Dakota medical cannabis rules (ARSD 44:90)',
        url: 'https://sdlegislature.gov/api/Rules/Rule/44:90.html?all=true',
      },
      {
        label: 'South Dakota Codified Law 34-20G-1, nonresident cardholders',
        url: 'https://sdlegislature.gov/api/Statutes/34-20G-1.html',
      },
      {
        label: 'KELO on South Dakota businesses pulling THC drinks, December 11, 2026',
        url: 'https://www.yahoo.com/news/politics/articles/thc-ban-forces-businesses-pull-222355511.html',
      },
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
    ],
  },
  {
    code: 'TN',
    name: 'Tennessee',
    status: 'legal',
    summary: 'Legal at retail with the most generous caps around.',
    details:
      'The Alcoholic Beverage Commission regulates hemp drinks, and since July 1, 2026 a store needs a TABC license to sell them: 21+, up to 15mg per serving and two servings per container, with full-panel testing and QR-coded labels. Yes, that cap is higher than Minnesota’s. The federal cap that took effect December 11, 2026 didn’t change Tennessee law. The TABC has said it intends “to continue enforcing Tennessee law as it currently exists” and that it’s waiting to hear from the DEA. Stores are selling what they have and restocking from Tennessee makers, and some liquor stores have pulled drinks on their own.',
    shipping:
      'Officially no. Tennessee banned online sales and direct-to-consumer delivery of hemp products effective January 1, 2026, so the legal route is in person at licensed retailers. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Nashville Scene on the TABC statement',
        url: 'https://www.nashvillescene.com/news/citylimits/tennessee-federal-hemp-ban/article_bd0a44fa-4e2d-408c-8fd1-02674825fef3.html',
      },
      {
        label: 'NewsChannel 5 on Tennessee stores after the federal change',
        url: 'https://www.newschannel5.com/news/federal-thc-drink-restrictions-leave-tennessee-customers-businesses-in-limbo',
      },
      {
        label: 'Hemp Law Group TABC switchover FAQ',
        url: 'https://www.hemplawgroup.com/tennessee-hemp-tabc-faq',
      },
    ],
  },
  {
    code: 'TX',
    name: 'Texas',
    status: 'legal',
    summary: 'Legal at retail, and the fight is not over.',
    details:
      'Delta-9 drinks remain legal under the state’s hemp program, which the health department runs, with TABC overseeing the stores it licenses. The July 31, 2026 crackdown put delta-8 and the other THCs that aren’t delta-9 on the state Schedule 1 list, but it left compliant delta-9 beverages alone. News reports name delta-10 and THCP too, and the Texas Tribune quoted cannabis experts saying possession could be charged as a felony. This round came from a May 2026 Texas Supreme Court ruling rather than new legislation, and two hemp retailers and a distributor sued in federal court on July 31 to block it. On August 9 a federal judge turned down their emergency request to pause the ban, ruling they had not shown irreparable harm, so the ban stands while the case goes on. We haven’t seen a ruling on the broader request for a preliminary injunction, and four more hemp retailers filed a separate federal suit on August 19 arguing the health department overstepped its authority, so the delta-8 and THCA side of this could move again. A third case is running in state court, where hemp distributors sued the health department in Travis County over the enforcement standard it has applied since July. In early September 2026 Judge Maria Cantu Hexsel denied their request for a temporary restraining order and set a hearing on a temporary injunction for October 30, which was then pushed to November 2. We haven’t found a report of a ruling as of December 16. A fourth fight is over the health department’s rule that counts THCA toward the THC limit in finished hemp products, which is how THCA flower is restricted. A Travis County judge blocked that rule in May, the Fifteenth Court of Appeals put the block on hold in June, and the oral arguments it had set for December 8 were cancelled in early November, days after voters replaced all three of the court’s justices. The court says it’ll reset the case, with no new date yet, so the rule stayed in force through the federal deadline. Delta-9 drinks were never part of the ban and are not part of any of these fights. On December 10, 2026 the health department and TABC told licensees in a joint letter that existing Texas hemp laws remain in effect and that both agencies will focus on enforcing Texas law as it currently exists, unless the legislature or a court directs otherwise. The federal cap took effect the next day, and the letter says enforcing it isn’t the state’s call.',
    shipping:
      'Mostly not anymore. Texas was a major direct-to-consumer market until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-29',
    sources: [
      {
        label: 'Texas DSHS and TABC joint letter to licensees, December 10, 2026',
        url: 'https://www.dshs.texas.gov/sites/default/files/CP-Hemp/docs/pdf/dshs-tabc-hemp-notice.pdf',
      },
      {
        label: 'Insurance Journal on the cancelled December 8 arguments',
        url: 'https://www.insurancejournal.com/news/southcentral/2026/11/09/892163.htm',
      },
      {
        label: 'Cannabis Business Times on the hearing moving to November 2',
        url: 'https://www.cannabisbusinesstimes.com/us-states/texas/news/16125212/court-hearing-set-for-nov-2-on-texas-hemp-businesses-lawsuit-against-department-of-state-health-services',
      },
      {
        label: 'Marijuana Herald on the December 8 appeals court hearing',
        url: 'https://themarijuanaherald.com/2026/10/texas-hemp-lawsuit-heads-to-december-8-appeals-court-hearing-as-new-legal-brief-challenges-states-thc-rules/',
      },
      {
        label: 'Marijuana Herald on the denied restraining order and the October 30 hearing',
        url: 'https://themarijuanaherald.com/2026/09/texas-judge-denies-temporary-restraining-order-in-hemp-industry-lawsuit-injunction-hearing-set-for-october-30/',
      },
      {
        label: 'Insurance Journal on the August 21 retailer suit',
        url: 'https://www.insurancejournal.com/news/southcentral/2026/08/21/882478.htm',
      },
      {
        label: 'Texas Tribune on the 2026 rules',
        url: 'https://www.texastribune.org/2026/07/30/texas-thc-cannabis-ban-delta-9-8-marijuana/',
      },
      {
        label: 'Texas Tribune on the denied emergency motion',
        url: 'https://www.texastribune.org/2026/08/10/texas-hemp-thc-ban-federal-court-emergency/',
      },
      {
        label: 'Houston Public Media on the industry lawsuit',
        url: 'https://www.houstonpublicmedia.org/articles/news/business/2026/08/04/558590/texas-hemp-thc-lawsuit-ban-felony/',
      },
      {
        label: 'WFAA explainer on the July 31 changes',
        url: 'https://www.wfaa.com/article/money/business/texas-thc-ban-2026/287-0f2ac920-0541-4bf3-9455-030be36c927b',
      },
    ],
  },
  {
    code: 'UT',
    name: 'Utah',
    status: 'banned',
    summary: 'Banned. Hemp cannabinoids can’t be sold in food or drinks.',
    details:
      'Utah lets registered hemp products carry up to 5mg of THC per serving, but state law makes it illegal to sell a cannabinoid product that’s added to a conventional food or beverage. That rules out THC seltzers and drink mixes. HB 389, in effect since May 6, 2026, kept that ban. Medical cannabis pharmacies don’t sell drinks either, so there is no retail path for THC drinks.',
    shipping: 'No. Banned at retail and by mail alike.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Utah Code 4-41-102, hemp and cannabinoid definitions',
        url: 'https://le.utah.gov/xcode/Title4/Chapter41/C4-41-S102_2026050620260701.html',
      },
      {
        label: 'Utah HB 389 (2026), enrolled text',
        url: 'https://le.utah.gov/Session/2026/bills/enrolled/HB0389.pdf',
      },
    ],
  },
  {
    code: 'VT',
    name: 'Vermont',
    status: 'restricted',
    summary: 'Dispensary only. Licensed cannabis stores sell their own THC drinks, and hemp THC drinks are banned.',
    details:
      'Vermont’s Cannabis Control Board bans hemp-derived intoxicating products outside its regulated cannabis system. A hemp product is presumed prohibited over 1.5mg of THC per serving or 10mg per package, and delta-8 and similar converted cannabinoids are banned. THC drinks made by licensed Vermont producers are sold in licensed adult-use cannabis stores to anyone 21 and over. A June 2026 law moved hemp under the Cannabis Control Board, which says it’s still building its hemp licensing system now that the federal cap is in effect.',
    shipping: 'No. Hemp THC drinks are banned outside the licensed cannabis market, shipping included.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Vermont Cannabis Control Board Rule 2.17',
        url: 'https://www.law.cornell.edu/regulations/vermont/25-002-Code-Vt-R-25-000-002-X',
      },
      {
        label: 'Vermont statute on hemp product registration (7 V.S.A. 854)',
        url: 'https://legislature.vermont.gov/statutes/section/07/031/00854',
      },
      {
        label: 'WCAX on the federal hemp restrictions in Vermont, December 10, 2026',
        url: 'https://www.wcax.com/2026/12/10/how-new-federal-hemp-restrictions-affect-vermont-cbd-makers/',
      },
      {
        label: 'Valley News on the federal hemp restrictions, December 21, 2026',
        url: 'https://vnews.com/2026/12/21/federal-hemp-restrictions-impact-vermont/',
      },
    ],
  },
  {
    code: 'VA',
    name: 'Virginia',
    status: 'restricted',
    summary: 'A 2mg package cap keeps real drinks out, and it just got stricter.',
    details:
      'Virginia caps hemp products at 2mg total THC per package, one of the strictest limits in the South. The 25:1 CBD-to-THC ratio exception that let some products clear that cap went away at midnight on August 15, 2026, and hemp enforcement moves from the agriculture department to the Cannabis Control Authority the same month. Seven hemp businesses sued to stop it and a federal judge denied them on August 14, finding they had shown neither a likely win on the merits nor irreparable harm, so the cap took effect on schedule. The businesses dropped that suit on October 2, 2026, without prejudice, and their lawyer said they plan to refile a revised case. Mainstream THC drinks did not qualify before and they do not now. The state cap didn’t change on December 11, 2026, but even a 1mg or 2mg drink is over the federal 0.4mg limit now, and the Cannabis Control Authority told WWBT that Virginians “may notice changes in the hemp products available at retailers.”',
    shipping:
      'Officially no. The 2mg package cap makes mainstream drinks illegal to sell into Virginia by any channel, and the August 15 change closed the ratio workaround that a few products leaned on. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'WWBT on Virginia retailers and the federal change, December 10, 2026',
        url: 'https://www.12onyourside.com/2026/12/10/federal-hemp-restrictions-could-impact-local-retailers/',
      },
      {
        label: 'Cardinal News on the businesses dropping their suit',
        url: 'https://cardinalnews.org/2026/10/02/virginia-hemp-businesses-ask-to-dismiss-lawsuit-over-thc-restrictions/',
      },
      {
        label: 'Virginia Cannabis Control Authority on the new laws',
        url: 'https://cca.virginia.gov/news/virginias-new-marijuana-and-hemp-laws-what-you-need-to-know',
      },
      {
        label: 'Vicente LLP on the August 15 cap',
        url: 'https://vicentellp.com/insights/virginias-2-mg-thc-cap-hits-august-15-what-hemp-operators-need-to-do-now/',
      },
      {
        label: 'WDBJ7 on the judge refusing to delay the law',
        url: 'https://www.wdbj7.com/2026/08/14/virginia-implement-new-law-banning-hemp-sales-over-two-milligrams/',
      },
    ],
  },
  {
    code: 'WA',
    name: 'Washington',
    status: 'restricted',
    summary: 'Dispensary only since 2023.',
    details:
      'Washington banned products with any detectable THC outside the regulated cannabis market in 2023 (SB 5367). THC drinks are sold only in licensed cannabis stores, and those stores can only carry products made inside Washington’s licensed system, so national hemp brands aren’t on their shelves. The Liquor and Cannabis Board says it still seizes hemp THC products it finds in other stores.',
    shipping:
      'Officially no. Dispensary-only since 2023, so the legal route is a licensed cannabis store. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'Washington Liquor and Cannabis Board guide to products containing THC',
        url: 'https://lcb.wa.gov/sites/default/files/2025-05/CIB-87-Products-Containing-THC-Guide_5625.pdf',
      },
      {
        label: 'KOMO News on the federal hemp rules in Washington, December 11, 2026',
        url: 'https://komonews.com/news/consumer/hemp-cbd-drinks-face-a-federal-thc-limit-what-washington-state-consumers-should-know-jake-sitler',
      },
    ],
  },
  {
    code: 'WV',
    name: 'West Virginia',
    status: 'unclear',
    summary:
      'The state is still issuing hemp permits, and the attorney general says it can. A permit is no protection under federal law.',
    details:
      'West Virginia regulates hemp drinks with product registration, testing, labeling, and an 11% excise tax, with enforcement help from the alcohol authority. Compliant drinks were sold openly through December 10, 2026. The federal cap took effect December 11, 2026, and state law didn’t change with it. In an opinion dated December 21, Attorney General JB McCuskey told the agriculture commissioner that the department can keep issuing permits for hemp products that are now illegal under federal law, and that it can’t turn down a permit for that reason alone. The opinion also says “a state permit offers no protection under federal law,” and that only the legislature can bring state law in line with the federal one. Agriculture Commissioner Kent Leonhardt is still issuing permits, and said the opinion “doesn’t remove, unfortunately, the fear of what the federal government may do.” He told WCHS on December 14 that most products “are probably going to go away under federal law.” At least one shop has closed.',
    shipping:
      'Not anymore, in practice. Registered, compliant products shipped to West Virginia until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-26',
    sources: [
      {
        label: 'WCHS on the attorney general’s opinion, December 24, 2026',
        url: 'https://wchstv.com/news/local/west-virginia-attorney-general-issues-opinion-after-federal-hemp-restrictions-take-effect',
      },
      {
        label: 'Attorney general’s opinion letter on hemp permits, December 21, 2026',
        url: 'https://wchstv.com/resources/pdf/73ff5431-dfc1-4fc8-ab87-2783281f7abb-2026.12.21HempOpinionLetter.pdf',
      },
      {
        label: 'WCHS interview with the agriculture commissioner, December 14, 2026',
        url: 'https://wchstv.com/news/local/new-hemp-regulations-create-confusion-in-the-industry',
      },
      {
        label: 'WDTV on a Buckhannon shop closing, December 11, 2026',
        url: 'https://www.wdtv.com/2026/12/11/local-business-shuttered-following-federal-hemp-ban/',
      },
    ],
  },
  {
    code: 'WI',
    name: 'Wisconsin',
    status: 'legal',
    summary: 'Legal under state law and essentially unregulated, but stores are split on whether to keep selling.',
    details:
      'Wisconsin has no specific law restricting hemp-derived THC products, so farm bill compliant drinks were sold freely before the federal cap took effect on December 11, 2026. Bills to change that have been introduced but not passed. The legislature’s own lawyers say Wisconsin’s hemp definition doesn’t change automatically with the federal one, but no state agency has said anything since the federal cap took effect. Some chains and bars pulled their drinks, and many hemp shops are still selling. The incoming Senate majority leader has said a bill is coming this session.',
    shipping:
      'Not anymore, in practice. Wisconsin was a standard ship-to state for national brands until December 11, 2026, when federal protection for shipping hemp drinks across state lines ended. Most brands have stopped taking online orders.',
    lastReviewed: '2026-12-15',
    sources: [
      {
        label: 'Wisconsin Legislative Council brief on the federal hemp change, May 2026',
        url: 'https://docs.legis.wisconsin.gov/misc/lc/issue_briefs/2026/alcohol_beverages_and_cannabis/ib_federal_hemp_legislation_ao_2026_05_19',
      },
      {
        label: 'WPR on Wisconsin businesses after the federal change',
        url: 'https://www.wpr.org/news/wisconsin-business-federal-change-hemp-thc-ban',
      },
      {
        label: 'CSG Midwest hemp products overview',
        url: 'https://csgmidwest.org/2026/06/04/farm-bill-loophole-has-led-to-a-booming-industry-for-hemp-derived-products-and-a-mix-of-state-laws-a-new-federal-framework-is-coming-soon/',
      },
    ],
  },
  {
    code: 'WY',
    name: 'Wyoming',
    status: 'unclear',
    summary: 'Stores sold hemp THC drinks until the federal cap took effect. The state hasn’t said what happens now.',
    details:
      'Wyoming allows hemp under 0.3% THC and treats converted THC like delta-8 as a controlled substance, under a 2024 law a federal appeals court upheld in 2025. Some shops still sold drinks with 10mg or more of hemp delta-9 THC until December 11, 2026. WyoFile reported that the federal 0.4mg cap pushed those products off shelves, and no Wyoming official has said how the state will handle it. This is not a state to assume anything in.',
    shipping:
      'Gray. Some brands shipped here, but Wyoming’s treatment of converted THC put most hemp drink formulations on the wrong side of the line. Most national brands stopped taking online orders around December 11, 2026, when federal protection for shipping hemp drinks across state lines ended.',
    lastReviewed: '2026-12-30',
    sources: [
      {
        label: 'WyoFile on the federal ban and Wyoming shops, December 17, 2026',
        url: 'https://wyofile.com/federal-ban-on-hemp-derived-thc-hits-wyoming-businesses-already-beleaguered-by-restrictions/',
      },
      {
        label: 'WyoFile on the delta-8 court ruling, November 2025',
        url: 'https://wyofile.com/wyoming-hemp-vendors-reel-from-delta-8-court-loss-new-federal-ban/',
      },
      {
        label: 'Marijuana Herald 50-state status',
        url: 'https://themarijuanaherald.com/2025/11/legal-status-of-hemp-derived-thc-products-in-all-50-states-november-2025/',
      },
    ],
  },
];

export const STATUS_LABELS = {
  legal: 'Legal at retail',
  restricted: 'Restricted',
  banned: 'Banned',
  unclear: 'Gray area',
};

export default THC_STATE_LEGALITY;
