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
