/** Every word and photo on the fixed pages. These are the starting values; Admin > Pages edits a saved copy. */
export const SITE = {
  home: {
    title: 'See the world, travel *royally*', titleLine: 'Holiday packages from Hyderabad',
    intro: 'Twenty-nine destinations across India and abroad. One person plans your trip and stays on the phone until you are home.',
    heroVideoLink: '/video/sky.mp4', heroPosterPhoto: 'img/video/sky.webp',
    trust: [{ title: 'Rated 4.9 on Google', text: 'More than 340 reviews' }, { title: 'Visa help', text: 'We check your papers' }, { title: 'EMI available', text: 'Pay in instalments' }],
    worldTitle: 'Explore the *world*', worldText: 'Beaches, skylines and old cities, with the visa papers checked before you fly.',
    indiaTitle: 'Discover *India*', indiaText: 'Hills, temples, backwaters and beaches, all planned from Hyderabad.',
    whyTitle: 'Why travel with *us*',
    why: [{ title: 'A trip made for you', text: 'We start from your dates, your pace and your budget, then write the plan.' }, { title: 'Guides who know the place', text: 'Local guides who can tell you what the signboard does not.' }, { title: 'Comfortable stays', text: 'Homely, well-kept hotels in the right part of town.' }, { title: 'One person to call', text: 'The person who planned your trip answers while you are on it.' }],
    packagesTitle: 'Royal *bestsellers*', packagesText: 'Every price is per person. Change the hotels, the days or the route and we will reprice it.',
    featured: [{ package: 'dubai-special-tour' }, { package: 'enchanting-himachal-getaway' }, { package: 'maldives-special-package' }, { package: 'golden-sands-getway' }, { package: 'ooty-dream-getaway' }, { package: 'singapore-extravaganza' }],
    shootTitle: 'Post-wedding *shoot*', shootText: 'The wedding is over, the family has gone home, and you are somewhere beautiful. That is the time for photographs.\n\nWe build a couple shoot into your holiday: the place, the light and the hour, planned around your trip.',
    shootVideoLink: '/video/couple.mp4', shootPosterPhoto: 'img/video/couple.webp',
    galleryTitle: 'Our travellers, their *photos*', galleryText: 'No stock models. These are people who travelled with us.',
    storyTitle: 'Planned by *Mouli* and his team', storyText: 'Sudha Chandra Mouli has spent more than 15 years in travel and has served over 10,000 families. Read our reviews and his name keeps coming up, usually because he answered the phone.',
    stats: [{ value: '15+', label: 'years in travel' }, { value: '10,000+', label: 'families served' }, { value: '4.9', label: 'on Google, from 340+ reviews' }],
    reviewsTitle: 'What travellers *say*', reviewsText: 'Rated 4.9 from more than 340 reviews on Google.',
    blogTitle: 'Travel *stories*',
    corporateTitle: 'Corporate *tours*', corporateText: 'Team offsites, reward trips and conferences. One contact handles the travel, the stay and the schedule.', corporatePhotos: [{ photo: 'img/gallery/g9.webp' }, { photo: 'dubai-wide' }, { photo: 'img/gallery/g1.webp' }, { photo: 'spp3' }, { photo: 'img/gallery/g5.webp' }],
    numbersTitle: 'This is *Royal Tourism*',
    cruiseTitle: 'Set sail on a *cruise*', cruiseText: 'From a weekend on the Arabian Sea to a week in the Mediterranean. Tell us your dates and we will look for the cabin.', cruisePhoto: 'w-maldives', cruiseLink: '/blogs/sailing-with-cordelia-a-luxurious-cruise-experience',
    cruises: [{ name: 'Cordelia Cruises', logoPhoto: 'img/partners/cordelia.webp' }, { name: 'Royal Caribbean', logoPhoto: 'img/partners/royal-caribbean.webp' }, { name: 'MSC Cruises', logoPhoto: 'img/partners/msc.webp' }, { name: 'Costa', logoPhoto: 'img/partners/costa.webp' }, { name: 'Celebrity Cruises', logoPhoto: 'img/partners/celebrity.webp' }, { name: 'Norwegian Cruise Line', logoPhoto: 'img/partners/norwegian.webp' }, { name: 'Carnival', logoPhoto: 'img/partners/carnival.webp' }, { name: 'Resorts World Cruises', logoPhoto: 'img/partners/resorts-world.webp' }, { name: 'Holland America Line', logoPhoto: 'img/partners/holland-america.webp' }, { name: 'Avalon Waterways', logoPhoto: 'img/partners/avalon.webp' }],
    partnersTitle: 'We are *associated* with', partners: [{ name: 'IndiGo', logoPhoto: 'img/partners/indigo.webp' }, { name: 'Emirates', logoPhoto: 'img/partners/emirates.webp' }, { name: 'Taj Hotels', logoPhoto: 'img/partners/taj.webp' }, { name: 'Sterling', logoPhoto: 'img/partners/sterling.webp' }, { name: 'Club Mahindra', logoPhoto: 'img/partners/club-mahindra.webp' }, { name: 'Cordelia Cruises', logoPhoto: 'img/partners/cordelia.webp' }, { name: 'MakeMyTrip', logoPhoto: 'img/partners/makemytrip.webp' }, { name: 'Cleartrip', logoPhoto: 'img/partners/cleartrip.webp' }, { name: 'Alhind', logoPhoto: 'img/partners/alhind.webp' }],
    askVideoLink: '/video/sky.mp4', askPosterPhoto: 'img/video/sky.webp',
    enquiryTitle: 'Tell us where you want to *go*', enquiryText: 'We read every enquiry ourselves and call you back with a plan and a written price. No payment until you are happy with both.',
    questions: [
      { q: 'Can you plan a trip that is not on the website?', a: 'Yes. The packages here are starting points. Tell us where, when and with whom, and we will build the rest.' },
      { q: 'Do you only take bookings from Hyderabad?', a: 'No. Our main office is in Begumpet, Hyderabad, and we have teams in Goa and Kolhapur. We can plan your trip from any city in India.' },
      { q: 'Can I pay in instalments?', a: 'EMI is available on our packages. Ask us for the current options when you enquire.' },
      { q: 'Do you help with visas?', a: 'Yes. We tell you which documents you need, check them and guide the application. The embassy or consulate makes the decision.' },
      { q: 'How do I choose a destination?', a: 'Start with your month. Our month-by-month guide shows where the weather is on your side, and a call with us will narrow it down.' },
    ],
  },
  seasons: {
    winter: { label: 'Winter', line: 'Snow in Kashmir, sun everywhere else.', videoLink: '/video/winter.mp4', posterPhoto: 'img/video/winter.webp', months: [11, 12, 1, 2], picks: [{ destination: 'royal-jammu-kashmir', photo: 'jkp2', place: 'Kashmir', spot: 'Snow season' }, { destination: 'royal-dubai', photo: 'dbp1', place: 'Dubai', spot: 'Burj Al Arab' }, { destination: 'royal-kerala', photo: 'kp1', place: 'Kerala', spot: 'Backwaters' }, { destination: 'royal-rajasthan', photo: 'rp2', place: 'Udaipur', spot: 'City Palace' }] },
    summer: { label: 'Summer', line: 'Cool hills, or a warm lagoon before the rains.', videoLink: '/video/summer.mp4', posterPhoto: 'img/video/summer.webp', months: [3, 4, 5, 6], picks: [{ destination: 'royal-himachal-pradesh', photo: 'hpp2', place: 'Himachal', spot: 'Snow peaks' }, { destination: 'royal-europe', photo: 'epp2', place: 'Santorini', spot: 'Greece' }, { destination: 'royal-maldives', photo: 'w-maldives', place: 'Maldives', spot: 'Island sunset' }, { destination: 'royal-darjeeling-gangtok', photo: 'dgp2', place: 'Darjeeling', spot: 'Tea hills' }] },
    monsoon: { label: 'Monsoon', line: 'Dry skies, if you know where to look.', videoLink: '/video/monsoon.mp4', posterPhoto: 'img/video/monsoon.webp', months: [7, 8, 9], picks: [{ destination: 'royal-ladakh', photo: 'lp1', place: 'Ladakh', spot: 'Mountain lakes' }, { destination: 'royal-bali', photo: 'bap1', place: 'Bali', spot: 'Tanah Lot' }, { destination: 'royal-malaysia', photo: 'mlp1', place: 'Malaysia', spot: 'Tea hills' }, { destination: 'royal-singapore', photo: 'spp3', place: 'Singapore', spot: 'Marina Bay' }] },
    festive: { label: 'Festive', line: 'Dasara lights first, then New Year in Dubai.', videoLink: '/video/festive.mp4', posterPhoto: 'img/video/festive.webp', months: [10], picks: [{ destination: 'royal-mysore', photo: 'msp1', place: 'Mysore', spot: 'Mysore Palace' }, { destination: 'royal-delhi-agra-jaipur', photo: 'dajp2', place: 'Agra', spot: 'Taj Mahal' }, { destination: 'royal-amritsar', photo: 'amp1', place: 'Amritsar', spot: 'Golden Temple' }, { destination: 'royal-dubai', photo: 'dbp1', place: 'Dubai', spot: 'Burj Al Arab' }] },
  },
  menu: {
    top: [{ label: 'Corporate', link: '/corporate-tour' }, { label: 'Visa', link: '/visa' }],
    more: [
      { label: 'Gallery', link: '/gallery', note: 'Photos from our travellers' }, { label: 'Post-wedding shoot', link: '/post-wedding-shoot', note: 'For couples, on holiday' },
      { label: 'Honeymoons', link: '/holidays/honeymoon-packages', note: 'Just the two of you' }, { label: 'Weekend trips', link: '/holidays/weekend-trips', note: 'One to five days' },
      { label: 'Festival trips', link: '/holidays/any-festival', note: 'Dasara, Christmas, New Year' }, { label: 'When to go', link: '/when-to-go', note: 'Pick a month' },
      { label: 'Flights', link: '/flights', note: 'Ask us for a fare' }, { label: 'Gift cards', link: '/gift-cards', note: 'Give a holiday' },
      { label: 'Blog', link: '/blogs', note: 'Guides and stories' }, { label: 'About us', link: '/about-us', note: 'The people you will speak to' },
    ],
  },
  about: {
    title: 'The people behind *Royal Tourism*', founderName: 'Sudha Chandra Mouli', founderRole: 'Founder and CMD', founderPhoto: 'img/team/founder.webp',
    text: 'Sudha Chandra Mouli founded The Royal Tourism and runs its operations. He has more than 15 years in travel, and the company has served over 10,000 families.\n\nHe believes an itinerary should fit the people taking it. So we start with a conversation, not a brochure.',
    teamTitle: 'The team',
    team: [{ name: 'Sneha Amand', role: 'Manager, Sales and Operations', text: '', photo: 'img/team/sneha.webp' }, { name: 'Neha Sadalage', role: 'Manager, Operations, Maharashtra', text: '', photo: 'img/team/neha.webp' }, { name: 'Sreenu Neelakanthi', role: 'Marketing Manager', text: '', photo: 'img/team/sreenu.webp' }],
    workTitle: 'Trips we have run', workText: 'A few of the journeys our team planned and looked after.',
    work: [
      { title: 'Motorbike tour through the tea hills', by: '', text: 'Riders on a tea-estate road, with our team handling the route.', photo: 'img/gallery/g5.webp' },
      { title: 'A large group on the coast', by: '', text: 'One departure, one schedule, and everyone in the photo at the end.', photo: 'img/gallery/g1.webp' },
      { title: 'Friends in Goa', by: '', text: 'A group break at Baga Beach.', photo: 'img/gallery/g3.webp' },
      { title: 'Group departure from the airport', by: '', text: 'Checked in together and ready to fly.', photo: 'img/gallery/g9.webp' },
    ],
  },
  corporate: {
    title: 'Corporate *tours* and offsites', intro: 'Team offsites, reward trips and conferences, planned by one contact who handles the travel, the stay and the schedule.', photo: 'dubai-wide',
    servicesTitle: 'What we plan',
    services: [{ name: 'Team offsites', text: 'One to four days within reach of your office, with time to work and time to switch off.' }, { name: 'Reward trips', text: 'Incentive travel for sales teams and partners, in India or abroad.' }, { name: 'Conferences', text: 'Halls, rooms, meals and transfers for meetings of any size.' }, { name: 'Workations', text: 'Longer stays with dependable internet and space to work.' }, { name: 'Cultural trips', text: 'Guided days that show a place properly, not just the bus-window version.' }],
    stepsTitle: 'How it works', steps: ['Tell us the headcount, dates, budget and what the trip is for.', 'We send two or three options with a written price per person.', 'You choose. We book, collect details and share the schedule.', 'One of us stays on call for the whole trip.'],
  },
  visa: {
    title: 'Visa *assistance* in Hyderabad', intro: 'We tell you what to submit, check it before it goes in, and guide you through the appointment. The decision always rests with the embassy or consulate.',
    helpTitle: 'How we help', help: [{ name: 'Checklist', text: 'A document list for your destination, your job type and who is travelling.' }, { name: 'Form check', text: 'We read your application for gaps and mismatches before you submit.' }, { name: 'Appointments', text: 'Help with booking biometrics or interview slots where they are needed.' }, { name: 'Trip papers', text: 'Flight and hotel bookings, itinerary and insurance that match your application.' }],
    documentsTitle: 'What most tourist visas ask for', documents: ['A passport with enough validity left and blank pages', 'Recent photographs in the size the country asks for', 'Bank statements and income proof', 'Employment letter, or business registration', 'Return flights, hotel bookings and an itinerary', 'Travel insurance, where it is required'],
    countriesTitle: 'Visa help by country',
    countries: [['Dubai and the UAE', 'royal-dubai'], ['Singapore', 'royal-singapore'], ['Malaysia', 'royal-malaysia'], ['Thailand', 'royal-thailand'], ['Indonesia (Bali)', 'royal-bali'], ['Vietnam', 'royal-vietnam'], ['Sri Lanka', 'royal-sri-lanka'], ['Maldives', 'royal-maldives'], ['Schengen countries', 'royal-europe']].map(([name, destination]) => ({ name, destination, rule: '', processing: '', fee: '', documents: [] as string[], checkedOn: '', officialLink: '' })),
    questions: [{ q: 'Which countries let Indian passport holders in without a visa?', a: 'This changes often, sometimes within weeks. Ask us about your country and dates and we will check the current rule with the official source before you book.' }, { q: 'How early should I apply?', a: 'As early as the country allows. Popular seasons fill appointment slots first. Tell us your travel date and we will give you a realistic timeline.' }, { q: 'Can you guarantee a visa?', a: 'No, and nobody can. We make sure your application is complete and consistent, which is the part that is in your control.' }],
  },
  flights: {
    title: '*Flights*, checked by a person', intro: 'Tell us your route and dates. We compare fares and timings, including the baggage and change rules that the cheap ones hide.', helpTitle: 'Useful when',
    help: [{ name: 'You are a group', text: 'Ten or more people on one booking, seated together where the airline allows it.' }, { name: 'You have a connection', text: 'Sensible layovers, and one ticket where possible so a delay is not your problem.' }, { name: 'You are booking a holiday', text: 'Flights, hotels and transfers timed to fit each other.' }],
  },
  shoot: {
    title: 'A post-wedding *shoot*, on holiday', intro: 'For couples only. We add a photo session to your trip, at the place and the hour that suit you both.\n\nNo guests to greet, no schedule to keep. Just good light and the two of you.',
    photoLeft: 'img/gallery/h12.webp', photoRight: 'img/gallery/h13.webp', homePhotoRight: 'img/gallery/h1.webp',
    stepsTitle: 'How it works', steps: ['Choose your destination, or ask us for one that photographs well in your month.', 'We suggest the spot and the time of day, and check whether it needs a permit.', 'You agree the length, number of photos and price in writing before you travel.', 'The shoot takes a morning or an evening. The rest of the holiday is yours.'],
    placesTitle: 'Where couples like to shoot', places: [{ name: 'Water and sand', text: 'Maldives, Andaman, Thailand' }, { name: 'Palaces', text: 'Udaipur, Jaipur, Mysore' }, { name: 'Snow', text: 'Gulmarg and Manali, December to February' }, { name: 'Tea hills', text: 'Munnar, Ooty, Darjeeling' }, { name: 'City lights', text: 'Dubai, Singapore' }],
    questions: [{ q: 'Is this only for newlyweds?', a: 'No. Any couple can book it, whether you married last month or are marking an anniversary.' }, { q: 'How much does it cost?', a: 'It depends on the place, the length and the number of edited photos. We quote it separately from your holiday, in writing.' }, { q: 'Who owns the photos?', a: 'You do. We will only share them on our website or social pages if you tell us we may.' }],
  },
  festivals: {
    title: '*Festival* holidays from Hyderabad', intro: 'Festival weeks are the busiest of the year for flights and hotels. Tell us early and you get the good rooms.', photo: 'w-mysore',
    festivals: [
      { name: 'Dasara', text: 'See the Mysore Palace lit up and the Dasara procession. Hotels fill early, so book by August.', places: [{ destination: 'royal-mysore' }, { destination: 'royal-coorg' }] },
      { name: 'Diwali', text: 'Long weekends for lit-up Jaipur and the Golden Temple, or a break by the sea.', places: [{ destination: 'royal-rajasthan' }, { destination: 'royal-amritsar' }, { destination: 'royal-dubai' }] },
      { name: 'Christmas', text: 'Snow in Gulmarg and Manali, or midnight mass in Old Goa.', places: [{ destination: 'royal-jammu-kashmir' }, { destination: 'royal-himachal-pradesh' }, { destination: 'royal-goa' }] },
      { name: 'New Year', text: 'Beach parties, city fireworks or a quiet island.', places: [{ destination: 'royal-goa' }, { destination: 'royal-dubai' }, { destination: 'royal-thailand' }, { destination: 'royal-maldives' }] },
      { name: 'Sankranti', text: 'A January break with clear skies across the south.', places: [{ destination: 'royal-kerala' }, { destination: 'royal-andaman' }, { destination: 'royal-tirupati' }] },
    ],
  },
  giftcards: {
    title: 'Gift memories, not things', intro: 'A travel gift card they can use towards any trip we plan. Choose a card and an amount, and we will send it with your message.',
    cards: [['The Royal Tourism Gift Card', 'For anyone, for any reason'], ['Eternal Honeymoon', 'For newlyweds'], ['Two Hearts, One Journey', 'For an engagement'], ['Together, Always and Forever', 'For an anniversary'], ['Year of Endless Exploration', 'For a birthday'], ['Another Chapter of Joy', 'For a new arrival'], ['Partners in Pranks', 'For siblings and best friends'], ['Forever Wanderers', 'For the one who is never home']].map(([name, text]) => ({ name, text })),
  },
  lists: {
    indiaTitle: '*India* tour packages from Hyderabad', indiaIntro: 'Beaches, hills, temples and forts, planned from Hyderabad.', internationalTitle: '*International* tour packages from Hyderabad', internationalIntro: 'Flights, stays, transfers and visa guidance, handled in one place.',
    honeymoonTitle: '*Honeymoon* packages from Hyderabad', honeymoonIntro: 'Private stays, unhurried days and someone to call if anything needs changing. Pick a place, then tell us what the two of you actually enjoy.', honeymoonPhoto: 'w-maldives',
    weekendTitle: '*Weekend* trips from Hyderabad', weekendIntro: 'Short breaks of one to five days that do not use up your leave.', weekendPhoto: 'w-coorg',
    whenTitle: 'When to go *where*', whenIntro: 'Pick your month first. These are the places where the weather is usually on your side.',
    galleryTitle: 'Our travellers, their *photos*', galleryIntro: 'Couples, families and groups who travelled with us. Want yours here, or want one taken down? Email us.', blogTitle: 'Travel guides and stories',
    contactTitle: 'Talk to us', contactIntro: 'Call, message or walk in. You will speak to the people who plan the trips.',
  },
  reviews: { reviews: [
    { name: 'Avinash Remala', destination: '', text: 'I had a wonderful experience with The Royal Tourism, Chandramouli had done a wonderful plan with good itinerary, he had also followed up in every step and is reachable on phone every time. They had even accommodated all the changes as requested during the trip. Highly recommend them.' },
    { name: 'Chaitanya Thota', destination: '', text: 'Never had a belief on tour packages when we are traveling to unknown places... but The Royal Tourism takes no time to prove me wrong... They were absolutely brilliant especially chandra mouli.. you planned our trip like your own.' },
    { name: 'Bhavani Padala', destination: 'royal-bali', text: 'We took Bali package and the overall experience was great. Thanks to the team for their efforts in making the trip memorable.' },
    { name: 'Jayram Naraharisetti', destination: '', text: 'The best tourism and we are very exited and enjoyed a lot most of the beauty places are there… thanks a lot to royal tourism' },
  ] },
  contact: {
    phone: '+91 89770 08007', phone2: '+91 99120 08007', whatsapp: '918977008007', email: 'contact@theroyaltourism.in', mapLink: 'https://goo.gl/maps/sdT1wN3Pze6ZM4e87',
    instagramLink: 'https://www.instagram.com/theroyaltourism07/', facebookLink: 'https://www.facebook.com/theroyaltourism07', youtubeLink: 'https://www.youtube.com/@theroyaltourism007',
    offices: [
      { city: 'Hyderabad', street: '1st Floor, Tourism Plaza, Balayogi Paryataka Bhavan, Begumpet', region: 'Telangana', zip: '500016', email: 'contact@theroyaltourism.in', phone: '+91 89770 08007' },
      { city: 'Goa', street: '56/A2, Calangute–Candolim Main Road, Gauravaddo, Calangute', region: 'Goa', zip: '403515', email: 'goa@theroyaltourism.in', phone: '+91 89770 08007' },
      { city: 'Kolhapur', street: '1st Floor, C Wing, Sterling Tower, Shahupuri', region: 'Maharashtra', zip: '416003', email: 'kolhapur@theroyaltourism.in', phone: '+91 79970 08007' },
    ],
  },
  privacy: { title: 'Privacy policy', updated: '18 December 2026', body: `The Royal Tourism, 1st Floor, Tourism Plaza, Balayogi Paryataka Bhavan, Begumpet, Hyderabad 500016, decides how and why your personal data is used. This notice explains what we collect, why, and the choices you have under the Digital Personal Data Protection Act, 2023.

## What we collect and why

- Name, phone and email: to reply to your enquiry and stay in touch during your trip
- Destination, dates, number and ages of travellers: to plan and price your trip
- Passport and ID details: only when you book, for tickets, hotels and visa applications
- Payment records: to confirm bookings and keep accounts as the law requires
- Email address for offers: only if you subscribe
- Photos of you: only with your permission, for our gallery

## Your consent

We ask before we collect. You can withdraw consent at any time by emailing contact@theroyaltourism.in, as easily as you gave it. Withdrawing does not undo what was done before, and we may not be able to run a booking without some details.

## Who sees it

We share what is needed with the airlines, hotels, transport companies, insurers, visa centres and payment providers involved in your trip. Some are outside India. We do not sell or rent your data.

## How long we keep it

We treat enquiries and bookings differently.

- Enquiries that do not become bookings are deleted automatically after 12 months.
- Booking, invoice and payment records are kept for as long as Indian tax and accounting law requires, and then deleted.
- Passport and ID copies are kept only as long as your booking, visa application or a legal requirement needs them, and then deleted.

## Children

When you book for someone under 18, we use their details only for that trip and only with the consent of a parent or guardian.

## Your rights

- Ask what data we hold about you and who we shared it with
- Have it corrected, completed or erased, unless a law requires us to keep it
- Name someone to act for you if you cannot
- Raise a complaint with us, and then with the Data Protection Board of India

## Security

Our website uses an encrypted connection, and only staff who need your details can see them. If a breach affects you, we will tell you and the Board.

## Cookies

This website sets no advertising cookies. If we add analytics, we will ask you first.

## Contact

For any privacy request, email contact@theroyaltourism.in or call +91 89770 08007.` },
  seo: {
    '/': { title: 'Tour Packages from Hyderabad | The Royal Tourism', description: 'Holidays in India and abroad, planned in Begumpet, Hyderabad. Honeymoons, family trips, group tours, corporate offsites and visa help. Call +91 89770 08007.' },
    '/holidays/domestic': { title: 'India Tour Packages from Hyderabad', description: 'Goa, Kerala, Kashmir, Himachal, Andaman and 14 more. Compare India holiday packages from Hyderabad with prices, best months and trip length.' },
    '/holidays/international': { title: 'International Tour Packages from Hyderabad', description: 'Dubai, Bali, Singapore, Maldives, Thailand, Europe and more. International holidays from Hyderabad with flights, stays and visa help.' },
    '/holidays/honeymoon-packages': { title: 'Honeymoon Packages from Hyderabad', description: 'Honeymoon packages from Hyderabad to the Maldives, Bali, Kerala, Kashmir and more, planned around the two of you, with an optional couple shoot.' },
    '/holidays/weekend-trips': { title: 'Weekend Trips from Hyderabad', description: 'Short breaks you can take without using up your leave: Goa, Coorg, Ooty, Tirupati, Shirdi and more, planned from Hyderabad.' },
    '/holidays/any-festival': { title: 'Festival Holiday Packages from Hyderabad', description: 'Spend Dasara in Mysore, New Year in Goa or Christmas in the snow. Festival trips planned from Hyderabad, best booked early.' },
    '/corporate-tour': { title: 'Corporate Tours and Offsites from Hyderabad', description: 'Team offsites, reward trips, conferences and workations planned from Hyderabad. One contact, one written quote and support for the whole trip.' },
    '/visa': { title: 'Visa Assistance in Hyderabad', description: 'Tourist visa help from our Begumpet office: document checklist, form checks and appointment guidance for Dubai, Schengen, Singapore and more.' },
    '/flights': { title: 'Flight Booking Help in Hyderabad', description: 'Tell us your route and dates. We check fares for you and can book flights alone or together with your holiday.' },
    '/post-wedding-shoot': { title: 'Post-Wedding Shoot on Holiday, for Couples', description: 'A couple photo shoot built into your holiday. Choose the Maldives, Kashmir, Udaipur or anywhere you are going, and we plan the time and place.' },
    '/gift-cards': { title: 'Travel Gift Cards', description: 'Give a holiday instead of a thing. Royal Tourism gift cards for weddings, anniversaries, birthdays and new arrivals.' },
    '/gallery': { title: 'Traveller Photo Gallery', description: 'Real photos of couples, families and groups on trips planned by The Royal Tourism, from Kashmir snow to Thai islands.' },
    '/about-us': { title: 'About The Royal Tourism, Hyderabad', description: 'Meet Sudha Chandra Mouli and the team behind The Royal Tourism: 15+ years in travel and 10,000+ families served from Begumpet, Hyderabad.' },
    '/blogs': { title: 'Travel Guides and Stories', description: 'Practical travel guides from The Royal Tourism: houseboats, cruises, couple shoots and when to go where.' },
    '/contact-us': { title: 'Contact The Royal Tourism, Begumpet, Hyderabad', description: 'Call +91 89770 08007, send a WhatsApp or visit us at Tourism Plaza, Begumpet, Hyderabad. Offices in Goa and Kolhapur too.' },
    '/privacy-policy': { title: 'Privacy Policy', description: 'What personal data The Royal Tourism collects, why, who sees it, how long we keep it and how to withdraw consent.' },
    '/when-to-go': { title: 'Best Time to Visit: a Month-by-Month Travel Guide', description: 'Pick your month and see which destinations in India and abroad have the weather on your side, with trip lengths and starting prices.' },
  },
}
export type Site = typeof SITE
export type SectionKey = keyof Site
export const SECTIONS: Record<SectionKey, string> = { home: 'Homepage', seasons: 'Seasons and crest', menu: 'Menu', about: 'About, team and work', corporate: 'Corporate', visa: 'Visa and countries', flights: 'Flights', shoot: 'Post-wedding shoot', festivals: 'Festival trips', giftcards: 'Gift cards', lists: 'Other page headings', reviews: 'Reviews', contact: 'Contact, offices and links', privacy: 'Privacy policy', seo: 'Google titles and descriptions' }

