import { LanguageCode } from '@/types/caresync';

export interface AiAssistantConfig {
  /**
   * Set to a secure backend proxy endpoint (never put API keys in frontend code).
   */
  backendEndpoint?: string;
}

type IntentId =
  | 'dizzy'
  | 'urgent'
  | 'missed_med'
  | 'hydration_sleep'
  | 'family_help'
  | 'greeting'
  | 'fallback';

const INTENT_PATTERNS: { intent: IntentId; keywords: string[] }[] = [
  {
    intent: 'urgent',
    keywords: [
      'chest pain',
      'cannot breathe',
      "can't breathe",
      'breathing',
      'faint',
      'heart attack',
      'stroke',
      'bleeding',
      'severe pain',
      'நெஞ்சு வலி',
      'மூச்சு',
      'सीने में दर्द',
      'सांस',
      'ఛాతీ నొప్పి',
      'ఊపిరి',
      'നെഞ്ചുവേദന',
      'ശ്വാസം',
      'ಎದೆ ನೋವು',
      'ಉಸಿರು',
    ],
  },
  {
    intent: 'dizzy',
    keywords: [
      'dizzy',
      'dizziness',
      'lightheaded',
      'spinning',
      'weak',
      'தலை சுற்ற',
      'மயக்கம்',
      'चक्कर',
      'कमजोरी',
      'తల తిరుగు',
      'నీరసం',
      'തലകറക്കം',
      'ക്ഷീണം',
      'ತಲೆ ಸುತ್ತು',
      'ತಲೆಸುತ್ತು',
    ],
  },
  {
    intent: 'missed_med',
    keywords: [
      'missed',
      'forgot',
      'medicine',
      'tablet',
      'pill',
      'dose',
      'மருந்து',
      'மாத்திரை',
      'மறந்து',
      'दवा',
      'गोली',
      'छूट',
      'भूल',
      'మందు',
      'మాత్ర',
      'మిస్',
      'മരുന്ന്',
      'ഗുളിക',
      'വിട്ടുപോയി',
      'ಔಷಧಿ',
      'ಮಾತ್ರೆ',
      'ತಪ್ಪಿ',
    ],
  },
  {
    intent: 'hydration_sleep',
    keywords: [
      'water',
      'sleep',
      'tired',
      'rest',
      'hydrate',
      'தண்ணீர்',
      'தூக்க',
      'நீர்',
      'पानी',
      'नींद',
      'सोने',
      'నీరు',
      'నిద్ర',
      'വെള്ളം',
      'ഉറക്ക',
      'ನೀರು',
      'ನಿದ್ರೆ',
    ],
  },
  {
    intent: 'family_help',
    keywords: [
      'family',
      'caregiver',
      'son',
      'daughter',
      'sos',
      'call',
      'reach',
      'help',
      'குடும்ப',
      'உதவி',
      'அழை',
      'परिवार',
      'मदद',
      'कॉल',
      'కుటుంబ',
      'సహాయం',
      'కాల్',
      'കുടുംബ',
      'സഹായം',
      'വിളിക്ക',
      'ಕುಟುಂಬ',
      'ಸಹಾಯ',
      'ಕರೆ',
    ],
  },
  {
    intent: 'greeting',
    keywords: [
      'hello',
      'hi',
      'namaste',
      'vanakkam',
      'good morning',
      'good evening',
      'வணக்கம்',
      'नमस्ते',
      'నమస్కారం',
      'നമസ്കാരം',
      'ನಮಸ್ಕಾರ',
    ],
  },
];

