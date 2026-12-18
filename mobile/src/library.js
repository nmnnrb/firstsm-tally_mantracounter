export const categories = [
  { name: 'Aarti', description: 'Songs of light', icon: 'flame-outline', tone: 'saffron' },
  { name: 'Bhajan', description: 'Devotional songs', icon: 'musical-notes-outline', tone: 'rose' },
  { name: 'Shloka', description: 'Sacred verses', icon: 'book-outline', tone: 'teal' },
  { name: 'Mantra', description: 'Words to repeat', icon: 'sparkles-outline', tone: 'violet' },
];

export const library = [
  {
    id: 'ganesh-aarti', category: 'Aarti', title: 'Jai Ganesh Deva', subtitle: 'Traditional Ganesh aarti · opening verses',
    text: 'जय गणेश जय गणेश जय गणेश देवा।\nमाता जाकी पार्वती पिता महादेवा॥\n\nएकदंत दयावंत चार भुजाधारी।\nमाथे सिंदूर सोहे मूसे की सवारी॥',
    roman: 'Jai Ganesh, Jai Ganesh, Jai Ganesh Deva\nMata jaki Parvati, pita Mahadeva\n\nEkadant dayavant, char bhujadhari\nMathe sindoor sohe, moose ki savari',
    meaning: 'Praise to Ganesh, son of Parvati and Mahadeva. The verse honors his compassion and describes his single tusk, four hands, vermilion mark, and mouse mount.',
  },
  {
    id: 'jagdish-aarti', category: 'Aarti', title: 'Om Jai Jagdish Hare', subtitle: 'Traditional Vishnu aarti · opening verse',
    text: 'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे।\nभक्त जनों के संकट, दास जनों के संकट,\nक्षण में दूर करे॥',
    roman: 'Om jai Jagdish Hare, Swami jai Jagdish Hare\nBhakt janon ke sankat, das janon ke sankat\nKshan mein door kare',
    meaning: 'Glory to the Lord of the universe, who quickly eases the troubles of devotees.',
  },
  {
    id: 'raghupati', category: 'Bhajan', title: 'Raghupati Raghav Raja Ram', subtitle: 'Traditional Ram bhajan · refrain',
    text: 'रघुपति राघव राजा राम।\nपतित पावन सीता राम॥',
    roman: 'Raghupati Raghav Raja Ram\nPatit pavan Sita Ram',
    meaning: 'Praise to Rama of the Raghu lineage and to Sita and Rama, who lift up those who have fallen.',
  },
  {
    id: 'achyutam', category: 'Bhajan', title: 'Achyutam Keshavam', subtitle: 'Achyutashtakam · opening verse',
    text: 'अच्युतं केशवं रामनारायणं\nकृष्णदामोदरं वासुदेवं हरिम्।\nश्रीधरं माधवं गोपिकावल्लभं\nजानकीनायकं रामचन्द्रं भजे॥',
    roman: 'Achyutam Keshavam Rama Narayanam\nKrishna Damodaram Vasudevam Harim\nShridharam Madhavam Gopikavallabham\nJanaki Nayakam Ramachandram bhaje',
    meaning: 'I praise the Divine through the names of Vishnu, Krishna, and Rama, beloved of the gopis and lord of Janaki.',
  },
  {
    id: 'vakratunda', category: 'Shloka', title: 'Vakratunda Mahakaya', subtitle: 'Traditional invocation to Ganesha',
    text: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    roman: 'Vakratunda Mahakaya, Suryakoti Samaprabha\nNirvighnam Kuru Me Deva, Sarva-Karyeshu Sarvada',
    meaning: 'O Lord with the curved trunk and mighty form, radiant as millions of suns, may you clear the obstacles in all my undertakings.',
  },
  {
    id: 'guru', category: 'Shloka', title: 'Guru Brahma', subtitle: 'Traditional verse in praise of the teacher',
    text: 'गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः।\nगुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः॥',
    roman: 'Gurur Brahma Gurur Vishnuh Gurur Devo Maheshvarah\nGuruh Sakshat Param Brahma Tasmai Shri Gurave Namah',
    meaning: 'The teacher embodies creation, preservation, and transformation. I bow to the teacher as a manifestation of the highest reality.',
  },
  {
    id: 'namah-shivaya', category: 'Mantra', title: 'Om Namah Shivaya', subtitle: 'Traditional Shiva mantra',
    text: 'ॐ नमः शिवाय॥',
    roman: 'Om Namah Shivaya',
    meaning: 'I bow to Shiva.',
  },
  {
    id: 'shanti', category: 'Mantra', title: 'Om Shanti', subtitle: 'Traditional peace invocation',
    text: 'ॐ शान्तिः शान्तिः शान्तिः॥',
    roman: 'Om Shantih Shantih Shantih',
    meaning: 'May there be peace.',
  },
  {
    id: 'sukhakarta', category: 'Aarti', title: 'Sukhakarta Dukhaharta', subtitle: 'Marathi Ganesh aarti · opening verse',
    text: 'सुखकर्ता दुःखहर्ता वार्ता विघ्नाची।\nनुरवी पुरवी प्रेम कृपा जयाची।\nसर्वांगी सुंदर उटी शेंदुराची।\nकंठी झळके माळ मुक्ताफळांची॥',
    roman: 'Sukhakarta Dukhaharta Varta Vighnachi\nNuravi Puravi Prema Krupa Jayachi\nSarvangi Sundar Uti Shendurachi\nKanthi Jhalake Mala Muktaphalanchi',
    meaning: 'Ganesha brings joy and takes away sorrow. The opening verse celebrates his loving grace and pictures him adorned in vermilion and pearls.',
  },
  {
    id: 'vaishnava', category: 'Bhajan', title: 'Vaishnava Jana To', subtitle: 'Narsinh Mehta · opening verse',
    text: 'वैष्णव जन तो तेने कहिये जे पीड़ पराई जाणे रे।\nपर दुःखे उपकार करे तोये मन अभिमान न आणे रे॥',
    roman: 'Vaishnava jana to tene kahiye je peed paraayi jaane re\nPar dukhe upakaar kare toye man abhimaan na aane re',
    meaning: 'A true devotee understands the suffering of others, helps those in distress, and stays humble.',
  },
  {
    id: 'karma', category: 'Shloka', title: 'Karmanye Vadhikaraste', subtitle: 'Bhagavad Gita 2.47',
    text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    roman: 'Karmany evadhikaras te ma phaleshu kadachana\nMa karma-phala-hetur bhur ma te sango stv akarmani',
    meaning: 'You have a right to act, while the fruits of action lie beyond your control. Let the results neither drive your actions nor draw you away from acting.',
  },
  {
    id: 'sarve', category: 'Shloka', title: 'Sarve Bhavantu Sukhinah', subtitle: 'Traditional prayer for universal well-being',
    text: 'सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।\nसर्वे भद्राणि पश्यन्तु मा कश्चिद् दुःखभाग् भवेत्॥',
    roman: 'Sarve bhavantu sukhinah, sarve santu niramayah\nSarve bhadrani pashyantu, ma kashchid duhkha-bhag bhavet',
    meaning: 'May all be happy and healthy. May everyone see what is good, and may all be free from suffering.',
  },
  {
    id: 'gayatri', category: 'Mantra', title: 'Gayatri Mantra', subtitle: 'Rig Veda 3.62.10 · traditional recitation',
    text: 'ॐ भूर्भुवः स्वः।\nतत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि।\nधियो यो नः प्रचोदयात्॥',
    roman: 'Om bhur bhuvah svah\nTat savitur varenyam bhargo devasya dhimahi\nDhiyo yo nah prachodayat',
    meaning: 'We meditate on the radiance of Savitr. May that radiance guide our understanding.',
  },
  {
    id: 'tryambakam', category: 'Mantra', title: 'Mahamrityunjaya Mantra', subtitle: 'Rig Veda 7.59.12',
    text: 'त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
    roman: 'Tryambakam yajamahe sugandhim pushtivardhanam\nUrvarukam iva bandhanan mrityor mukshiya mamritat',
    meaning: 'We honor the three-eyed one who nourishes life. May we be released from the hold of death as a ripe fruit slips from its stem.',
  },
];