/** Blank entries for lists, so "Add" works even when a list starts empty. */
export const BLANK: Record<string, unknown> = { itinerary: { title: '', text: '' }, see: { name: '', text: '', photo: '' }, do: { name: '', text: '' } }
export const DEST_SHAPE = { name: '', kind: 'domestic', tagline: '', about: '', hero: '', months: [1], daysMin: 3, daysMax: 5, gateway: '', videoLink: '', eat: '', interests: [''], see: [BLANK.see], do: [BLANK.do] }
export const PACK_SHAPE = { name: '', destination: '', price: 0, nights: 0, days: 0, photo: '', itinerary: [BLANK.itinerary], inclusions: [''], exclusions: [''] }
export const isPhoto = (k: string) => /photo|^hero$|^cover$/i.test(k)
export const isLink = (k: string) => /link$/i.test(k)
export const okPhoto = (v: string) => /^[a-z0-9-]{1,40}$/i.test(v) || (/^\/?(uploads|img)\/[\w./-]+$/.test(v) && !v.includes('..')) || /^https:\/\/res\.cloudinary\.com\/[\w./,:-]+$/.test(v)
export const okLink = (v: string) => /^\/(?!\/)[\w./-]*$/.test(v) || /^https:\/\/[^\s"<>]+$/.test(v)
export const blank = (v: unknown): unknown => Array.isArray(v) ? [] : typeof v === 'string' ? '' : typeof v === 'number' ? 0 : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : ''

/** Forces a value into the shape of its default: unknown keys dropped, wrong types blanked, bad links refused. */
export const conform = (shape: unknown, v: unknown, key = ''): unknown => {
  if (typeof shape === 'number') { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 1e8 ? n : 0 }
  if (typeof shape === 'string') {
    const s = (typeof v === 'string' ? v : '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\r\n/g, '\n').trim().slice(0, key === 'body' ? 60000 : 6000)
    if (s && isPhoto(key) && !okPhoto(s)) throw Error('One of the photos is not from this site. Upload it instead.')
    if (s && isLink(key) && !okLink(s)) throw Error(`"${s.slice(0, 60)}" is not a link we can use. Start it with / or https://`)
    if (key === 'kind') return s === 'international' ? s : 'domestic'
    return s
  }
  if (Array.isArray(shape)) {
    const item = shape[0] ?? BLANK[key] ?? '', list = (Array.isArray(v) ? v : []).slice(0, 300)
    const out = list.map(x => conform(item, x, typeof item === 'string' ? '' : key))
    if (key === 'months') return [...new Set(out as number[])].filter(m => m >= 1 && m <= 12)
    return typeof item === 'string' ? out.filter(Boolean) : out
  }
  if (shape && typeof shape === 'object') { const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; return Object.fromEntries(Object.entries(shape).map(([k, s]) => [k, conform(s, o[k] ?? (typeof s === 'object' ? blank(s) : undefined), k)])) }
  return ''
}