const LOCALIZED_REPLIES: Record<LanguageCode, Record<IntentId, string>> = {
  en: {
    urgent:
      'If you have chest pain, trouble breathing, or severe symptoms, please tap the red SOS button on your Home screen right away and contact local emergency services (112 / 108 / 911) or your doctor immediately.',
    dizzy:
      "I'm sorry you're feeling unwell. Please sit or lie down somewhere safe, drink a little water if comfortable, and contact your caregiver. If you feel severely unwell or have emergency symptoms, contact local emergency services.",
    missed_med:
      'Please do not take a double dose without checking first. Open "My Medicines" to check your schedule, and call your doctor, pharmacist, or family caregiver for advice on what to do next.',
    hydration_sleep:
      'Sipping small amounts of water throughout the day, keeping a regular bedtime, and avoiding heavy meals right before sleep can support comfort. Speak with your doctor if you have fluid restrictions or ongoing sleep trouble.',
    family_help:
      'To reach your family quickly, tap "My Family" on the Home screen to call a connected caregiver, or tap the big red SOS button at the top of the Home screen if you need urgent help.',
    greeting:
      'Hello! I am here with you. You can ask me about daily wellness tips, checking your medicine reminders, or reaching your family. How can I help today?',
    fallback:
      'Thank you for sharing. I can offer general wellness guidance and help you navigate CareSync, but I cannot diagnose conditions or advise on medicine doses. Please reach out to your caregiver or doctor for personal medical advice.',
  },
  ta: {
    urgent:
      'நெஞ்சு வலி, மூச்சுத் திணறல் அல்லது கடுமையான அறிகுறிகள் இருந்தால், உடனே முகப்புத் திரையில் உள்ள சிவப்பு SOS பொத்தானை அழுத்தி உள்ளூர் அவசர சேவையை (112 / 108) அல்லது மருத்துவரைத் தொடர்பு கொள்ளவும்.',
    dizzy:
      'உங்களுக்கு நலமில்லாமல் இருப்பதற்கு வருந்துகிறேன். தயவுசெய்து பாதுகாப்பான இடத்தில் உட்காரவும், வசதியென்றால் சிறிது தண்ணீர் குடித்து உங்கள் பராமரிப்பாளரைத் தொடர்பு கொள்ளவும். கடுமையாக இருந்தால் அவசர சேவையை அழைக்கவும்.',
    missed_med:
      'மருத்துவர் ஆலோசனையின்றி இரண்டு மடங்கு மருந்து எடுக்க வேண்டாம். "என் மருந்துகள்" பகுதியில் நேரத்தைச் சரிபார்த்து, உங்கள் மருத்துவர் அல்லது குடும்பப் பராமரிப்பாளரிடம் கேளுங்கள்.',
    hydration_sleep:
      'நாள் முழுவதும் சிறிது சிறிதாகத் தண்ணீர் குடிப்பதும், ஒரே நேரத்தில் உறங்கச் செல்வதும் நலம் தரும். உங்களுக்கு நீர் கட்டுப்பாடு அல்லது தூக்கப் பிரச்சனை இருந்தால் மருத்துவரிடம் ஆலோசிக்கவும்.',
    family_help:
      'உங்கள் குடும்பத்தை விரைவில் தொடர்பு கொள்ள முகப்புத் திரையில் "என் குடும்பம்" என்பதைத் தட்டவும், அல்லது அவசர உதவிக்கு மேலே உள்ள பெரிய சிவப்பு SOS பொத்தானை அழுத்தவும்.',
    greeting:
      'வணக்கம்! உங்களுக்கு உதவ நான் இங்கே இருக்கிறேன். தினசரி நலக் குறிப்புகள், மருந்து நினைவூட்டல் அல்லது குடும்பத்தைத் தொடர்பு கொள்ளுதல் பற்றி கேட்கலாம்.',
    fallback:
      'பகிர்ந்ததற்கு நன்றி. நான் பொதுவான நலத் தகவல்களையும் CareSync வழிமுறைகளையும் மட்டுமே வழங்க முடியும்; நோய் கண்டறியவோ மருந்து அளவை மாற்றவோ முடியாது. மருத்துவ ஆலோசனைக்கு உங்கள் மருத்துவர் அல்லது பராமரிப்பாளரை அணுகவும்.',
  },
  hi: {
    urgent:
      'यदि आपको सीने में दर्द, सांस लेने में तकलीफ या गंभीर लक्षण हैं, तो कृपया तुरंत होम स्क्रीन पर लाल SOS बटन दबाएं और स्थानीय आपातकालीन सेवा (112 / 108) या डॉक्टर से संपर्क करें।',
    dizzy:
      'सुनकर दुख हुआ कि आप ठीक महसूस नहीं कर रहे हैं। कृपया किसी सुरक्षित जगह बैठ जाएं, आरामदायक हो तो थोड़ा पानी पिएं और अपने देखभालकर्ता से संपर्क करें। यदि तबीयत ज़्यादा खराब लगे तो तुरंत आपातकालीन सेवाओं को कॉल करें।',
    missed_med:
      'कृपया बिना पूछे दोहरी खुराक न लें। अपना समय देखने के लिए "मेरी दवाएं" खोलें और अगले कदम के लिए अपने डॉक्टर, फार्मासिस्ट या परिवार के देखभालकर्ता से बात करें।',
    hydration_sleep:
      'दिन भर थोड़ा-थोड़ा पानी पीना, नियमित समय पर सोना और सोने से ठीक पहले भारी भोजन से बचना आरामदायक हो सकता है। यदि आपको डॉक्टर ने पानी सीमित रखने को कहा है या नींद की समस्या है, तो डॉक्टर से सलाह लें।',
    family_help:
      'अपने परिवार से जल्दी बात करने के लिए होम स्क्रीन पर "मेरा परिवार" दबाएं, या तुरंत मदद के लिए ऊपर दिए गए बड़े लाल SOS बटन को दबाएं।',
    greeting:
      'नमस्ते! मैं आपकी मदद के लिए यहाँ हूँ। आप मुझसे सामान्य स्वास्थ्य सुझाव, दवा समय या परिवार से संपर्क करने के बारे में पूछ सकते हैं।',
    fallback:
      'साझा करने के लिए धन्यवाद। मैं केवल सामान्य जानकारी और CareSync सहायता दे सकता हूँ, बीमारी का निदान या दवा की खुराक तय नहीं कर सकता। व्यक्तिगत चिकित्सा सलाह के लिए डॉक्टर या देखभालकर्ता से संपर्क करें।',
  },
  te: {
    urgent:
      'మీకు ఛాతీ నొప్పి, శ్వాస తీసుకోవడంలో ఇబ్బంది లేదా తీవ్రమైన లక్షణాలు ఉంటే, వెంటనే హోమ్ స్క్రీన్‌పై ఉన్న ఎరుపు SOS బటన్‌ను నొక్కి 112 / 108 లేదా మీ వైద్యుడిని సంప్రదించండి.',
    dizzy:
      'మీకు నలతగా ఉన్నందుకు చింతిస్తున్నాను. దయచేసి సురక్షితమైన చోట కూర్చోండి, వీలైతే కొద్దిగా నీరు తాగి మీ సంరక్షకుని సంప్రదించండి. పరిస్థితి తీవ్రంగా ఉంటే అత్యవసర సేవలకు కాల్ చేయండి.',
    missed_med:
      'వైద్యుని సలహా లేకుండా రెండు మోతాదులు ఒకేసారి వేసుకోవద్దు. సమయం చూడటానికి "నా మందులు" తెరిచి, తదుపరి సూచన కోసం మీ డాక్టర్ లేదా కుటుంబ సంరక్షకుని అడగండి.',
    hydration_sleep:
      'రోజంతా కొద్దికొద్దిగా నీరు తాగడం, ప్రతిరోజూ ఒకే సమయానికి నిద్రపోవడం ఆరోగ్యానికి మంచిది. మీకు నీటి పరిమితి లేదా నిద్ర సమస్య ఉంటే వైద్యుడిని సంప్రదించండి.',
    family_help:
      'మీ కుటుంబాన్ని త్వరగా చేరుకోవడానికి హోమ్ స్క్రీన్‌పై "నా కుటుంబం" నొక్కండి, లేదా అత్యవసర సహాయం కోసం పైన ఉన్న పెద్ద ఎరుపు SOS బటన్‌ను నొక్కండి.',
    greeting:
      'నమస్కారం! నేను మీతో ఉన్నాను. రోజువారీ ఆరోగ్య సూచనలు, మందుల సమయం లేదా కుటుంబాన్ని సంప్రదించడం గురించి నన్ను అడగవచ్చు.',
    fallback:
      'తెలియజేసినందుకు ధన్యవాదాలు. నేను సాధారణ ఆరోగ్య సమాచారం మరియు CareSync సహాయం మాత్రమే అందించగలను; వ్యాధులను నిర్ధారించలేను లేదా మందుల మోతాదు సూచించలేను. వ్యక్తిగత వైద్య సలహా కోసం డాక్టర్‌ను సంప్రదించండి.',
  },
  ml: {
    urgent:
      'നെഞ്ചുവേദന, ശ്വാസതടസ്സം, അല്ലെങ്കിൽ ഗുരുതരമായ ലക്ഷണങ്ങൾ ഉണ്ടെങ്കിൽ, ഉടൻ തന്നെ ഹോം സ്ക്രീനിലെ ചുവന്ന SOS ബട്ടൺ അമർത്തി 112 / 108 അല്ലെങ്കിൽ ഡോക്ടറെ ബന്ധപ്പെടുക.',
    dizzy:
      'നിങ്ങൾക്ക് സുഖമില്ലെന്ന് കേട്ടതിൽ വിഷമമുണ്ട്. ദയവായി സുരക്ഷിതമായ ഒരിടത്ത് ഇരിക്കുക, സൗകര്യമെങ്കിൽ അല്പം വെള്ളം കുടിച്ച് നിങ്ങളുടെ പരിചാരകനെ ബന്ധപ്പെടുക. കഠിനമായ ബുദ്ധിമുട്ടുണ്ടെങ്കിൽ അടിയന്തര സേവനങ്ങളെ വിളിക്കുക.',
    missed_med:
      'ചോദിക്കാതെ ഇരട്ടി ഡോസ് കഴിക്കരുത്. സമയം പരിശോധിക്കാൻ "എന്റെ മരുന്നുകൾ" തുറക്കുക, അടുത്തതായി എന്തുചെയ്യണമെന്ന് നിങ്ങളുടെ ഡോക്ടറോടോ കുടുംബാംഗങ്ങളോടോ ചോദിക്കുക.',
    hydration_sleep:
      'പകൽ സമയത്ത് കുറേശ്ശെ വെള്ളം കുടിക്കുന്നതും കൃത്യസമയത്ത് ഉറങ്ങുന്നതും നല്ലതാണ്. നിങ്ങൾക്ക് ദ്രാവക നിയന്ത്രണമോ ഉറക്കക്കുറവോ ഉണ്ടെങ്കിൽ ഡോക്ടറുമായി സംസാരിക്കുക.',
    family_help:
      'കുടുംബത്തെ വേഗം ബന്ധപ്പെടാൻ ഹോം സ്ക്രീനിലെ "എന്റെ കുടുംബം" ടാപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ അടിയന്തര സഹായത്തിന് മുകളിലുള്ള വലിയ ചുവന്ന SOS ബട്ടൺ അമർത്തുക.',
    greeting:
      'നമസ്കാരം! ഞാൻ സഹായത്തിനായി ഇവിടെയുണ്ട്. ദൈനംദിന ആരോഗ്യ നിർദ്ദേശങ്ങൾ, മരുന്ന് സമയം, അല്ലെങ്കിൽ കുടുംബത്തെ ബന്ധപ്പെടൽ എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.',
    fallback:
      'പങ്കുവെച്ചതിന് നന്ദി. എനിക്ക് പൊതുവായ വിവരങ്ങളും CareSync സഹായവും മാത്രമേ നൽകാൻ കഴിയൂ; രോഗനിർണയമോ മരുന്ന് നിർദ്ദേശമോ നൽകാനാവില്ല. വൈദ്യോപദേശത്തിനായി ഡോക്ടറെയോ പരിചാരകനെയോ സമീപിക്കുക.',
  },
  kn: {
    urgent:
      'ನಿಮಗೆ ಎದೆ ನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ತೀವ್ರ ಲಕ್ಷಣಗಳಿದ್ದರೆ, ತಕ್ಷಣ ಹೋಮ್ ಪರದೆಯಲ್ಲಿರುವ ಕೆಂಪು SOS ಬಟನ್ ಒತ್ತಿ 112 / 108 ಅಥವಾ ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    dizzy:
      'ನಿಮಗೆ ಆರೋಗ್ಯ ಸರಿ ಇಲ್ಲದಿರುವುದಕ್ಕೆ ವಿಷಾದಿಸುತ್ತೇನೆ. ದಯವಿಟ್ಟು ಸುರಕ್ಷಿತ ಸ್ಥಳದಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಿ, ಸಾಧ್ಯವಾದರೆ ಸ್ವಲ್ಪ ನೀರು ಕುಡಿದು ನಿಮ್ಮ ಆರೈಕೆದಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ. ತೀವ್ರ ಅಸ್ವಸ್ಥತೆಯಿದ್ದರೆ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ.',
    missed_med:
      'ಕೇಳದೆ ಎರಡು ಡೋಸ್ ಒಟ್ಟಿಗೆ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ವೇಳಾಪಟ್ಟಿ ನೋಡಲು "ನನ್ನ ಔಷಧಿಗಳು" ತೆರೆಯಿರಿ ಮತ್ತು ಮುಂದೇನು ಮಾಡಬೇಕೆಂದು ನಿಮ್ಮ ವೈದ್ಯರು ಅಥವಾ ಕುಟುಂಬದವರನ್ನು ಕೇಳಿ.',
    hydration_sleep:
      'ದಿನವಿಡೀ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ನೀರು ಕುಡಿಯುವುದು ಮತ್ತು ನಿಯಮಿತ ಸಮಯದಲ್ಲಿ ಮಲಗುವುದು ಆರಾಮದಾಯಕವಾಗಿರಬಹುದು. ನಿಮಗೆ ದ್ರವ ಮಿತಿ ಅಥವಾ ನಿದ್ರೆಯ ಸಮಸ್ಯೆ ಇದ್ದರೆ ವೈದ್ಯರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    family_help:
      'ನಿಮ್ಮ ಕುಟುಂಬವನ್ನು ಬೇಗ ಸಂಪರ್ಕಿಸಲು ಹೋಮ್ ಪರದೆಯಲ್ಲಿ "ನನ್ನ ಕುಟುಂಬ" ಒತ್ತಿರಿ, ಅಥವಾ ತುರ್ತು ಸಹಾಯಕ್ಕಾಗಿ ಮೇಲಿರುವ ದೊಡ್ಡ ಕೆಂಪು SOS ಬಟನ್ ಒತ್ತಿರಿ.',
    greeting:
      'ನಮಸ್ಕಾರ! ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇನೆ. ದೈನಂದಿನ ಆರೋಗ್ಯ ಸಲಹೆಗಳು, ಔಷಧಿ ವೇಳಾಪಟ್ಟಿ ಅಥವಾ ಕುಟುಂಬವನ್ನು ಸಂಪರ್ಕಿಸುವ ಬಗ್ಗೆ ಕೇಳಬಹುದು.',
    fallback:
      'ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ನಾನು ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿ ಮತ್ತು CareSync ಸಹಾಯವನ್ನು ಮಾತ್ರ ನೀಡಬಲ್ಲೆ; ರೋಗನಿರ್ಣಯ ಮಾಡಲು ಅಥವಾ ಔಷಧಿ ಪ್ರಮಾಣ ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ವೈದ್ಯಕೀಯ ಸಲಹೆಗಾಗಿ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
  },
};

function detectIntent(input: string): IntentId {
  const normalized = input.trim().toLowerCase();
  for (const group of INTENT_PATTERNS) {
    if (group.keywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
      return group.intent;
    }
  }
  return 'fallback';
}

export async function askCareSyncAssistant(
  prompt: string,
  language: LanguageCode,
  config?: AiAssistantConfig
): Promise<string> {
  // Architecture ready for secure backend AI endpoint (never store API keys in browser code)
  if (config?.backendEndpoint) {
    const response = await fetch(config.backendEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, language }),
    });
    if (response.ok) {
      const data = (await response.json()) as { reply?: string };
      if (data.reply) return data.reply;
    }
  }

  // Safe multilingual demo response
  await new Promise((resolve) => setTimeout(resolve, 350));
  const intent = detectIntent(prompt);
  return LOCALIZED_REPLIES[language]?.[intent] ?? LOCALIZED_REPLIES.en[intent];
}
