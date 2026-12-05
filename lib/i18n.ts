// Two-language UI layer: English is the source language, and Kiswahili is a
// lookup keyed by the English text itself. Missing entries fall back to English,
// so an untranslated string is readable rather than a broken key on screen.
//
// The farmer's choice is stored on `farmers.language` and mirrored into a cookie
// so guests and the auth pages can render in the same language.

export const LOCALES = ['en', 'sw'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

// Language names are deliberately written in their own language.
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  sw: 'Kiswahili',
};

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'sw';
}

/** BCP 47 tag for Intl formatting (dates and numbers). */
export function localeTag(locale: Locale): string {
  return locale === 'sw' ? 'sw-KE' : 'en-KE';
}

const SWAHILI: Record<string, string> = {
  // Shell
  'Prices, trucks and weighbridge payouts': 'Bei, malori na malipo ya mizani',
  'Log out': 'Toka',
  'Clerk / Admin': 'Karani / Msimamizi',
  'Bridging farmers to sugarcane factories': 'Kuunganisha wakulima na viwanda vya sukari',
  '← Prices': '← Bei',

  // Navigation
  'My account': 'Akaunti yangu',
  'Factory prices': 'Bei za viwanda',
  'My bookings': 'Booking zangu',
  'Deductions': 'Makato',
  'My details': 'Taarifa zangu',
  'Bank account': 'Akaunti ya benki',
  'Go to': 'Nenda',
  'Prices update as factory clerks edit them.': 'Bei husasishwa makarani wa viwanda wanapozibadilisha.',
  'Your bookings and tickets stay tied to {id}.': 'Booking na tikiti zako zinafungamanishwa na {id}.',

  // Sign-in prompt
  'Log in to book a truck and see payouts': 'Ingia ili kuomba lori na kuona malipo',
  'Prices below are free to compare. Sign in with your M-Pesa number and password to request a factory lorry, follow weighbridge tickets and keep your payout account current.':
    'Bei zilizo hapa chini ni za bure kulinganisha. Ingia na namba yako ya M-Pesa pamoja na neno la siri ili kuomba lori la kiwanda, kufuatilia tikiti za mizani na kusasisha akaunti yako ya malipo.',
  'Log in or create a farmer account to request a factory truck — the booking is tied to your farmer ID.':
    'Ingia au fungua akaunti ya mkulima ili kuomba lori la kiwanda — booking inafungamanishwa na namba yako ya mkulima.',
  'Log in': 'Ingia',
  'Create farmer account': 'Fungua akaunti ya mkulima',

  // Prices
  'Distance from farm to factory': 'Umbali kutoka shamba hadi kiwanda',
  'Best net first': 'Faida kubwa kwanza',
  'Fastest payment': 'Malipo ya haraka',
  'Shortest queue': 'Foleni fupi',
  'Prices updated {date}': 'Bei imesasishwa {date}',
  '/ tonne gate': '/ tani kiwandani',
  'Queue:': 'Foleni:',
  'Transport ({band})': 'Usafirishaji ({band})',
  'Est. net before cutters': 'Makadirio ya jumla kabla ya wakataji',
  'Level with the median mill': 'Sawa na kiwanda cha kati',
  '{sign}KES {amount} vs the median mill': '{sign}KES {amount} ikilinganishwa na kiwanda cha kati',
  'Best net for this distance': 'Bei bora kwa umbali huu',
  'Request factory truck': 'Omba lori la kiwanda',
  'Fast (7 Days)': 'Haraka (siku 7)',
  'Fast (9 Days)': 'Haraka (siku 9)',
  'Fast (10 Days)': 'Haraka (siku 10)',
  'Moderate (12 Days)': 'Wastani (siku 12)',
  'Moderate (14 Days)': 'Wastani (siku 14)',
  'Moderate (16 Days)': 'Wastani (siku 16)',
  'Moderate (18 Days)': 'Wastani (siku 18)',
  'Slow (21+ Days)': 'Polepole (siku 21+)',
  'Slow (24+ Days)': 'Polepole (siku 24+)',
  'Slow (30+ Days)': 'Polepole (siku 30+)',
  Low: 'Chini',
  Medium: 'Wastani',
  High: 'Juu',

  // Booking modal
  'Book harvest — {name}': 'Booking ya mavuno — {name}',
  'Estimated tonnage (tonnes)': 'Makadirio ya tani',
  'e.g. 25': 'mf. 25',
  'Preferred harvest date': 'Tarehe unayopendelea ya mavuno',
  'Need a local cane-cutting crew arranged': 'Nahitaji kikundi cha wakataji wa miwa',
  Cancel: 'Ghairi',
  'Sending booking…': 'Inatuma booking…',
  'Confirm booking': 'Thibitisha booking',

  // Bookings tab
  'No harvest bookings yet.': 'Hakuna booking za mavuno bado.',
  'A booking holds your place in the factory queue. Pick a mill under Factory prices and request its truck — it will appear here with its status.':
    'Booking inahifadhi nafasi yako kwenye foleni ya kiwanda. Chagua kiwanda chini ya Bei za viwanda na omba lori lake — litaonekana hapa pamoja na hali yake.',
  'Compare factory prices': 'Linganisha bei za viwanda',
  '{factory} ({tonnes} tonnes)': '{factory} (tani {tonnes})',
  'Distance: {band}': 'Umbali: {band}',
  Truck: 'Lori',

  // Payouts tab
  'No weighbridge tickets yet.': 'Hakuna tikiti za mizani bado.',
  'When your cane is weighed, the clerk enters the ticket and every deduction appears here — gross value, transport, cutters, advances and cess, down to the shilling.':
    'Miwa yako inapopimwa, karani huingiza tikiti na makato yote yanaonekana hapa — thamani ghafi, usafirishaji, wakataji, mikopo na ushuru, hadi shilingi.',
  'See how a payout is built': 'Ona jinsi malipo yanavyohesabiwa',
  'Ticket #{no}': 'Tikiti #{no}',
  'Net cash payable': 'Fedha halisi zinazolipwa',
  'Payable weight': 'Uzito unaolipwa',
  '({percent}% trash deducted)': '({percent}% taka imetolewa)',
  'Gross value': 'Thamani ghafi',
  'Factory transport': 'Usafirishaji wa kiwanda',
  'Harvesting / cutters': 'Mavuno / wakataji',
  'Input advance': 'Mkopo wa pembejeo',
  'Cess / levy': 'Ushuru / kodi',

  // Details tab
  'Farm and profile details': 'Taarifa za shamba na wasifu',
  'Keep these current: factories use the plot size and ward when they plan your harvest and transport.':
    'Weka taarifa hizi sawa: viwanda hutumia ukubwa wa shamba na kata wanapopanga mavuno na usafirishaji wako.',
  'Full name': 'Jina kamili',
  'County / ward': 'Kaunti / kata',
  'Cane plot size (acres)': 'Ukubwa wa shamba la miwa (ekari)',
  'Cane contract': 'Mkataba wa miwa',
  'Private / independent cane': 'Miwa ya kibinafsi / huru',
  'Contracted outgrower': 'Mkulima wa mkataba',
  'Saving details…': 'Inahifadhi taarifa…',
  'Save my details': 'Hifadhi taarifa zangu',
  'Account record': 'Kumbukumbu ya akaunti',
  'Farmer ID': 'Namba ya mkulima',
  'M-Pesa login number': 'Namba ya kuingia ya M-Pesa',
  Registered: 'Imesajiliwa',
  Alerts: 'Arifa',
  'Price and truck alerts on': 'Arifa za bei na malori zimewashwa',
  'Not opted in': 'Hujachagua',
  'Farm location': 'Mahali pa shamba',
  'Shared from your phone at registration': 'Imetumwa kutoka simu yako wakati wa usajili',
  ' (within about {metres} m)': ' (ndani ya takriban mita {metres})',
  'Open in Maps': 'Fungua kwenye Ramani',
  'No farm location was shared during registration. Distances in the price grid still use the distance band you choose.':
    'Hakuna mahali pa shamba palipotumwa wakati wa usajili. Umbali kwenye orodha ya bei bado hutumia kipimo cha umbali unachochagua.',

  // Language section
  Language: 'Lugha',
  'Choose the language you want to read MiwaConnect in.':
    'Chagua lugha unayotaka kutumia MiwaConnect.',
  'Choose your language': 'Chagua lugha yako',
  'Which language would you like to use? You can change this later under My details.':
    'Ungependa kutumia lugha gani? Unaweza kubadilisha baadaye chini ya Taarifa zangu.',

  // Bank tab
  'Bank details for payouts': 'Taarifa za benki kwa malipo',
  'Most factories pay outgrowers by bank transfer. Keep this account current so your cane payment is not delayed.':
    'Viwanda vingi huwalipa wakulima kwa benki. Weka akaunti hii sawa ili malipo ya miwa yako yasichelewe.',
  'Bank name': 'Jina la benki',
  Branch: 'Tawi',
  'Account name': 'Jina la akaunti',
  'Account number': 'Namba ya akaunti',
  'e.g. Equity Bank': 'mf. Equity Bank',
  'e.g. Bungoma': 'mf. Bungoma',
  'Name on the account': 'Jina lililo kwenye akaunti',
  'Saved: {bank} • account ending {last4}': 'Imehifadhiwa: {bank} • akaunti inayoishia {last4}',
  'No bank account saved yet.': 'Hakuna akaunti ya benki iliyohifadhiwa bado.',
  'Saving bank details…': 'Inahifadhi taarifa za benki…',
  'Save bank details': 'Hifadhi taarifa za benki',

  // Auth pages
  'Farmer login': 'Kuingia kwa mkulima',
  'Log in to your farmer account': 'Ingia kwenye akaunti yako ya mkulima',
  'Sign in with your M-Pesa number and the password you chose when registering.':
    'Ingia na namba yako ya M-Pesa na neno la siri ulilochagua wakati wa usajili.',
  'Compare all ten factories by net price after transport.':
    'Linganisha viwanda vyote kumi kwa bei halisi baada ya usafirishaji.',
  'Request a factory lorry and follow its queue status.':
    'Omba lori la kiwanda na ufuatilie hali ya foleni yake.',
  'See every weighbridge deduction down to the shilling.':
    'Ona makato yote ya mizani hadi shilingi.',
  'Keep the bank account your cane payment is sent to up to date.':
    'Weka akaunti ya benki inayotumwa malipo ya miwa yako sawa.',
  'Prices are free to browse on the home page. Logging in is only needed for bookings, weighbridge tickets and payout details.':
    'Bei ni bure kuzitazama kwenye ukurasa wa mwanzo. Kuingia kunahitajika tu kwa booking, tikiti za mizani na taarifa za malipo.',
  'Farmer registration': 'Usajili wa mkulima',
  'Create your free farmer account': 'Fungua akaunti yako ya mkulima bila malipo',
  'Register your cane plot once, then sign in with your M-Pesa number and the password you choose.':
    'Sajili shamba lako la miwa mara moja, kisha ingia na namba yako ya M-Pesa na neno la siri unalochagua.',
  'A farmer ID such as F-0001 is issued as soon as you submit.':
    'Namba ya mkulima kama F-0001 hutolewa mara tu unapowasilisha.',
  'Your login is your M-Pesa number plus a password only you know.':
    'Kuingia kwako ni namba yako ya M-Pesa pamoja na neno la siri unalojua wewe pekee.',
  'Share your farm location so distances to each factory are estimated.':
    'Toa mahali pa shamba lako ili umbali hadi kila kiwanda ukadiriwe.',
  'Your bookings, tickets and payout statements stay in one place.':
    'Booking, tikiti na taarifa za malipo yako hubaki mahali pamoja.',
  'MiwaConnect is an independent tool for Kenyan cane growers and factory clerks. Always confirm the final rate with your factory before delivery.':
    'MiwaConnect ni zana huru kwa wakulima wa miwa wa Kenya na makarani wa viwanda. Thibitisha bei ya mwisho na kiwanda chako kabla ya kupeleka miwa.',
  'Your farm, priced and documented.': 'Shamba lako, kwa bei na kumbukumbu.',

  // Auth form
  'M-Pesa phone number': 'Namba ya simu ya M-Pesa',
  'The number you registered with. You can type it as 07…, 254… or +254….':
    'Namba uliyosajili nayo. Unaweza kuiandika kama 07…, 254… au +254….',
  Password: 'Neno la siri',
  'Five wrong attempts lock this number for ten minutes. Accounts created before passwords set one on their first login.':
    'Majaribio matano yasiyo sahihi yanafunga namba hii kwa dakika kumi. Akaunti zilizoundwa kabla ya maneno la siri hutilazimika kuweka moja kwenye kuingia kwao kwa mara ya kwanza.',
  'Looking up your account…': 'Tunatafuta akaunti yako…',
  'New to MiwaConnect?': 'Mgeni MiwaConnect?',
  'Create a farmer account': 'Fungua akaunti ya mkulima',
  'Your farm': 'Shamba lako',
  'As written on your ID': 'Kama ilivyoandikwa kwenye kitambulisho chako',
  'This becomes your login, so use the number registered with M-Pesa.':
    'Hii inakuwa njia yako ya kuingia, kwa hivyo tumia namba iliyosajiliwa na M-Pesa.',
  'Confirm password': 'Thibitisha neno la siri',
  'At least 8 characters': 'Angalau herufi 8',
  'Cane plot size': 'Ukubwa wa shamba la miwa',
  acres: 'ekari',
  'Payout account (optional)': 'Akaunti ya malipo (hiari)',
  'Add it now if you know it, or later under Bank in the portal. Factory cane payments are usually made by bank transfer.':
    'Ongeza sasa ikiwa unaijua, au baadaye chini ya Benki kwenye portal. Malipo ya miwa ya kiwanda kwa kawaida hufanywa kwa benki.',
  'Creating your farmer ID…': 'Tunatengeneza namba yako ya mkulima…',
  'Create my farmer account': 'Fungua akaunti yangu ya mkulima',
  'Already registered?': 'Umeshasajiliwa?',
  'Log in instead': 'Ingia badala yake',
  'Create one instead': 'Fungua mpya badala yake',
  'Farm location and alerts (optional)': 'Mahali pa shamba na arifa (hiari)',
  'Share your farm location': 'Toa mahali pa shamba lako',
  'Used to estimate your distance to each factory. Your browser will ask permission first, and you can skip it.':
    'Hutumika kukadiria umbali wako hadi kila kiwanda. Kivinjari chako kitaomba ruhusa kwanza, na unaweza kuruka hatua hii.',
  'Getting location…': 'Inapata mahali…',
  'Update location': 'Sasisha mahali',
  'Use my location': 'Tumia mahali nilipo',
  'Location saved{accuracy}. It is attached when you submit this form.':
    'Mahali pamehifadhiwa{accuracy}. Itaambatishwa unapowasilisha fomu hii.',
  'Location permission was blocked. You can allow it in your browser settings, or skip it.':
    'Ruhusa ya mahali ilizuiwa. Unaweza kuiruhusu kwenye mipangilio ya kivinjari chako, au kuruka.',
  'Your location could not be read. Check that location services are switched on and try again, or skip it.':
    'Mahali pako hapakuweza kusomwa. Hakikisha huduma za mahali zimewashwa na ujaribu tena, au ruka.',
  'Send me price and truck alerts': 'Nitunze arifa za bei na malori',
  'Notifications were blocked in this browser. You can allow them later in site settings.':
    'Arifa zilizuiwa kwenye kivinjari hiki. Unaweza kuziruhusu baadaye kwenye mipangilio ya tovuti.',
  'This browser does not support notifications.': 'Kivinjari hiki hakitumii arifa.',
  'Your browser will ask permission before any alert is shown.':
    'Kivinjari chako kitaomba ruhusa kabla ya arifa yoyote kuonyeshwa.',

  // Landing page
  'Skip to content': 'Ruka hadi maudhui',
  'Gate prices': 'Bei za kiwandani',
  'How it works': 'Jinsi inavyofanya kazi',
  Payouts: 'Malipo',
  Questions: 'Maswali',
  'Clerk login': 'Kuingia kwa karani',
  'Farmer portal': 'Portal ya mkulima',
  'Bridging Farmers to Sugarcane Factories': 'Kuunganisha Wakulima na Viwanda vya Sukari',
  'A farmer-facing digital platform that registers independent (“private”), contracted sugarcane growers across Bungoma, Kakamega, Busia and Kisumu.':
    'Jukwaa la kidijitali kwa wakulima linalosajili wakulima wa miwa huru (“binafsi”) na wa mkataba kote Bungoma, Kakamega, Busia na Kisumu.',
  Login: 'Ingia',
  Register: 'Sajili',
  'Built for Kenyan cane growers': 'Imeundwa kwa wakulima wa miwa wa Kenya',
  'Know what your cane is worth before the lorry leaves.':
    'Jua thamani ya miwa yako kabla lori kuondoka.',
  'Compare gate prices from ten Kenyan sugar factories, see what transport really costs, book a factory lorry, and follow every weighbridge deduction down to the shilling.':
    'Linganisha bei za kiwandani kutoka viwanda kumi vya sukari vya Kenya, ona gharama halisi za usafirishaji, omba lori la kiwanda, na fuatilia kila makato ya mizani hadi shilingi.',
  'Check gate prices': 'Angalia bei za kiwandani',
  'See how payouts work': 'Ona jinsi malipo yanavyofanya kazi',
  'Free to use': 'Bure kutumia',
  'No app to install': 'Hakuna app ya kufunga',
  'Works on any phone': 'Inafanya kazi kwenye simu yoyote',
  'Covering Mumias, Nzoia, Chemelil, Muhoroni, Sony, Kibos, Butali, Sukari, West Kenya and Transmara.':
    'Inashughulikia Mumias, Nzoia, Chemelil, Muhoroni, Sony, Kibos, Butali, Sukari, West Kenya na Transmara.',
  'Sample weighbridge statement': 'Mfano wa taarifa ya mizani',
  'Ticket WB-2481 · Nzoia Sugar': 'Tikiti WB-2481 · Nzoia Sugar',
  Illustrative: 'Kielelezo',
  'Gross weight': 'Uzito ghafi',
  Tare: 'Uzito wa gari tupu',
  'Trash deducted': 'Taka zilizotolewa',
  'Gross value ({price}/t)': 'Thamani ghafi ({price}/t)',
  Cutters: 'Wakataji',
  'Cess levy': 'Ushuru wa kodi',
  'Net cash to farmer': 'Fedha halisi kwa mkulima',
  'Illustrative figures only. Your statement uses the price and deductions recorded against your own ticket.':
    'Takwimu za kielelezo tu. Taarifa yako hutumia bei na makato yaliyorekodiwa kwenye tikiti lako.',
  'sugar factories compared': 'viwanda vya sukari vinalinganishwa',
  'transport distance bands': 'vipimo vya umbali wa usafirishaji',
  'of deductions shown': 'ya makato yanaonyeshwa',
  'M-Pesa number to sign in': 'namba ya M-Pesa ya kuingia',
  'Today at the gate': 'Leo kiwandani',
  'Cane prices, side by side.': 'Bei za miwa, kwa upande mmoja.',
  'Gate price per tonne and the estimated net after factory transport for a 0–15 km farm. Rates are maintained by factory clerks and update as the season moves.':
    'Bei ya tani kiwandani na makadirio ya jumla baada ya usafirishaji wa kiwanda kwa shamba la km 0–15. Bei husimamiwa na makarani wa viwanda na husasishwa kadri msimu unavyoendelea.',
  'Compare all bands': 'Linganisha vipimo vyote',
  'Net figures subtract factory transport only. Cutting, input advances and cess are shown on your weighbridge statement.':
    'Takwimu halisi huondoa usafirishaji wa kiwanda pekee. Ukataji, mikopo ya pembejeo na ushuru huonyeshwa kwenye taarifa yako ya mizani.',
  'Gate prices are being updated.': 'Bei za kiwandani zinasasishwa.',
  'Open the farmer portal to see the latest rates, or try again in a moment.':
    'Fungua portal ya mkulima kuona bei za hivi karibuni, au ujaribu tena baadaye kidogo.',
  'Open the portal': 'Fungua portal',
  'Rates last updated {date}': 'Bei zimesasishwa mwisho {date}',
  '/ tonne': '/ tani',
  'Factory transport (0–15 km)': 'Usafirishaji wa kiwanda (km 0–15)',
  'Est. net per tonne': 'Makadirio ya jumla kwa tani',
  'Compare in portal': 'Linganisha kwenye portal',
  'From shamba to payout': 'Kutoka shamba hadi malipo',
  'Four steps, no paperwork shuffle.': 'Hatua nne, bila kuchanganya karatasi.',
  'The portal replaces the phone calls and the notebook: one place for the price you were offered, the lorry you booked, and the money the factory says you earned.':
    'Portal inachukua nafasi ya simu na daftari: mahali pamoja pa bei uliyopewa, lori uliloombwa, na fedha ambazo kiwanda kinasema umezipata.',
  'Register with your M-Pesa number': 'Sajili na namba yako ya M-Pesa',
  'No app to install. You get a farmer ID such as F-0001 the moment you sign up.':
    'Hakuna app ya kufunga. Unapata namba ya mkulima kama F-0001 mara tu unaposajili.',
  'Compare the real net price': 'Linganisha bei halisi ya jumla',
  'Pick your distance band and see gate price minus factory transport, side by side.':
    'Chagua kipimo chako cha umbali na uone bei ya kiwandani ukiondoa usafirishaji wa kiwanda, kwa upande mmoja.',
  'Book a factory lorry': 'Omba lori la kiwanda',
  'Send a harvest booking to the mill, with your tonnage, date and cutting crew needs.':
    'Tuma booking ya mavuno kwa kiwanda, pamoja na tani zako, tarehe na mahitaji ya kikundi cha wakataji.',
  'Track the ticket to the payout': 'Fuatilia tikiti hadi malipo',
  'When the weighbridge ticket is entered, every deduction and your net cash appear.':
    'Tikiti ya mizani inapoingizwa, kila makato na fedha zako halisi huonekana.',
  'The rule we build around': 'Kanuni tunayojenga juu yake',
  'A farmer should never have to guess what the factory paid for.':
    'Mkulima hapaswi kamwe kukisia kile kiwanda kilicholipa.',
  'Weights, transport, cutters, advances and cess are recorded once, on the ticket, and the same figures are shown to the grower and the clerk. Nobody retypes a payout.':
    'Uzito, usafirishaji, wakataji, mikopo ya pembejeo na ushuru hurekodiwa mara moja, kwenye tikiti, na takwimu zilezile huonyeshwa kwa mkulima na karani. Hakuna anayeingiza malipo upya.',
  'No mystery arithmetic': 'Hakuna hesabu za kificho',
  'Every shilling has a name and a line.': 'Kila shilingi ina jina na mstari wake.',
  'Factory deductions used to arrive as a single number at the end of the season. Here they arrive as a statement: weights, transport, cutters, input advances and cess, each one visible before you accept the payment.':
    'Makato ya kiwanda yalikuwa yakifika kama namba moja mwishoni mwa msimu. Hapa yanafika kama taarifa: uzito, usafirishaji, wakataji, mikopo ya pembejeo na ushuru, kila kimoja kikionekana kabla ya kukubali malipo.',
  'Payable weight calculated from gross, tare and trash — not retyped by hand.':
    'Uzito unaolipwa unahesabiwa kutoka ghafi, gari tupu na taka — hauingizwi kwa mkono.',
  'Transport compared across 0–15 km, 16–30 km and 31+ km before booking.':
    'Usafirishaji unalinganishwa kwa km 0–15, km 16–30 na km 31+ kabla ya kuomba.',
  'The same stored figures power the clerk view and the farmer statement.':
    'Takwimu zilezile zilizohifadhiwa hutumika kwa karani na kwa taarifa ya mkulima.',
  'A failed ticket entry cannot quietly invent a different payout.':
    'Kuingiza tikiti kusikofanikiwa hakuwezi kuunda malipo tofauti kwa siri.',
  'Open your statement': 'Fungua taarifa yako',
  'How the net is built': 'Jinsi jumla inavyojengwa',
  'Stored in the database': 'Imehifadhiwa kwenye database',
  'Payable weight × price': 'Uzito unaolipwa × bei',
  deducted: 'imetolewa',
  'Net payout': 'Malipo halisi',
  'what reaches you': 'kinachokufikia',
  'Gross value and net payout are generated columns. They are recalculated by Postgres whenever a ticket is saved, so the statement cannot drift from the inputs.':
    'Thamani ghafi na malipo halisi ni safu zinazotengenezwa. Huhesabiwa upya na Postgres kila tikiti inapohifadhiwa, kwa hivyo taarifa haiwezi kutofautiana na pembejeo.',
  'For clerks and factory offices': 'Kwa makarani na ofisi za viwanda',
  'One dashboard for prices, queues and tickets.': 'Dashibodi moja kwa bei, foleni na tikiti.',
  'Update a mill gate price, change its queue status, then enter the weighbridge ticket once. The farmer sees the result immediately, with the arithmetic already done.':
    'Sasisha bei ya kiwandani, badilisha hali ya foleni, kisha ingiza tikiti ya mizani mara moja. Mkulima huona matokeo mara moja, hesabu zikiwa tayari zimefanywa.',
  'Clerk dashboard': 'Dashibodi ya karani',
  'Read the questions': 'Soma maswali',
  'Prices and payment-speed ratings in one list': 'Bei na kasi ya malipo kwenye orodha moja',
  'Weighbridge entry with generated deductions': 'Kuingiza mizani na makato yanayotengenezwa',
  'Bookings and truck plates visible to both sides':
    'Booking na namba za malori zinaonekana kwa pande zote',
  'Straight answers': 'Majibu ya moja kwa moja',
  'Questions farmers ask first.': 'Maswali ambayo wakulima huuliza kwanza.',
  'Is MiwaConnect an official Kenya Sugar Board service?':
    'MiwaConnect ni huduma rasmi ya Bodi ya Sukari Kenya?',
  'No. MiwaConnect is an independent tool for farmers and factory clerks. Gate prices are entered by clerks and can differ from KSB notices or the price on your contract. Always confirm the final rate with your factory before delivery.':
    'Hapana. MiwaConnect ni zana huru kwa wakulima na makarani wa viwanda. Bei za kiwandani huwekwa na makarani na zinaweza kutofautiana na matangazo ya KSB au bei iliyo kwenye mkataba wako. Thibitisha bei ya mwisho na kiwanda chako kabla ya kupeleka miwa.',
  'Do I need a smartphone or an app?': 'Je, ninahitaji simu janja au app?',
  'You only need a browser. The portal is built to work on a basic phone, and nothing is installed. Your M-Pesa number and a password you choose are the login.':
    'Unahitaji kivinjari tu. Portal imeundwa kufanya kazi kwenye simu ya kawaida, na hakuna kinachofungwa. Namba yako ya M-Pesa na neno la siri unalochagua ni njia ya kuingia.',
  'How is my net payout calculated?': 'Malipo yangu halisi yanahesabiwa vipi?',
  'Payable weight is gross weight minus tare, reduced by the trash percentage. That weight is multiplied by the factory price, then transport, harvesting, input advances and cess are deducted. The database calculates the figures when a clerk saves the ticket, so the same numbers appear on your screen.':
    'Uzito unaolipwa ni uzito ghafi ukiondoa uzito wa gari tupu, ukiondoa asilimia ya taka. Uzito huo unazidishwa kwa bei ya kiwanda, kisha usafirishaji, mavuno, mikopo ya pembejeo na ushuru hukatwa. Database huhesabu takwimu karani anapohifadhi tikiti, kwa hivyo namba zilezile huonekana kwenye skrini yako.',
  'Why does each factory show a different price?': 'Kwa nini kila kiwanda kinaonyesha bei tofauti?',
  'Mills set their own gate prices, payment timelines and queue positions. Transport also changes with distance, which is why the portal compares net value for 0–15 km, 16–30 km and 31+ km.':
    'Viwanda huweka bei zao za kiwandani, nyakati za malipo na nafasi za foleni. Usafirishaji pia hubadilika kwa umbali, ndiyo sababu portal inalinganisha thamani halisi kwa km 0–15, km 16–30 na km 31+.',
  'What happens if the price changes after I book?':
    'Nini kinatokea bei ikibadilika baada ya kuomba?',
  'Your payout uses the price recorded on the weighbridge ticket on the day of delivery, not the price shown when you booked. The booking is your place in the queue; the ticket is the money.':
    'Malipo yako hutumia bei iliyorekodiwa kwenye tikiti ya mizani siku ya kupeleka, sio bei iliyoonyeshwa ulipoombwa. Booking ni nafasi yako kwenye foleni; tikiti ndio fedha.',
  'Better prices start with better information.': 'Bei bora huanza na taarifa bora.',
  'Sign in with your M-Pesa number, compare the mills, and keep the paperwork where you can see it.':
    'Ingia na namba yako ya M-Pesa, linganisha viwanda, na weka karatasi mahali unapoweza kuziona.',
  'Enter the farmer portal': 'Ingia kwenye portal ya mkulima',
  'I am a clerk': 'Mimi ni karani',
  'A clearer view of cane prices, factory bookings and weighbridge payouts for Kenyan growers and the clerks who serve them.':
    'Mwonekano wazi wa bei za miwa, booking za viwanda na malipo ya mizani kwa wakulima wa Kenya na makarani wanaowahudumia.',
  Explore: 'Gundua',
  'Payout calculations': 'Hesabu za malipo',
  'A note on prices': 'Kumbuka kuhusu bei',
  'Prices shown here are indicative and maintained by factory clerks. They can differ from Kenya Sugar Board notices or your contract. Confirm the final rate with your factory before delivery.':
    'Bei zinazoonyeshwa hapa ni za kukadiria na husimamiwa na makarani wa viwanda. Zinaweza kutofautiana na matangazo ya Bodi ya Sukari Kenya au mkataba wako. Thibitisha bei ya mwisho na kiwanda chako kabla ya kupeleka miwa.',
};

/**
 * Translate an English source string, optionally filling `{name}` placeholders.
 * Unknown strings are returned as-is, so the UI degrades to English.
 */
export function translate(
  locale: Locale,
  text: string,
  vars?: Record<string, string | number>,
): string {
  const template = locale === 'sw' ? SWAHILI[text] ?? text : text;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export type Translate = (text: string, vars?: Record<string, string | number>) => string;

/** Bound translator for components that render many strings. */
export function createTranslator(locale: Locale): Translate {
  return (text, vars) => translate(locale, text, vars);
}
