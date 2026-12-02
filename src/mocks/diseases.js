import { daysAgo } from './time'

// `hints`: words in a file name that force this result, so demo files such as "tomato-late-blight.jpg" are predictable.
// baseConfidence for Brinjal Wilt is deliberately low so the "retake photo" state is reachable.
const diseases = [
  {
    key: 'tomato-late-blight', crop: 'tomato', emoji: '🍅', severity: 'high', baseConfidence: 92,
    hints: ['late-blight', 'late_blight', 'tomato'],
    name: 'Tomato Late Blight', nameBn: 'টমেটোর লেট ব্লাইট',
    symptoms: {
      en: ['Dark, water-soaked patches on leaves that spread quickly', 'White fuzzy mold on the underside of leaves in humid weather', 'Firm brown rot on fruit'],
      bn: ['পাতায় গাঢ়, পানি-ভেজা দাগ যা দ্রুত ছড়ায়', 'আর্দ্র আবহাওয়ায় পাতার নিচে সাদা তুলার মতো ছত্রাক', 'ফলে বাদামি শক্ত পচা দাগ'],
    },
    treatment: {
      en: ['Remove infected leaves and fruit and destroy them away from the field', 'Spray a copper-based or mancozeb fungicide at the label rate, covering leaf undersides', 'Repeat every 7 days while the weather stays wet'],
      bn: ['আক্রান্ত পাতা ও ফল তুলে জমি থেকে দূরে নষ্ট করুন', 'লেবেলের মাত্রায় কপারযুক্ত বা ম্যানকোজেব ছত্রাকনাশক স্প্রে করুন, পাতার নিচের দিকেও দিন', 'আবহাওয়া ভেজা থাকলে প্রতি ৭ দিনে আবার স্প্রে করুন'],
    },
    prevention: {
      en: ['Plant resistant varieties and space rows for good airflow', 'Water at the base in the morning, never over the leaves', 'Rotate with non-tomato-family crops each season'],
      bn: ['রোগ-সহনশীল জাত লাগান এবং বাতাস চলাচলের জন্য সারির মাঝে দূরত্ব রাখুন', 'সকালে গোড়ায় সেচ দিন, পাতায় পানি দেবেন না', 'প্রতি মৌসুমে টমেটো-জাতীয় নয় এমন ফসলের সাথে ফসল পর্যায় করুন'],
    },
  },
  {
    key: 'potato-early-blight', crop: 'potato', emoji: '🥔', severity: 'moderate', baseConfidence: 87,
    hints: ['early-blight', 'early_blight', 'potato'],
    name: 'Potato Early Blight', nameBn: 'আলুর আর্লি ব্লাইট',
    symptoms: {
      en: ['Brown spots with ring patterns on older leaves', 'Yellowing around the spots, then leaves dry and drop', 'Dark, sunken spots on tubers in severe cases'],
      bn: ['পুরনো পাতায় বলয়সহ বাদামি দাগ', 'দাগের চারপাশ হলুদ হয়ে পাতা শুকিয়ে ঝরে পড়ে', 'মারাত্মক হলে আলুতে গাঢ়, দেবে যাওয়া দাগ'],
    },
    treatment: {
      en: ['Remove the worst affected leaves', 'Apply an approved fungicide such as chlorothalonil or mancozeb at the label rate', 'Add balanced fertilizer so plants stay vigorous'],
      bn: ['বেশি আক্রান্ত পাতা তুলে ফেলুন', 'ক্লোরোথালোনিল বা ম্যানকোজেবের মতো অনুমোদিত ছত্রাকনাশক লেবেলের মাত্রায় স্প্রে করুন', 'গাছ সবল রাখতে সুষম সার দিন'],
    },
    prevention: {
      en: ['Use disease-free seed tubers', 'Rotate potatoes with cereals for at least two seasons', 'Clear crop residue after harvest'],
      bn: ['রোগমুক্ত বীজ আলু ব্যবহার করুন', 'অন্তত দুই মৌসুম ধান বা গমজাতীয় ফসলের সাথে ফসল পর্যায় করুন', 'ফসল তোলার পর অবশিষ্টাংশ পরিষ্কার করুন'],
    },
  },
  {
    key: 'rice-blast', crop: 'rice', emoji: '🌾', severity: 'high', baseConfidence: 78,
    hints: ['blast', 'rice'],
    name: 'Rice Blast', nameBn: 'ধানের ব্লাস্ট',
    symptoms: {
      en: ['Diamond-shaped spots with grey centers and brown edges on leaves', 'Neck of the panicle turns dark and breaks', 'Empty or partly filled grains'],
      bn: ['পাতায় ধূসর কেন্দ্র ও বাদামি কিনারার রম্বস আকৃতির দাগ', 'ধানের শীষের গোড়া কালচে হয়ে ভেঙে যায়', 'ধান চিটা বা আংশিক পুষ্ট হয়'],
    },
    treatment: {
      en: ['Drain excess water and avoid late nitrogen top dressing', 'Spray tricyclazole or another approved blast fungicide at the label rate', 'Check the field again after 7 days and spray again if new spots appear'],
      bn: ['জমির বাড়তি পানি বের করুন এবং দেরিতে ইউরিয়া প্রয়োগ এড়িয়ে চলুন', 'ট্রাইসাইক্লাজল বা অন্য অনুমোদিত ব্লাস্ট ছত্রাকনাশক লেবেলের মাত্রায় স্প্রে করুন', '৭ দিন পর জমি আবার দেখুন, নতুন দাগ থাকলে আবার স্প্রে করুন'],
    },
    prevention: {
      en: ['Grow blast-tolerant varieties', 'Apply recommended nitrogen in split doses', 'Use clean, treated seed'],
      bn: ['ব্লাস্ট-সহনশীল জাত চাষ করুন', 'সুপারিশকৃত মাত্রায় নাইট্রোজেন সার কয়েক কিস্তিতে দিন', 'পরিষ্কার ও শোধিত বীজ ব্যবহার করুন'],
    },
  },
  {
    key: 'brinjal-wilt', crop: 'brinjal', emoji: '🍆', severity: 'high', baseConfidence: 56,
    hints: ['wilt', 'brinjal'],
    name: 'Brinjal Wilt', nameBn: 'বেগুনের ঢলে পড়া রোগ',
    symptoms: {
      en: ['Plants wilt in the afternoon and recover at night at first', 'Leaves turn yellow and hang down', 'Cut stems show brown streaks inside'],
      bn: ['শুরুতে দুপুরে গাছ নেতিয়ে পড়ে, রাতে সেরে ওঠে', 'পাতা হলুদ হয়ে ঝুলে পড়ে', 'কাটা কাণ্ডের ভেতরে বাদামি দাগ দেখা যায়'],
    },
    treatment: {
      en: ['Uproot wilted plants with their roots and destroy them', 'Do not carry soil or water from the affected patch to healthy rows', 'Ask your local agriculture officer about a bio-agent or copper drench for nearby plants'],
      bn: ['নেতিয়ে পড়া গাছ শিকড়সহ তুলে নষ্ট করুন', 'আক্রান্ত অংশের মাটি বা পানি সুস্থ সারিতে নেবেন না', 'আশপাশের গাছে জৈব নিয়ামক বা কপার-জাতীয় ওষুধের জন্য স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন'],
    },
    prevention: {
      en: ['Use resistant varieties or grafted seedlings', 'Rotate with rice or other non-host crops for 2-3 years', 'Improve drainage and avoid waterlogging'],
      bn: ['রোগ-প্রতিরোধী জাত বা গ্রাফটেড চারা ব্যবহার করুন', '২-৩ বছর ধান বা অন্য অ-পোষক ফসলের সাথে ফসল পর্যায় করুন', 'পানি নিষ্কাশন ভালো রাখুন, জলাবদ্ধতা এড়ান'],
    },
  },
  {
    key: 'healthy', crop: 'any', emoji: '🌿', severity: 'none', baseConfidence: 95,
    hints: ['healthy'],
    name: 'Healthy Leaf', nameBn: 'সুস্থ পাতা',
    symptoms: {
      en: ['Leaves are evenly green and firm', 'No spots, mold or curling', 'Steady, normal growth'],
      bn: ['পাতা সমানভাবে সবুজ ও সতেজ', 'কোনো দাগ, ছত্রাক বা কুঁকড়ে যাওয়া নেই', 'বৃদ্ধি স্বাভাবিক ও স্থির'],
    },
    treatment: {
      en: ['No treatment needed', 'Keep your regular watering and feeding schedule', 'Check the leaves again in a few days'],
      bn: ['কোনো চিকিৎসার দরকার নেই', 'নিয়মিত সেচ ও সার দেওয়া চালিয়ে যান', 'কয়েক দিন পর আবার পাতা দেখুন'],
    },
    prevention: {
      en: ['Scout the field twice a week', 'Keep tools and hands clean when moving between plots', 'Remove weeds that can shelter pests'],
      bn: ['সপ্তাহে দুইবার জমি পরিদর্শন করুন', 'এক জমি থেকে অন্য জমিতে যাওয়ার সময় যন্ত্রপাতি ও হাত পরিষ্কার রাখুন', 'পোকামাকড়ের আশ্রয় হতে পারে এমন আগাছা সরান'],
    },
  },
]

export const seedScans = [
  { id: 's1', key: 'potato-early-blight', name: 'Potato Early Blight', nameBn: 'আলুর আর্লি ব্লাইট', emoji: '🥔', confidence: 87, severity: 'moderate', scannedAt: daysAgo(3), thumb: null, farmerId: 'f1' },
  { id: 's2', key: 'healthy', name: 'Healthy Leaf', nameBn: 'সুস্থ পাতা', emoji: '🌿', confidence: 96, severity: 'none', scannedAt: daysAgo(6), thumb: null, farmerId: 'f1' },
]

export default diseases
