/* =========================================================
   Ortho Lipi v2.9 Final — Studio-Grade 100% Offline i18n Engine
   • Zero External API • 1ms Instant BN <-> EN Switching
   • 1855+ Curated Natural English Translations (All 19 Modules)
   • Boundary-Safe Matcher (Zero Corrupted Hybrid Words)
   • Proper English Singular/Plural Grammar (1 day vs 2 days)
   • Native Date/Month + Modal/Toast/Confirm + Canvas PNG Hooks
   • Clean Phonetic Name Transliterator (Only Real User/Member Names)
   ========================================================= */
window.App = window.App || {};

(function () {
  const S = () => App.State;
  const U = () => App.Utils;
  const DB = () => App.DB;

  const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

  function toEnDigits(str) {
    return String(str || '').replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
  }

  function normNFC(str) {
    return String(str || '').normalize('NFC');
  }

  /* Matches Bengali letters & digits (excludes ৳ currency symbol \u09F3) */
  function hasBangla(str) {
    return /[\u0980-\u09F2\u09F4-\u09FF]/.test(String(str || ''));
  }

  function plural(n, singular, pluralWord) {
    return Number(n) === 1 ? `${n} ${singular}` : `${n} ${pluralWord}`;
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /* =======================================================
     1. PHONETIC NAME TRANSLITERATOR (REAL NAMES ONLY)
     ======================================================= */
  const BN_VOWELS = {
    'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u',
    'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou'
  };
  const BN_CONSONANTS = {
    'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
    'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n',
    'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
    'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
    'প': 'p', 'ফ': 'f', 'ব': 'b', 'ভ': 'v', 'ম': 'm',
    'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
    'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': ''
  };
  const BN_KARS = {
    'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u',
    'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou'
  };

  const GENERIC_NON_NAMES = new Set([
    'ব্যবহারকারী', 'আমার মেস', 'ব্যক্তিগত হিসাব', 'ব্যক্তিগত', 'ম্যানেজার',
    'শিক্ষক', 'সদস্য', 'স্টুডেন্ট', 'শিক্ষার্থী', 'অর্থলিপি', 'অজানা',
    'নগদ টাকা', 'বিকাশ', 'নগদ', 'ব্যাংক', 'রকেট', 'উপায়', 'আমি',
    'আমার ব্যক্তিগত হিসাব খাতা', 'হোম টিউশন', 'ব্যাচ স্টুডেন্ট'
  ].map(normNFC));

  function transliterateWord(word) {
    if (!hasBangla(word)) return word;
    const chars = Array.from(normNFC(word));
    let out = '';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const prev = chars[i - 1] || '';
      const next = chars[i + 1] || '';
      const next2 = chars[i + 2] || '';
      if (ch === 'ক' && next === '্' && next2 === 'ষ') {
        out += i === 0 ? 'kh' : 'kkh'; i += 2;
        if (chars[i + 1] && BN_KARS[chars[i + 1]]) out += BN_KARS[chars[++i]];
        continue;
      }
      if (ch === 'জ' && next === '্' && next2 === 'ঞ') {
        out += 'gg'; i += 2;
        if (chars[i + 1] && BN_KARS[chars[i + 1]]) out += BN_KARS[chars[++i]];
        continue;
      }
      if (BN_VOWELS[ch] !== undefined) { out += BN_VOWELS[ch]; continue; }
      if (BN_CONSONANTS[ch] !== undefined) {
        out += BN_CONSONANTS[ch];
        if (next === '্') {
          if (next2 === 'য') {
            out += 'y'; i += 2;
            if (chars[i + 1] && BN_KARS[chars[i + 1]]) out += BN_KARS[chars[++i]];
          } else i += 1;
          continue;
        }
        if (BN_KARS[next] !== undefined) { out += BN_KARS[next]; i += 1; continue; }
        const isLast = i === chars.length - 1;
        const isSpecialEnd = ch === 'ৎ' || ch === 'ং' || ch === 'ঃ' || ch === 'ঁ';
        if (!isLast && !isSpecialEnd && BN_CONSONANTS[next] !== undefined) {
          const prevWasKar = BN_KARS[prev] !== undefined;
          const nextHasKar = BN_KARS[next2] !== undefined || next2 === '্';
          if (i === 0 || (!prevWasKar && !nextHasKar)) out += 'o';
        }
        continue;
      }
      if (BN_KARS[ch] !== undefined) out += BN_KARS[ch];
      else if (ch !== '্') out += ch;
    }
    return out ? out.charAt(0).toUpperCase() + out.slice(1) : word;
  }

  function transliterateBnName(fullName) {
    return normNFC(fullName)
      .split(/(\s+|-)/)
      .map((part) => (hasBangla(part) ? transliterateWord(part) : part))
      .join('');
  }

  /* =======================================================
     2. CURATED EXACT DICTIONARY (ALL 19 MODULES — NFC CLEAN)
     ======================================================= */
  const EXACT_DICT = {
  "অর্থলিপি": "Ortho Lipi",
  "স্মার্ট ব্যক্তিগত আয়-ব্যয় ও হিসাব খাতা": "Smart Personal Finance & Ledger",
  "অফলাইন ব্যক্তিগত হিসাব ব্যবস্থাপক": "Offline Personal Finance Manager",
  "আমার ব্যক্তিগত হিসাব খাতা": "My Personal Finance Ledger",
  "স্মার্ট ফিন্যান্স ও লাইফস্টাইল": "Smart Finance & Lifestyle",
  "মেইন ব্যালেন্স সমন্বয় করবেন?": "Adjust Main Balance?",
  "পূর্বের পরিশোধ ব্যালেন্স থেকে ফেরত নেবেন?": "Reverse Previous Settlement from Balance?",
  "রুমের আসবাবপত্র": "Room Furniture",
  "ফিল্টার/বাল্ব": "Filter/Bulb",
  "ফিল্টার/বাল্ব মেরামত": "Filter/Bulb Repair",
  "ক্লিনিং সামগ্রী": "Cleaning Supplies",
  "সক্রিয় (৭ দিন)": "Active (7 days)",
  "রিমাইন্ডার": "Reminder",
  "নতুন হিসাব যোগ করুন": "Add Transaction",
  "বিল / আসবাবের নাম": "Bill / Furniture Name",
  "মেমো/ভাউচার ছবি": "Receipt / Memo Photo",
  "বর্তমান হিসাব স্ট্রিক": "Current Logging Streak",
  "মোট খরচ হয়েছে": "Total Spending Days",
  "বর্তমান মোট ব্যালেন্স": "Current Total Balance",
  "সেভ (PNG)": "Save (PNG)",
  "স্টোরিতে শেয়ার": "Share to Story",
  "নিট ব্যালেন্স": "Net Balance",
  "খরচ বণ্টন": "Expense Breakdown",
  "খাতভিত্তিক বিস্তারিত": "Category Details",
  "ডিফল্ট ওয়ালেট": "Default Wallet",
  "অফলাইন সুইচ": "Offline Switch",
  "গাইড": "Guide",
  "মুদ্রা": "Currency",
  "কিস্তি": "Installment",
  "পাওনা আদায়": "Due Received",
  "দেনা পরিশোধ": "Debt Paid",
  "নোটিশ পাঠান": "Send Notice",
  "কল": "Call",
  "সর্বশেষ সক্রিয়": "Last Active",
  "অফলাইন সুরক্ষা, ক্লাউড সিঙ্ক ও Google Drive নীতিমালা": "Offline privacy, Cloud Sync & Google Drive policy",
  "ব্যক্তিগত হিসাব": "Personal Account",
  "ব্যবহারকারী": "User",
  "হোম": "Home",
  "হিসাব": "Records",
  "রিপোর্ট": "Reports",
  "টুলস": "Tools",
  "সেটিংস": "Settings",
  "দৈনন্দিন আয় ও ব্যয়": "Daily Income & Expenses",
  "অর্থলিপি (OrthoLipi) — আর্থিক রিপোর্ট": "Ortho Lipi — Financial Report",
  "অর্থলিপি (Ortho Lipi) — সম্পূর্ণ হিসাব ব্যাকআপ": "Ortho Lipi — Complete Ledger Backup",
  "অর্থলিপি (Ortho Lipi) — স্মার্ট অফলাইন হিসাব খাতা": "Ortho Lipi — Smart Offline Finance Ledger",
  "v2.9 Final • ১০০% অফলাইন ও বিজ্ঞাপনমুক্ত": "v2.9 Final • 100% Offline & Ad-Free",
  "— অর্থলিপি অ্যাপ": "— Ortho Lipi App",
  "সব": "All",
  "সবাই": "All",
  "সবাই ✓": "All ✓",
  "কেউ না": "None",
  "ব্যয়": "Expense",
  "আয়": "Income",
  "↓ আয়": "↓ Income",
  "↑ ব্যয়": "↑ Expense",
  "⬇ আয়": "⬇ Income",
  "⬆ ব্যয়": "⬆ Expense",
  "⬇ এই মাসের আয়": "⬇ This Month's Income",
  "⬆ এই মাসের ব্যয়": "⬆ This Month's Expense",
  "• অবশিষ্ট": "• Balance",
  "● অবশিষ্ট": "● Balance",
  "ট্রান্সফার": "Transfer",
  "ট্রান্সফার করুন": "Transfer",
  "অবশিষ্ট": "Balance",
  "মোট": "Total",
  "সর্বমোট": "Grand Total",
  "আজ": "Today",
  "আজই": "Today",
  "গতকাল": "Yesterday",
  "ফিল্টার": "Filter",
  "ক্যালেন্ডার": "Calendar",
  "#ট্যাগ": "#Tags",
  "ট্যাগ": "Tag",
  "রিপিট": "Repeat",
  "মাসিক": "Monthly",
  "বাৎসরিক": "Yearly",
  "কাস্টম": "Custom",
  "সেভ করুন": "Save",
  "সেভ হয়েছে": "Saved",
  "আপডেট করুন": "Update",
  "আপডেট": "Update",
  "আপডেট নিন": "Get Update",
  "বাতিল": "Cancel",
  "মুছুন": "Delete",
  "মুছুন ✕": "Delete ✕",
  "ডিলিট": "Delete",
  "মুছে ফেলবেন?": "Delete this item?",
  "কপি": "Copy",
  "এডিট": "Edit",
  "+ এডিট": "+ Edit",
  "+ নতুন": "+ New",
  "+ যোগ": "+ Add",
  "ফিরুন": "Back",
  "‹ ফিরুন": "‹ Back",
  "‹ পেছনে": "‹ Back",
  "ফিরে যান": "Go Back",
  "পেছনে যান": "Go Back",
  "বন্ধ": "OFF",
  "অফ": "OFF",
  "বন্ধ করুন": "Close",
  "চালু": "ON",
  "চালু আছে": "Enabled",
  "বন্ধ আছে": "Disabled",
  "খুলুন": "Open",
  "খুলুন ›": "Open ›",
  "দেখুন": "View",
  "অপশন ›": "Options ›",
  "পরিবর্তন ▾": "Switch ▾",
  "বুঝেছি": "Got It",
  "হ্যাঁ, নিশ্চিত": "Yes, Confirm",
  "নিশ্চিত করুন": "Confirm",
  "কনফার্ম": "Confirm",
  "ফিরিয়ে আনুন": "Undo",
  "রিফ্রেশ": "Refresh",
  "রিলোড করুন": "Reload",
  "ক্যাশ রিপেয়ার": "Repair Cache",
  "ক্যাশ রিপেয়ার ও রিলোড": "Repair Cache & Reload",
  "ছোট": "Small",
  "মাঝারি": "Medium",
  "বড়": "Large",
  "বিস্তারিত": "Details",
  "বিস্তারিত দেখুন": "View Details",
  "বিস্তারিত লিখুন": "Write details",
  "সব দেখুন": "View All",
  "সব হিসাব": "All Records",
  "সব লেনদেন": "All Transactions",
  "শুধু আয়": "Income Only",
  "শুধু ব্যয়": "Expense Only",
  "সব টাস্ক": "All Tasks",
  "সব বিল": "All Bills",
  "ম্যানেজ করুন": "Manage",
  "উইজেট সাজান": "Widgets",
  "উইজেট চালু করুন": "Enable Widgets",
  "সেট করুন": "Set",
  "সেট": "Set",
  "লিমিট এডিট": "Edit Limit",
  "পরিশোধ": "Pay",
  "পরিশোধিত": "Paid",
  "পরিশোধিত ✓": "Paid ✓",
  "পুনরায় চালু": "Reopen",
  "শেয়ার করুন": "Share",
  "অ্যাপে শেয়ার": "Share via App",
  "ছবি সেভ (PNG)": "Save Image (PNG)",
  "🖼️ ছবি সেভ (PNG)": "🖼️ Save Image (PNG)",
  "🖼️ সেভ (PNG)": "🖼️ Save (PNG)",
  "PDF / প্রিন্ট": "PDF / Print",
  "📄 PDF ডাউনলোড": "📄 Download PDF",
  "সার্চ করুন": "Search",
  "রিসেট করুন": "Reset",
  "ফেরত": "Restore",
  "সব খালি করুন": "Empty All",
  "লোড হচ্ছে": "Loading",
  "লোড হচ্ছে...": "Loading...",
  "ডেটা লোড হচ্ছে...": "Loading data...",
  "যাচাই হচ্ছে...": "Verifying...",
  "ঐচ্ছিক": "Optional",
  "অজানা": "Unknown",
  "অজানা ওয়ালেট": "Unknown Wallet",
  "নেই": "None",
  "সেট নেই": "Not set",
  "সক্রিয়": "Active",
  "চলমান": "Active",
  "সম্পন্ন": "Completed",
  "বাকি": "Pending",
  "জরুরি": "Urgent",
  "সাধারণ": "General",
  "ধরন": "Type",
  "নাম": "Name",
  "নাম *": "Name *",
  "শিরোনাম": "Title",
  "শিরোনাম *": "Title *",
  "তারিখ": "Date",
  "তারিখ নেই": "No date",
  "নির্দিষ্ট তারিখ নেই": "No specific date",
  "পরিমাণ": "Quantity",
  "পরিমাণ (৳)": "Amount",
  "পরিমাণ (টাকা)": "Amount",
  "দাম (৳)": "Price",
  "দাম (৳) *": "Price *",
  "দাম ৳ (ঐচ্ছিক)": "Price (Optional)",
  "টাকা": "Amount",
  "টাকা (৳)": "Amount",
  "টাকা (৳) *": "Amount *",
  "মোট টাকা (৳)": "Total Amount",
  "অন্যান্য": "Other",
  "নোট": "Note",
  "রঙ": "Color",
  "আইকন": "Icon",
  "ভেক্টর আইকন": "Vector Icon",
  "যুক্ত": "Added",
  "প্রবেশ করুন": "Enter",
  "প্রোফাইল": "Profile",
  "পিন": "Pin",
  "আনপিন": "Unpin",
  "প্রাইভেসি": "Privacy",
  "অবস্থা": "Status",
  "মাস": "Month",
  "ভালো": "Good",
  "নিয়ন্ত্রণে": "On Track",
  "তথ্য": "Info",
  "শুভেচ্ছা": "Greeting",
  "ঘোষণা": "Announcement",
  "নতুন আপডেট": "New Update",
  "ব্যক্তিগত": "Personal",
  "আমি": "Me",
  "বন্ধু ১": "Friend 1",
  "পুরুষ": "Male",
  "নারী": "Female",
  "শিক্ষার্থী": "Student",
  "চাকরিজীবী": "Salaried",
  "ব্যবসায়ী": "Business",
  "ফ্রিল্যান্সার": "Freelancer",
  "গৃহিণী": "Homemaker",
  "শিক্ষক": "Teacher",
  "রবি": "Sun",
  "সোম": "Mon",
  "মঙ্গল": "Tue",
  "বুধ": "Wed",
  "বৃহঃ": "Thu",
  "শুক্র": "Fri",
  "শনি": "Sat",
  "রবিবার": "Sunday",
  "সোমবার": "Monday",
  "মঙ্গলবার": "Tuesday",
  "বুধবার": "Wednesday",
  "বৃহস্পতিবার": "Thursday",
  "শুক্রবার": "Friday",
  "শনিবার": "Saturday",
  "জানুয়ারি": "January",
  "ফেব্রুয়ারি": "February",
  "মার্চ": "March",
  "এপ্রিল": "April",
  "মে": "May",
  "জুন": "June",
  "জুলাই": "July",
  "আগস্ট": "August",
  "সেপ্টেম্বর": "September",
  "অক্টোবর": "October",
  "নভেম্বর": "November",
  "ডিসেম্বর": "December",
  "ঢাকা": "Dhaka",
  "গাজীপুর": "Gazipur",
  "নারায়ণগঞ্জ": "Narayanganj",
  "নরসিংদী": "Narsingdi",
  "মানিকগঞ্জ": "Manikganj",
  "মুন্সীগঞ্জ": "Munshiganj",
  "টাঙ্গাইল": "Tangail",
  "কিশোরগঞ্জ": "Kishoreganj",
  "ফরিদপুর": "Faridpur",
  "গোপালগঞ্জ": "Gopalganj",
  "মাদারীপুর": "Madaripur",
  "রাজবাড়ী": "Rajbari",
  "শরীয়তপুর": "Shariatpur",
  "ময়মনসিংহ": "Mymensingh",
  "নেত্রকোনা": "Netrokona",
  "জামালপুর": "Jamalpur",
  "শেরপুর": "Sherpur",
  "চট্টগ্রাম": "Chattogram",
  "কক্সবাজার": "Cox's Bazar",
  "কুমিল্লা": "Cumilla",
  "ব্রাহ্মণবাড়িয়া": "Brahmanbaria",
  "চাঁদপুর": "Chandpur",
  "নোয়াখালী": "Noakhali",
  "লক্ষ্মীপুর": "Lakshmipur",
  "ফেনী": "Feni",
  "খাগড়াছড়ি": "Khagrachari",
  "রাঙ্গামাটি": "Rangamati",
  "বান্দরবান": "Bandarban",
  "রাজশাহী": "Rajshahi",
  "বগুড়া": "Bogura",
  "পাবনা": "Pabna",
  "সিরাজগঞ্জ": "Sirajganj",
  "নাটোর": "Natore",
  "নওগাঁ": "Naogaon",
  "চাঁপাইনবাবগঞ্জ": "Chapainawabganj",
  "জয়পুরহাট": "Joypurhat",
  "খুলনা": "Khulna",
  "যশোর": "Jashore",
  "সাতক্ষীরা": "Satkhira",
  "বাগেরহাট": "Bagerhat",
  "কুষ্টিয়া": "Kushtia",
  "ঝিনাইদহ": "Jhenaidah",
  "মাগুরা": "Magura",
  "নড়াইল": "Narail",
  "চুয়াডাঙ্গা": "Chuadanga",
  "মেহেরপুর": "Meherpur",
  "সিলেট": "Sylhet",
  "মৌলভীবাজার": "Moulvibazar",
  "হবিগঞ্জ": "Habiganj",
  "সুনামগঞ্জ": "Sunamganj",
  "বরিশাল": "Barishal",
  "পটুয়াখালী": "Patuakhali",
  "ভোলা": "Bhola",
  "পিরোজপুর": "Pirojpur",
  "ঝালকাঠি": "Jhalokati",
  "বরগুনা": "Barguna",
  "রংপুর": "Rangpur",
  "দিনাজপুর": "Dinajpur",
  "নীলফামারী": "Nilphamari",
  "কুড়িগ্রাম": "Kurigram",
  "লালমনিরহাট": "Lalmonirhat",
  "গাইবান্ধা": "Gaibandha",
  "ঠাকুরগাঁও": "Thakurgaon",
  "পঞ্চগড়": "Panchagarh",
  "মোট ব্যালেন্স কার্ড": "Total Balance Card",
  "স্মার্ট ইনসাইট ও নিরাপদ খরচ": "Smart Insights & Safe Spend",
  "ওয়ালেট সমূহ": "My Wallets",
  "আমার ওয়ালেট": "My Wallets",
  "আমার ওয়ালেট সমূহ": "My Wallets",
  "ওয়ালেট ব্যালেন্স সমূহ": "Wallet Balances",
  "দ্রুত ওয়ালেট": "Quick Wallets",
  "সব দেখুন / ব্যালেন্স মেলান": "View All / Sync Balance",
  "ব্যালেন্স মেলান": "Sync Balance",
  "ব্যালেন্স মিলিয়ে নিন": "Reconcile Balance",
  "ব্যালেন্স লুকান / দেখান": "Hide / Show Balance",
  "পকেটের টাকার সাথে ব্যালেন্স মেলান": "Sync with Actual Cash in Hand",
  "আপনার হাতে / একাউন্টে এখন আসলে কত টাকা আছে? (৳)": "How much actual money do you have right now?",
  "পার্থক্যটুকু স্বয়ংক্রিয়ভাবে \"ব্যালেন্স সমন্বয়\" লেনদেন হিসেবে যোগ হয়ে আপনার আসল টাকার সাথে মিলে যাবে।": "The difference will be auto-logged as a \"Balance Adjustment\" entry to match your actual cash.",
  "ব্যালেন্স আগে থেকেই মিলে আছে": "Balance is already synced",
  "কুইক এন্ট্রি": "Quick Entry",
  "কুইক এন্ট্রি শর্টকাট": "Quick Entry Shortcuts",
  "দ্রুত শর্টকাট": "Quick Shortcuts",
  "নতুন কুইক শর্টকাট বানান": "Create Quick Shortcut",
  "+ কুইক শর্টকাট তৈরি করুন": "+ Create Quick Shortcut",
  "+ শর্টকাট সেভ করুন": "+ Save Shortcut",
  "কুইক শর্টকাট সেভ হয়েছে": "Quick shortcut saved",
  "শর্টকাট মুছে ফেলা হয়েছে": "Shortcut deleted",
  "কোনো শর্টকাট নেই": "No shortcuts yet",
  "যেকোনো শর্টকাটে ১ বার ট্যাপ করলেই আজকের তারিখে হিসাব যুক্ত হয়ে যাবে:": "Tap any shortcut once to instantly log an entry for today:",
  "চা ও নাস্তা": "Tea & Snacks",
  "রিকশা / বাস ভাড়া": "Rickshaw / Bus Fare",
  "মোবাইল রিচার্জ": "Mobile Recharge",
  "বাজেট অবস্থা": "Budget Status",
  "বাজেট সতর্কতা": "Budget Alerts",
  "দেনা-পাওনা সারসংক্ষেপ": "Debt Summary",
  "চলমান দেনা-পাওনা": "Active Debts & Loans",
  "মোট পাওনা (পাবো)": "Total Receivable",
  "মোট দেনা (দেবো)": "Total Payable",
  "সাম্প্রতিক লেনদেন": "Recent Transactions",
  "বাকি টাস্ক": "Pending Tasks",
  "বাকি টাস্ক সমূহ": "Pending Tasks",
  "সব হোম উইজেট বন্ধ করা আছে।": "All home widgets are turned off.",
  "নিরাপদ ব্যাকআপ নিন": "Take Safe Backup",
  "হিসাব সুরক্ষিত রাখতে ফোনে ব্যাকআপ সেভ করুন।": "Save a backup to keep your records safe.",
  "ব্যাকআপ": "Backup",
  "স্টুডেন্ট স্পেশাল সেকশন": "Student Special Section",
  "v2.9 প্রো": "v2.9 PRO",
  "v2.8 প্রো": "v2.8 PRO",
  "টিউশন": "Tuition",
  "টিউশন ম্যানেজার": "Tuition Manager",
  "৩০-দিন, হাজিরা ও বেতন": "30-Day, Attendance & Fees",
  "হাজিরা, 30-দিন সাইকেল ও বেতন": "Attendance, 30-Day Cycle & Fees",
  "মেস ম্যানেজার": "Mess Manager",
  "মিল, বাজার ও খরচ": "Meals, Bazar & Costs",
  "মিল, বাজার ও রেট": "Meals, Bazar & Rate",
  "মিল, বাজার, মিল রেট ও ফিক্সড বিল": "Meals, Bazar, Rate & Fixed Bills",
  "ব্যাচ হাজিরা, রিপোর্ট কার্ড ও রিসিট": "Batch Attendance, Cards & Receipts",
  "মিল, বাজার, খরচ, মেমো ও ক্যাশবুক": "Meals, Bazar, Memos & Cashbook",
  "হিসাব রাখার ধারাবাহিকতা": "Tracking Streak",
  "আজ একটি লেনদেন যোগ করে ধারাবাহিকতা শুরু করুন!": "Log a transaction today to start your streak!",
  "আলাদা হিসাব খাতা": "Separate Ledgers",
  "নতুন একাউন্ট তৈরি করুন": "Create New Account",
  "+ নতুন একাউন্ট যোগ করুন": "+ Add New Account",
  "একাউন্টের নাম": "Account Name",
  "বিবরণ (ঐচ্ছিক)": "Description (Optional)",
  "ছোট বিবরণ লিখুন": "Enter a short description",
  "একাউন্ট মুছবেন?": "Delete account?",
  "একাউন্ট মুছে ফেলা হয়েছে": "Account deleted",
  "শেষ একাউন্টটি মোছা যাবে না": "Cannot delete the last remaining account",
  "নতুন ওয়ালেট": "New Wallet",
  "+ নতুন ওয়ালেট": "+ New Wallet",
  "ওয়ালেট তৈরি করুন": "Create Wallet",
  "ওয়ালেট এডিট করুন": "Edit Wallet",
  "ওয়ালেটের নাম": "Wallet Name",
  "শুরুর ব্যালেন্স (৳)": "Starting Balance",
  "বর্তমান ব্যালেন্স": "Current Balance",
  "ওয়ালেট সেভ হয়েছে": "Wallet saved",
  "ওয়ালেট মুছবেন?": "Delete wallet?",
  "ওয়ালেট মুছে ফেলা হয়েছে": "Wallet deleted",
  "অন্তত একটি ওয়ালেট থাকতে হবে": "At least one wallet is required",
  "কোনো ওয়ালেট পাওয়া যায়নি": "No wallet found",
  "প্রথমে একটি ওয়ালেট তৈরি করুন": "Please create a wallet first",
  "ট্রান্সফারের জন্য অন্তত ২টি ওয়ালেট প্রয়োজন": "At least 2 wallets are needed for a transfer",
  "একই ওয়ালেটে ট্রান্সফার করা যাবে না": "Cannot transfer to the same wallet",
  "মানিব্যাগ / নগদ": "Wallet / Cash",
  "মোবাইল ব্যাংকিং": "Mobile Banking",
  "ব্যাংক একাউন্ট": "Bank Account",
  "সঞ্চয় ফান্ড": "Savings Fund",
  "ক্যাটাগরি ম্যানেজার": "Category Manager",
  "+ ক্যাটাগরি যোগ করুন": "+ Add Category",
  "+ নতুন ক্যাটাগরি": "+ New Category",
  "ক্যাটাগরির নাম": "Category Name",
  "নতুন ক্যাটাগরি যুক্ত হয়েছে": "New category added",
  "ক্যাটাগরি মুছে ফেলা হয়েছে": "Category deleted",
  "অন্তত ২টি ক্যাটাগরি থাকতে হবে": "At least 2 categories are required",
  "নতুন রিপিট নিয়ম": "New Recurring Rule",
  "+ নতুন রিপিট নিয়ম যোগ করুন": "+ Add Recurring Rule",
  "রিপিট এডিট করুন": "Edit Recurring Rule",
  "কতদিন পর পর": "Frequency",
  "প্রতিদিন": "Daily",
  "প্রতি সপ্তাহে": "Weekly",
  "প্রতি মাসে": "Monthly",
  "পরবর্তী তারিখ": "Next Due Date",
  "রিপিট নিয়ম সেভ হয়েছে": "Recurring rule saved",
  "রিপিট নিয়ম মুছে ফেলা হয়েছে": "Recurring rule deleted",
  "রিপিট চালু করা হয়েছে": "Recurring rule enabled",
  "রিপিট বন্ধ করা হয়েছে": "Recurring rule paused",
  "বাসা ভাড়া, ওয়াইফাই বিল বা মাসিক বেতন এখানে সেট করলে নির্দিষ্ট তারিখে অটো যুক্ত হবে এবং আগে থেকেই রিমাইন্ডার দেখাবে।": "Set rent, WiFi bills, or salary here to auto-log on schedule with advance reminders.",
  "লেনদেন": "Transactions",
  "নতুন লেনদেন যোগ করুন": "Add Transaction",
  "লেনদেন সম্পাদনা": "Edit Transaction",
  "টাকার পরিমাণ (৳) — যেমন: 120+45": "Amount — e.g. 120+45",
  "সঠিক টাকার পরিমাণ লিখুন": "Please enter a valid amount",
  "📩 SMS পেস্ট": "📩 Paste SMS",
  "🎤 বাংলা ভয়েস": "🎤 Voice Entry",
  "🔴 শুনছি... বলুন": "🔴 Listening... Speak",
  "📩 বিকাশ / নগদ / রকেট / ব্যাংক SMS পেস্ট করুন:": "📩 Paste bKash / Nagad / Rocket / Bank SMS:",
  "🎤 বাংলায় লিখুন বা কিবোর্ডের মাইক চেপে বলুন:": "🎤 Type or use keyboard mic to dictate:",
  "অটো পূরণ করুন ✓": "Auto Fill ✓",
  "আগে টেক্সট পেস্ট বা লিখুন": "Please paste or type some text first",
  "টাকার পরিমাণ খুঁজে পাওয়া যায়নি": "No amount detected in the text",
  "বিবরণ বসানো হয়েছে": "Description filled",
  "ক্যালকুলেটর": "Calculator",
  "নোট / বিবরণ (#ট্যাগ লিখতে পারেন, যেমন: #ট্যুর)": "Note / Description (use #tags like #tour)",
  "ক্যাটাগরি": "Category",
  "ওয়ালেট": "Wallet",
  "যে ওয়ালেট থেকে": "From Wallet",
  "কোন ওয়ালেটে যাবে": "To Wallet",
  "রিসিট / বিলের ছবি যোগ করুন": "Attach Receipt Photo",
  "ছবি পরিবর্তন করুন": "Change Photo",
  "ছবি মুছুন": "Remove Photo",
  "রিসিট ছবি আছে": "Receipt Attached",
  "রিসিট": "Receipt",
  "ফিল্টার রিসেট করুন": "Reset Filters",
  "শুরুর তারিখ": "Start Date",
  "শেষ তারিখ": "End Date",
  "সব ক্যাটাগরি": "All Categories",
  "সব ওয়ালেট": "All Wallets",
  "নোট, #ট্যাগ, ক্যাটাগরি বা টাকা খুঁজুন...": "Search notes, #tags, categories, or amounts...",
  "টিপস: যেকোনো হিসাব ডানে টানলে কপি, বামে টানলে ডিলিট হবে": "Tip: Swipe right to duplicate, left to delete",
  "আজকের তারিখে কপি যুক্ত হয়েছে": "Duplicated to today's date",
  "এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।": "No transactions match these filters.",
  "এখনো কোনো লেনদেন নেই। নিচের": "No transactions yet. Tap the",
  "বাটনে চাপ দিয়ে প্রথম হিসাব যোগ করুন।": "button below to add your first record.",
  "এই খাতায় এখনো কোনো লেনদেন সংরক্ষিত নেই।": "No transactions saved in this ledger yet.",
  "এক্সপোর্ট করার মতো কোনো লেনদেন নেই": "No transactions to export",
  "CSV/Excel ফাইল ডাউনলোড হয়েছে": "CSV/Excel file downloaded",
  "নগদ টাকা": "Cash",
  "বিকাশ": "bKash",
  "নগদ": "Nagad",
  "নগদ (MFS)": "Nagad (MFS)",
  "ব্যাংক": "Bank",
  "রকেট": "Rocket",
  "উপায়": "Upay",
  "খাবার ও বাজার": "Food & Grocery",
  "খাবার": "Food",
  "যাতায়াত": "Transport",
  "বাসা ভাড়া ও বিল": "Rent & Bills",
  "বাসা/বিল": "Rent/Bills",
  "কেনাকাটা": "Shopping",
  "চিকিৎসা": "Healthcare",
  "পড়াশোনা": "Study",
  "মোবাইল ও ইন্টারনেট": "Mobile & Internet",
  "মোবাইল": "Mobile",
  "অন্যান্য ব্যয়": "Other Expense",
  "বেতন / টিউশনি": "Salary / Tuition",
  "বেতন": "Salary",
  "ব্যবসা": "Business",
  "পরিবার থেকে প্রাপ্ত": "From Family",
  "পরিবার": "Family",
  "বোনাস / উপহার": "Bonus / Gift",
  "উপহার": "Gift",
  "অন্যান্য আয়": "Other Income",
  "ওয়ালেট ট্রান্সফার": "Wallet Transfer",
  "মোট আয়": "Total Income",
  "সর্বমোট আয়": "Total Income",
  "মোট ব্যয়": "Total Expense",
  "সর্বমোট ব্যয়": "Total Expense",
  "নিট উদ্বৃত্ত": "Net Surplus",
  "নিট": "Net",
  "উদ্বৃত্ত": "Surplus",
  "ঘাটতি": "Deficit",
  "আয়-ব্যয় গ্রাফ": "Income vs Expense",
  "বাৎসরিক আয়-ব্যয় গ্রাফ": "Annual Income vs Expense",
  "বার্ষিক আয়": "Yearly Income",
  "বার্ষিক ব্যয়": "Yearly Expense",
  "বার্ষিক নিট": "Yearly Net",
  "১২ মাসের আয়-ব্যয় তুলনা": "12-Month Comparison",
  "ক্যাটাগরি গ্রাফ": "Category Chart",
  "ব্যয়ের খাত": "Expense Categories",
  "আয়ের খাত": "Income Categories",
  "ব্যয়ের ক্যাটাগরি": "Expense Category",
  "খাতভিত্তিক ব্যয়ের বিবরণী": "Expense Breakdown by Category",
  "শীর্ষ ব্যয়ের খাতসমূহ": "Top Spending Categories",
  "শীর্ষ খরচের খাতসমূহ": "Top Spending Categories",
  "শীর্ষ ৩ ব্যয়ের খাত:": "Top 3 Spending Categories:",
  "রিপোর্ট কাস্টমাইজেশন": "Custom Report Filters",
  "এই কাস্টম রিপোর্টে কোনো লেনদেন নেই।": "No transactions in this custom report.",
  "কোনো ক্যাটাগরি ডেটা নেই।": "No category data available.",
  "গ্রাফ দেখানোর মতো পর্যাপ্ত ডেটা নেই।": "Not enough data to display chart.",
  "এই মাসে এখনো কোনো ব্যয়ের হিসাব নেই।": "No expenses recorded this month.",
  "এই সময়ে কোনো ব্যয়ের রেকর্ড নেই।": "No expense records in this period.",
  "মাসিক সামারি কার্ড": "Monthly Summary Card",
  "মাসিক সামারি ছবি কার্ড": "Monthly Summary Image Card",
  "অর্থলিপি মাসিক সামারি": "Ortho Lipi Monthly Summary",
  "অর্থলিপি — মাসিক সামারি": "Ortho Lipi — Monthly Summary",
  "মাসিক সামারি ছবি কার্ড বানান (হোয়াটসঅ্যাপ শেয়ার)": "Create Monthly Summary Card (PNG)",
  "সামারি ছবি ডাউনলোড হয়েছে": "Summary card downloaded",
  "✨ Ortho Lipi Recap (স্টোরি সামারি কার্ড বানান)": "✨ Ortho Lipi Recap (Create Story Cards)",
  "PDF রিপোর্ট তৈরি হয়েছে!": "PDF report generated!",
  "ফিন্যান্সিয়াল হেলথ স্কোর": "Financial Health Score",
  "হেলথ স্কোর": "Health Score",
  "আর্থিক অভ্যাস ও হেলথ স্কোর": "Financial Habits & Health Score",
  "অসাধারণ আর্থিক স্বাস্থ্য": "Excellent Financial Health",
  "ভালো অবস্থায় আছেন": "Good Financial Standing",
  "মাঝারি — সতর্কতা দরকার": "Fair — Needs Attention",
  "উচ্চ ঝুঁকি — খরচ কমান": "High Risk — Cut Spending",
  "📈 মাস শেষের খরচ পূর্বাভাস (Forecast)": "📈 Month-End Spending Forecast",
  "সম্ভাব্য মোট ব্যয়": "Projected Total Expense",
  "আয়ের চেয়ে ব্যয় বেশি হয়েছে—অপ্রয়োজনীয় খরচ কমান।": "Expenses exceed income — cut non-essential spending.",
  "সঠিক হেলথ স্কোরের জন্য এই মাসের আয় যুক্ত করুন।": "Add this month's income for an accurate health score.",
  "মাসিক বাজেট অতিক্রম করেছে—খরচে লাগাম টানুন।": "Monthly budget exceeded — keep expenses under control.",
  "মাসিক বাজেট লিমিট সেট করলে খরচ নিয়ন্ত্রণ সহজ হবে।": "Set a monthly budget limit to manage spending easily.",
  "দারুণ শৃঙ্খলা! এইভাবেই সঞ্চয়ের অভ্যাস ধরে রাখুন।": "Great discipline! Keep up your saving habit.",
  "🌿 এই মাসে No-Spend Day (কোনো খরচ হয়নি)": "🌿 No-Spend Days This Month",
  "⚠️ অ্যালার্ট": "⚠️ Alert",
  "অ্যালার্ট সেভ করুন": "Save Alert",
  "অ্যালার্ট বন্ধ করা হয়েছে": "Alert disabled",
  "সর্বনিম্ন ব্যালেন্স সীমা (৳)": "Minimum Balance Alert Threshold",
  "এই ওয়ালেটে ব্যালেন্স নিচের টাকার নিচে নামলেই নোটিফিকেশন বেলে সতর্কতা দেখাবে (০ দিলে বন্ধ):": "Show a bell alert when this wallet drops below this amount (0 to disable):",
  "মাসিক বাজেট লিমিট": "Monthly Budget Limit",
  "মাসিক খরচের বাজেট লিমিট": "Monthly Spending Limit",
  "মাসিক খরচের সর্বোচ্চ লিমিট (৳)": "Max Monthly Spending Limit",
  "মাসিক লিমিট (৳)": "Monthly Limit",
  "বাজেট লিমিট সেভ করুন": "Save Budget Limit",
  "বাজেট যোগ / আপডেট করুন": "Add / Update Budget",
  "বাজেট সেভ করুন": "Save Budget",
  "বাজেট সেভ হয়েছে": "Budget saved",
  "বাজেট মুছে ফেলা হয়েছে": "Budget deleted",
  "বাজেট লিমিট বন্ধ করা হয়েছে": "Budget limit disabled",
  "মাসিক বাজেট লিমিট বন্ধ করা হয়েছে": "Monthly budget limit disabled",
  "বাজেট অতিক্রম!": "Over Budget!",
  "৮০%+ সতর্কতা": "80%+ Warning",
  "80%+ সতর্কতা": "80%+ Warning",
  "মাসিক বাজেট সেট করা নেই": "No monthly budget set",
  "এই মাসের জন্য কোনো বাজেট সেট করা হয়নি।": "No category budgets set for this month.",
  "লিমিট সেট করলে ৮০% পেরোলেই সতর্কতা পাবেন": "Set a limit to get alerted at 80% usage",
  "লিমিট সেট করলে 80% পেরোলেই সতর্কতা পাবেন": "Set a limit to get alerted at 80% usage",
  "-সহ প্রতি মাসের মোট খরচের সীমা ঠিক করে রাখুন। খরচ 80% ও 100% পেরোলেই সতর্কতা দেখাবে।": "— set your monthly spending cap. Alerts trigger at 80% and 100%.",
  "সঞ্চয়ের লক্ষ্য": "Savings Goals",
  "নতুন সঞ্চয় লক্ষ্য": "New Savings Goal",
  "+ নতুন লক্ষ্য": "+ New Goal",
  "সঞ্চয় লক্ষ্য এডিট": "Edit Savings Goal",
  "সঞ্চয় লক্ষ্য সেভ হয়েছে": "Savings goal saved",
  "সঞ্চয় লক্ষ্য মুছে ফেলা হয়েছে": "Savings goal deleted",
  "লক্ষ্য মুছবেন?": "Delete this goal?",
  "লক্ষ্য পরিমাণ (৳)": "Target Amount",
  "বর্তমান জমা (৳)": "Current Saved",
  "মোট সঞ্চিত টাকা": "Total Saved",
  "লক্ষ্য পূরণের তারিখ (ঐচ্ছিক)": "Target Date (Optional)",
  "লক্ষ্য পূরণ হয়েছে!": "Goal Reached!",
  "ল্যাপটপ, ভ্রমণ বা জরুরি ফান্ডের জন্য সঞ্চয় লক্ষ্য তৈরি করুন।": "Create savings goals for a laptop, trip, or emergency fund.",
  "সঞ্চয়ে টাকা জমা": "Deposit to Savings",
  "সঞ্চয় থেকে উত্তোলন": "Withdraw from Savings",
  "+ জমা": "+ Deposit",
  "- তুলুন": "- Withdraw",
  "কত টাকা জমা করবেন? (৳)": "Deposit amount?",
  "কত টাকা তুলবেন? (৳)": "Withdrawal amount?",
  "জমা নিশ্চিত করুন": "Confirm Deposit",
  "উত্তোলন নিশ্চিত করুন": "Confirm Withdrawal",
  "জমাকৃত টাকার চেয়ে বেশি তোলা যাবে না": "Cannot withdraw more than saved balance",
  "দেনা-পাওনা": "Debts & Loans",
  "নতুন দেনা-পাওনা": "New Debt / Loan",
  "+ নতুন দেনা-পাওনা লিখুন": "+ Add Debt / Loan",
  "দেনা-পাওনা এডিট": "Edit Debt / Loan",
  "দেনা-পাওনা সেভ হয়েছে": "Debt record saved",
  "এই তালিকায় কোনো দেনা-পাওনা নেই।": "No debt or loan records here.",
  "পাওনা (আমি পাবো)": "Receivable (Owed to Me)",
  "দেনা (আমি দেবো)": "Payable (I Owe)",
  "ব্যক্তির নাম": "Person Name",
  "ফোন / হোয়াটসঅ্যাপ নম্বর": "Phone / WhatsApp Number",
  "পরিশোধের তারিখ": "Due Date",
  "বিবরণ / নোট": "Description / Note",
  "কী বাবদ ধার নেওয়া বা দেওয়া": "Reason for lending or borrowing",
  "রেকর্ড মুছে ফেলা হয়েছে": "Record deleted",
  "রেকর্ড ফিরিয়ে আনা হয়েছে": "Record restored",
  "হিসাবটি পুনরায় চালু করা হয়েছে": "Record reopened",
  "📜 লেজার": "📜 Ledger",
  "‹ দেনা-পাওনায় ফিরুন": "‹ Back to Debts",
  "+ নতুন কিস্তি": "+ Add Payment",
  "সম্পূর্ণ পরিশোধিত ✓": "Fully Settled ✓",
  "সম্পূর্ণ পরিশোধ হয়েছে!": "Fully settled!",
  "💬 স্লিপ শেয়ার": "💬 Share Slip",
  "আংশিক / পূর্ণ পরিশোধ": "Record Payment",
  "পরিশোধের পরিমাণ (৳)": "Payment Amount",
  "নোট / মাধ্যম (ঐচ্ছিক)": "Note / Method (Optional)",
  "পরিশোধ রেকর্ড করুন": "Save Payment",
  "এখনো কোনো কিস্তি যুক্ত করা হয়নি।": "No installment records yet.",
  "কিস্তি পরিশোধ": "Installment Payment",
  "পাওনা": "Receivable",
  "দেনা": "Payable",
  "প্রিমিয়াম আর্থিক ও দৈনন্দিন টুলস": "Premium Finance & Daily Tools",
  "স্মার্ট ফিন্যান্স ও লাইফস্টাইল (v2.9)": "Smart Finance & Lifestyle (v2.9)",
  "ওয়ালেট ও সিঙ্ক": "Wallets & Sync",
  "ওয়ালেট ও ব্যালেন্স মেলানো": "Wallets & Balance Sync",
  "নগদ, বিকাশ, ব্যাংক ও ট্রান্সফার": "Cash, bKash, Bank & Transfers",
  "বাজার চেকলিস্ট": "Bazar Checklist",
  "স্মার্ট বাজার চেকলিস্ট": "Smart Bazar Checklist",
  "লিস্ট থেকে ১ ক্লিকে খরচ": "1-Click Expense from List",
  "লিস্ট থেকে 1 ক্লিকে খরচ": "1-Click Expense from List",
  "বন্ধুদের বিল স্প্লিট": "Bill Split",
  "ট্যুর ও আড্ডার বিল ভাগ": "Split Trip & Hangout Bills",
  "আয়-ব্যয় ক্যালেন্ডার": "Expense Calendar",
  "দিনভিত্তিক মাসিক ভিউ": "Daily Monthly View",
  "#ট্যাগ হিসাব": "#Tag Tracker",
  "#ট্যাগ ভিত্তিক হিসাব": "#Tag-Based Tracking",
  "ইভেন্ট বা ট্যুরের মোট খরচ": "Total Event or Trip Spending",
  "বাজেট ম্যানেজমেন্ট": "Budget Manager",
  "খরচের সীমা ও দৈনিক নিরাপদ খরচ": "Spending Limits & Daily Safe Spend",
  "সঞ্চয় ট্র্যাকার": "Savings Goals",
  "সঞ্চয় লক্ষ্য ও জমার হিসাব": "Savings Targets & Deposits",
  "দেনা-পাওনা রেকর্ড": "Debt & Loans",
  "ধার দেওয়া ও নেওয়ার হিসাব": "Track Lending & Borrowing",
  "নোটপ্যাড": "Notepad",
  "ব্যক্তিগত নোট ও পিন করা নোট": "Personal & Pinned Notes",
  "টাস্ক ম্যানেজমেন্ট": "Task Manager",
  "কাজের তালিকা ও রিমাইন্ডার": "To-Do List & Reminders",
  "রিপিট ট্রানজেকশন": "Recurring Rules",
  "মাল্টি একাউন্ট": "Multi Accounts",
  "নোট ও টাস্ক": "Notes & Tasks",
  "নোট/টাস্ক": "Notes/Tasks",
  "টুলস ও সেটিংস": "Tools & Settings",
  "+ এই তারিখে যোগ": "+ Add on This Date",
  "এই তারিখে কোনো লেনদেন নেই।": "No transactions on this date.",
  "‹ সব ট্যাগ দেখুন": "‹ View All Tags",
  "যেকোনো লেনদেনের নোটে": "Add tags like",
  "লিখলে ওই উপলক্ষের সব খরচ এখানে একসাথে জমা হয়।": "in any transaction note to group all related expenses here.",
  "এখনো কোনো #ট্যাগ ব্যবহৃত হয়নি। লেনদেনের নোটে #ট্যুর বা #উৎসব লিখে চেষ্টা করুন।": "No #tags used yet. Try adding #tour or #eid in a transaction note.",
  "বাজারে যাওয়ার আগে লিস্ট বানান। কেনার পর দাম বসিয়ে টিক দিলেই ১ ক্লিকে খরচ সেভ হবে!": "Build your list before shopping. Tick bought items with prices to log expenses in 1 click!",
  "কেনা পণ্যে টিক ও দাম বসান": "Tick bought items & enter prices",
  "কোন ওয়ালেট থেকে খরচ কাটবে?": "Deduct expense from wallet:",
  "পণ্যের নাম (যেমন: চাল ৫ কেজি)": "Item name (e.g. Rice 5 kg)",
  "+ বাজারের তালিকায় যোগ করুন": "+ Add to Bazar List",
  "মোট আনুমানিক": "Estimated Total",
  "উপলক্ষ / বিলের নাম": "Event / Bill Name",
  "বন্ধুদের আড্ডা / ট্যুর": "Friends Hangout / Tour",
  "কে কত টাকা দিয়েছে?": "Who paid how much?",
  "+ বন্ধু যোগ করুন": "+ Add Friend",
  "জনপ্রতি খরচ": "Per Person Share",
  "টাকা বসান—সবার হিসাব সমান হলে এখানে দেখাবে।": "Enter amounts — settlements will appear here automatically.",
  "হিসাব নিষ্পত্তি:": "Settlement:",
  "📌 হিসাব নিষ্পত্তি:": "📌 Settlement:",
  "আপনার (প্রথম ব্যক্তি) কোনো দেনা বা পাওনা নেই": "You (first person) have nothing to pay or receive",
  "দেনা-পাওনায় সেভ": "Save to Debts",
  "হোয়াটসঅ্যাপে শেয়ার": "Share on WhatsApp",
  "মেসেজ শেয়ার করুন": "Share Message",
  "চাইলে লেখা এডিট করে কপি বা যেকোনো অ্যাপে শেয়ার করুন:": "Edit if needed, then copy or share to any app:",
  "মেসেজ কপি করুন": "Copy Message",
  "সরাসরি হোয়াটসঅ্যাপে খুলুন": "Open in WhatsApp",
  "মেসেজ কপি হয়েছে! এবার হোয়াটসঅ্যাপে পেস্ট করুন": "Message copied! Paste it in WhatsApp",
  "মেসেজ কপি হয়েছে—হোয়াটসঅ্যাপে পেস্ট করুন": "Message copied — paste in WhatsApp",
  "প্রিভিউ ব্রাউজারে সরাসরি শেয়ার নেই—মেসেজ কপি হয়েছে!": "Direct share unavailable here — message copied!",
  "কপি বাটনে চাপ দিন": "Tap the Copy button",
  "লেখাটি সিলেক্ট করে কপি করুন": "Select and copy the text",
  "ছবি সেভ হয়েছে—গ্যালারি থেকে হোয়াটসঅ্যাপে পাঠান": "Image saved — share from Gallery to WhatsApp",
  "নতুন নোট লিখুন": "New Note",
  "নোট এডিট করুন": "Edit Note",
  "নোট খুঁজুন...": "Search notes...",
  "বিস্তারিত নোট": "Note details",
  "এখানে লিখুন...": "Write here...",
  "নোটটি উপরে পিন করে রাখুন": "Pin this note to top",
  "নোট সেভ হয়েছে": "Note saved",
  "নোট মুছে ফেলা হয়েছে": "Note deleted",
  "নোট ফিরিয়ে আনা হয়েছে": "Note restored",
  "নোট পিন করা হয়েছে": "Note pinned",
  "নোট আনপিন করা হয়েছে": "Note unpinned",
  "কোনো নোট পাওয়া যায়নি। নতুন নোট যোগ করুন।": "No notes found. Add a new note.",
  "নতুন কাজের নাম লিখুন...": "Enter a new task...",
  "+ টাস্ক যোগ করুন": "+ Add Task",
  "সাধারণ অগ্রাধিকার": "Normal Priority",
  "জরুরি কাজ": "High Priority",
  "নতুন টাস্ক যুক্ত হয়েছে": "New task added",
  "টাস্ক সম্পন্ন হয়েছে": "Task completed",
  "টাস্ক মুছে ফেলা হয়েছে": "Task deleted",
  "টাস্ক ফিরিয়ে আনা হয়েছে": "Task restored",
  "এই তালিকায় কোনো টাস্ক নেই।": "No tasks in this list.",
  "অর্থলিপি-তে স্বাগতম!": "Welcome to Ortho Lipi!",
  "মাত্র ৩০ সেকেন্ডে আপনার ব্যক্তিগত হিসাব খাতা সাজিয়ে নিন।": "Set up your personal finance ledger in just 30 seconds.",
  "আপনার নাম কী?": "What is your name?",
  "পছন্দের অ্যাপবার রঙ বেছে নিন": "Pick your favorite theme color",
  "পড়ার স্বাচ্ছন্দ্য ঠিক করুন": "Choose your reading comfort",
  "লেখার সাইজ (বড়দের জন্য 'বড়' দারুণ)": "Font Size ('Large' is great for easy reading)",
  "হাতে এখন কত টাকা আছে?": "How much money do you have right now?",
  "শুরুর ব্যালেন্স বসিয়ে দিন (না চাইলে ০ রেখে সামনে যান)": "Enter starting balances (or leave 0 to skip)",
  "পরে যেকোনো সময় সেটিংস থেকে বদলাতে পারবেন": "You can change this anytime in Settings",
  "এড়িয়ে যান": "Skip",
  "পরবর্তী ধাপ ›": "Next Step ›",
  "শুরু করুন ✓": "Get Started ✓",
  "সঞ্চয় চ্যালেঞ্জ": "Savings Challenge",
  "সঞ্চয় চ্যালেঞ্জ গ্রিড": "Savings Challenge Grid",
  "৩০-দিন ও ৫২-সপ্তাহ গ্রিড": "30-Day & 52-Week Grid",
  "৩০-দিন চ্যালেঞ্জ": "30-Day Challenge",
  "৫২-সপ্তাহ চ্যালেঞ্জ": "52-Week Challenge",
  "সমান অঙ্ক": "Fixed Amount",
  "ক্রমবর্ধমান": "Progressive",
  "মোট লক্ষ্য": "Total Goal",
  "অগ্রগতি শেয়ার": "Share Progress",
  "চ্যালেঞ্জ রিসেট করবেন?": "Reset challenge?",
  "এই চ্যালেঞ্জের সব টিক মুছে নতুন করে শুরু হবে।": "All checkmarks in this challenge will be cleared.",
  "বেস ৳:": "Base:",
  "ট্যুর ও ইভেন্ট": "Tour & Events",
  "মাল্টি-ডে ট্যুর ও ইভেন্ট ম্যানেজার": "Multi-Day Tour & Event Manager",
  "মাল্টি-ডে বিল ও নিষ্পত্তি": "Multi-Day Trips & Splits",
  "নতুন ট্যুর বা ইভেন্ট খুলুন": "Create New Tour or Event",
  "+ নতুন ট্যুর তৈরি করুন": "+ Create Tour",
  "নতুন ট্যুর তৈরি হয়েছে!": "New tour created!",
  "অন্তত ২ জন সদস্যের নাম কমা দিয়ে লিখুন": "Enter at least 2 member names separated by commas",
  "সদস্যদের নাম কমা দিয়ে (যেমন: আমি, রাকিব, সাকিব)": "Member names separated by commas (e.g. Me, Rakib, Sakib)",
  "কয়েক দিনের ট্যুর, পিকনিক বা অনুষ্ঠানের প্রতিটি খরচ এখানে লিখে রাখলে শেষে ১ ক্লিকে সবার হিসাব নিষ্পত্তি হবে!": "Log every expense of a multi-day trip or picnic and settle everyone's share in 1 click!",
  "‹ সব ট্যুর": "‹ All Tours",
  "নিষ্পত্তি": "Settlement",
  "+ ট্যুরের খরচ যোগ করুন": "+ Add Tour Expense",
  "খরচের নাম (যেমন: হোটেল, বাস)": "Expense title (e.g. Hotel, Bus)",
  "সবার সমান ভাগ (চাইলে নির্দিষ্ট সদস্য বাছাই করুন)": "Split equally (or select specific members)",
  "এখনো কোনো খরচ যোগ হয়নি।": "No expenses added yet.",
  "📌 কে কাকে কত দিবে (চূড়ান্ত নিষ্পত্তি):": "📌 Final Settlement (Who Pays Whom):",
  "📌 চূড়ান্ত নিষ্পত্তি:": "📌 Final Settlement:",
  "সব হিসাব সমানভাবে মিলে গেছে!": "Everything is settled evenly!",
  "• সবার হিসাব সমান!": "• All settled evenly!",
  "আপনার (প্রথম সদস্য) কোনো দেনা-পাওনা নেই": "You (first member) have nothing to pay or receive",
  "💬 রিপোর্ট শেয়ার": "💬 Share Report",
  "এই ট্যুরটি মুছে ফেলুন": "Delete This Tour",
  "ট্যুরটি মুছবেন?": "Delete this tour?",
  "এই ট্যুরের সব খরচ মুছে যাবে।": "All expenses in this tour will be deleted.",
  "নতুন বন্ধুর নাম...": "New friend's name...",
  "DPS / FDR ও EMI": "DPS / FDR & EMI",
  "DPS / FDR ও কিস্তি (EMI) ট্র্যাকার": "DPS / FDR & EMI Tracker",
  "কিস্তি ও মেয়াদ ট্র্যাকার": "Installments & Maturity",
  "DPS / FDR জমা": "DPS / FDR Saved",
  "EMI বাকি": "EMI Remaining",
  "+ নতুন DPS / FDR / কিস্তি যোগ": "+ Add DPS / FDR / EMI",
  "EMI কিস্তি": "EMI",
  "কিস্তি (EMI)": "EMI",
  "কিস্তি দিন ✓": "Pay Installment ✓",
  "কিস্তি পরিশোধ রেকর্ড হয়েছে ✓": "Installment payment recorded ✓",
  "নতুন DPS / FDR / কিস্তি": "Add DPS / FDR / EMI",
  "DPS (মাসিক সঞ্চয়)": "DPS (Monthly Savings)",
  "FDR (ফিক্সড ডিপোজিট)": "FDR (Fixed Deposit)",
  "EMI / কিস্তি": "EMI / Installment",
  "ব্যাংক / প্রতিষ্ঠান": "Bank / Institution",
  "কিস্তি / মূল টাকা (৳) *": "Installment / Principal *",
  "মোট কিস্তি / মাস *": "Total Installments / Months *",
  "মুনাফা / সুদ % (বার্ষিক)": "Annual Interest / Profit (%)",
  "আগেই পরিশোধিত কিস্তি": "Already Paid Installments",
  "আপনার মাসিক DPS, FDR বা কিস্তিতে কেনা পণ্যের হিসাব এখানে রাখুন।": "Track your monthly DPS, FDR, or EMI installments here.",
  "এই DPS/FDR/EMI রেকর্ডটি মুছে যাবে।": "This DPS/FDR/EMI record will be deleted.",
  "রেকর্ড সেভ হয়েছে": "Record saved",
  "রিসিট ও ওয়ারেন্টি": "Receipts & Warranty",
  "রিসিট ও ওয়ারেন্টি ভল্ট": "Receipt & Warranty Vault",
  "রিসিট গ্যালারি ও ভল্ট": "Receipt Gallery & Vault",
  "ভল্ট": "Vault",
  "+ নতুন গ্যাজেট / ওয়ারেন্টি যোগ": "+ Add Gadget Warranty",
  "রিসিট ভিউয়ার": "Receipt Viewer",
  "‹ গ্যালারিতে ফিরুন": "‹ Back to Gallery",
  "মূল লেনদেন এডিট করুন": "Edit Linked Transaction",
  "নতুন ওয়ারেন্টি কার্ড": "Add Warranty Card",
  "কেনার তারিখ *": "Purchase Date *",
  "ওয়ারেন্টি (মাস) *": "Warranty (Months) *",
  "দোকান / ব্র্যান্ড": "Shop / Brand",
  "📷 ওয়ারেন্টি কার্ড / মেমো ছবি": "📷 Attach Warranty / Memo Photo",
  "ওয়ারেন্টি সেভ করুন": "Save Warranty",
  "মেয়াদ শেষ": "Expired",
  "লেনদেন যোগ করার সময় রিসিটের ছবি দিলে সব রিসিট এখানে একসাথে গ্যালারি আকারে জমবে।": "Attach receipt photos to transactions to browse them here as a gallery.",
  "ফোন, ল্যাপটপ, রাউটার বা ফ্রিজের ওয়ারেন্টি কার্ডের ছবি ও মেয়াদ এখানে সেভ রাখুন—শেষ হওয়ার ৩০ দিন আগে নোটিফিকেশন পাবেন।": "Save warranty cards for phones, laptops, or appliances here — get alerted 30 days before expiry.",
  "🛒 দৈনিক বাজার": "🛒 Daily Bazar",
  "+ নতুন লিস্ট": "+ New List",
  "মাল্টিপল চেকলিস্ট": "Multiple Checklists",
  "নতুন চেকলিস্ট তৈরি": "Create New Checklist",
  "লিস্টের নাম *": "List Name *",
  "লিস্ট তৈরি করুন": "Create List",
  "লিস্ট মুছুন": "Delete List",
  "লিস্টটি মুছবেন?": "Delete this list?",
  "এই তালিকার সব আইটেম মুছে যাবে।": "All items in this list will be deleted.",
  "এই তালিকায় কোনো আইটেম নেই। উপরে নতুন আইটেম যোগ করুন।": "This list is empty. Add an item above.",
  "আইটেমের নাম *": "Item name *",
  "+ তালিকায় যোগ করুন": "+ Add to List",
  "ওয়ালেট নির্বাচন করুন": "Select Wallet",
  "মাসিক মুদি": "Monthly Groceries",
  "ট্যুর প্যাকিং": "Tour Packing",
  "পরীক্ষার প্রস্তুতি": "Exam Prep",
  "ঈদ শপিং": "Eid Shopping",
  "যাকাত ও ক্যালকুলেটর": "Zakat & Calculators",
  "যাকাত ও ফিন্যান্স ক্যালকুলেটর": "Zakat & Finance Calculator",
  "যাকাত, ডিসকাউন্ট, ভ্যাট ও EMI": "Zakat, Discount, VAT & EMI",
  "🕌 যাকাত": "🕌 Zakat",
  "🧮 ডিসকাউন্ট / EMI": "🧮 Discount / EMI",
  "🕌 যাকাত ক্যালকুলেটর (২.৫%)": "🕌 Zakat Calculator (2.5%)",
  "অ্যাপ থেকে আনুন": "Auto-Fill from App",
  "নগদ / ব্যাংক / MFS (৳)": "Cash / Bank / MFS",
  "স্বর্ণের বর্তমান মূল্য (৳)": "Gold Market Value",
  "রূপা ও ব্যবসা/শেয়ার (৳)": "Silver, Business & Shares",
  "তাত্ক্ষণিক দেনা বাদ (৳)": "Less Immediate Debts",
  "নিসাব পরিমাণ (৫২.৫ তোলা রূপার বর্তমান বাজারদর ৳)": "Nisab Threshold (52.5 Tola Silver Value)",
  "নিসাব পূর্ণ হয়নি (যাকাত ফরজ নয়)": "Below Nisab (Zakat Not Due)",
  "আপনার ওপর ২.৫% হারে যাকাত প্রযোজ্য।": "2.5% Zakat is applicable on your net wealth.",
  "যাকাতযোগ্য নিট সম্পদ:": "Zakatable Net Wealth:",
  "🏷️ ডিসকাউন্ট ও ভ্যাট ক্যালকুলেটর": "🏷️ Discount & VAT Calculator",
  "মূল দাম (৳)": "Original Price",
  "ডিসকাউন্ট (%)": "Discount (%)",
  "ভ্যাট / ট্যাক্স (%)": "VAT / Tax (%)",
  "সর্বশেষ দাম:": "Final Price:",
  "🏦 লোন EMI ও সুদ ক্যালকুলেটর": "🏦 Loan EMI & Interest Calculator",
  "লোন পরিমাণ (৳)": "Loan Amount",
  "বার্ষিক সুদ (%)": "Annual Interest (%)",
  "মেয়াদ (মাস)": "Tenure (Months)",
  "মোট সুদ:": "Total Interest:",
  "মোট পরিশোধযোগ্য:": "Total Payable:",
  "স্টোরি সামারি PNG পোস্টার": "9:16 Story Summary Posters",
  "Ortho Lipi Recap (স্টোরি কার্ড)": "Ortho Lipi Recap (Story Cards)",
  "১. সামারি": "1. Summary",
  "২. শীর্ষ ব্যয়": "2. Top Spend",
  "৩. হেলথ ও স্ট্রিক": "3. Health & Streak",
  "৪. অল-ইন-ওয়ান": "4. All-in-One",
  "📤 স্টোরিতে শেয়ার": "📤 Share Story",
  "Recap স্টোরি কার্ড সেভ হয়েছে!": "Recap story card saved!",
  "ছবি সেভ হয়েছে—গ্যালারি থেকে WhatsApp/FB স্টোরিতে দিন!": "Image saved — post from Gallery to WhatsApp/FB Story!",
  "মোট আর্থিক সারসংক্ষেপ": "Complete Financial Summary",
  "নিট সঞ্চয় / উদ্বৃত্ত": "Net Savings / Surplus",
  "সঞ্চয় হার": "Savings Rate",
  "সঞ্চয়ের হার": "Savings Rate",
  "মোট লেনদেন": "Total Transactions",
  "অল-ইন-ওয়ান স্টোরি পোস্টার": "All-in-One Story Poster",
  "💰 বর্তমান মোট ব্যালেন্স": "💰 Current Total Balance",
  "📅 মোট খরচ হয়েছে": "📅 Total Spent",
  "🔥 বর্তমান হিসাব স্ট্রিক": "🔥 Current Tracking Streak",
  "সর্বোচ্চ একক খরচ:": "Largest Single Expense:",
  "আমার মেস": "My Mess",
  "মেস": "Mess",
  "মেস সামারি": "Mess Summary",
  "মেস সদস্য": "Mess Members",
  "মিল/মেনু": "Meals & Menu",
  "বাজার/খরচ": "Bazar & Costs",
  "জমা/বিল": "Deposits & Bills",
  "সদস্য": "Members",
  "চূড়ান্ত": "Summary",
  "মিল": "Meals",
  "বাজার": "Bazar",
  "জমা": "Deposits",
  "মিল বাজার": "Meal Bazar",
  "মিল খরচ": "Meal Cost",
  "কমন": "Common",
  "কমন/অন্যান্য": "Common/Other",
  "কমন/বিল": "Common/Bills",
  "ফিক্সড/সিট": "Fixed/Seat",
  "অন্যান্য/কমন": "Common Costs",
  "অন্যান্য / কমন খরচ": "Common / Shared Costs",
  "কমন + ফিক্সড বিল": "Common & Fixed Bills",
  "নির্দিষ্ট সদস্য": "Specific Split",
  "নির্দিষ্ট/ফিস্ট": "Feast / Specific",
  "নির্দিষ্ট / ফিস্ট খরচ": "Feast / Specific Cost",
  "নির্দিষ্ট": "Specific",
  "দোকান বাকি": "Shop Credit",
  "বাকি শোধ ✓": "Mark Paid ✓",
  "দোকান বাকি পরিশোধিত হয়েছে (ক্যাশ সমন্বয় হলো)": "Shop credit marked paid (cash updated)",
  "মোট মিল": "Total Meals",
  "মোট জমা": "Total Deposit",
  "ম্যানেজারের হাতে ক্যাশ": "Manager Cash in Hand",
  "সমান ভাগ মোড (জনপ্রতি খরচ)": "Equal Split Mode (Per Person)",
  "সমান ভাগ মোড (মিল ছাড়া — ফ্রেন্ডস সার্কেলের জন্য)": "Equal Split Mode (No Meals — For Friends Circles)",
  "ফ্রেন্ডস সার্কেল বা রুমের সব বাজার সবার মধ্যে সমান ভাগ হবে": "All expenses split equally among all members",
  "সমান ভাগ মোড": "Equal Split Mode",
  "সদস্যভিত্তিক হিসাব": "Member Accounts",
  "পরের মাসে জের": "Carry Forward",
  "এই মাসের সবার পাওনা/বকেয়া পরের মাসের জের হিসেবে যুক্ত হবে।": "All member balances will carry forward to next month.",
  "জের টানার মতো ব্যালেন্স নেই": "No balances to carry forward",
  "○ নিষ্পত্তি": "○ Settle",
  "✓ শোধ": "✓ Settled",
  "নিষ্পত্তি ✓": "Settled ✓",
  "স্লিপ": "Slip",
  "মেমো": "Memo",
  "ছবি": "Memo",
  "কোনো খরচ নেই": "No expenses yet",
  "কোনো বকেয়া নেই ✓": "No Dues ✓",
  "🏆 মাসের হাইলাইটস:": "🏆 Monthly Highlights:",
  "মেস গ্রুপে শেয়ারের ছবি কার্ড (PNG)": "Group Summary Card (PNG)",
  "🧾 সম্পূর্ণ মাসের বাজার ও খরচ শিট (PNG)": "🧾 Full Monthly Expense Sheet (PNG)",
  "সম্পূর্ণ মাসের বাজার ও খরচ শিট (PNG)": "Full Monthly Expense Sheet (PNG)",
  "হোয়াটসঅ্যাপ রিপোর্ট": "WhatsApp Report",
  "মেস রিপোর্ট CSV ডাউনলোড হয়েছে": "Mess CSV report downloaded",
  "📊 মিল খাতা": "📊 Meal Sheet",
  "🏠 অটো মিল-অফ": "🏠 Auto Meal-Off",
  "🌙 রমজান": "🌙 Ramadan",
  "🌙 রমজান ✓": "🌙 Ramadan ✓",
  "রমজান": "Ramadan",
  "রমজান ✓": "Ramadan ✓",
  "রমজান মোড চালু হয়েছে": "Ramadan mode enabled",
  "সাধারণ ৩ বেলা মোড চালু হয়েছে": "Standard 3-meal mode enabled",
  "রুটিন": "Routine",
  "+ লিখুন": "+ Add",
  "মেনু ইতিহাস": "Menu History",
  "মেনু পাঠান": "Share Menu",
  "+ আজকের মেনু লিখুন": "+ Add Today's Menu",
  "📋 গতকালের মিল কপি": "📋 Copy Yesterday",
  "গতকালে কোনো মিল ছিল না": "No meal records found for yesterday",
  "সবার ২ মিল": "All 2 Meals",
  "সবার ২.৫": "All 2.5",
  "সবার ৩ মিল": "All 3 Meals",
  "সবার ০": "All 0",
  "সবার মিল আপডেট হয়েছে (ছুটিতে থাকা সদস্য বাদে)": "Updated meals for all active members (excluding away)",
  "সকাল": "Breakfast",
  "দুপুর": "Lunch",
  "রাত": "Dinner",
  "সেহরি": "Sehri",
  "ইফতার": "Iftar",
  "গেস্ট": "Guest",
  "🏠 ছুটিতে": "🏠 Away",
  "অটো মিল-অফ শিডিউলার (ছুটি/বাড়ি)": "Auto Meal-Off Scheduler",
  "অটো মিল-অফ শিডিউল যুক্ত হয়েছে": "Auto meal-off schedule saved",
  "শেষ তারিখ শুরুর তারিখের আগে হতে পারবে না": "End date cannot be before start date",
  "‹ মিল ট্যাবে ফিরুন": "‹ Back to Meals",
  "কারণ (ঐচ্ছিক)": "Reason (Optional)",
  "+ মিল-অফ শিডিউল সেভ": "+ Save Meal-Off Schedule",
  "কোনো অটো মিল-অফ শিডিউল নেই।": "No auto meal-off schedules.",
  "দৈনিক খাবারের মেনু": "Daily Meal Menu",
  "সকাল / সেহরি": "Breakfast / Sehri",
  "রাত / ইফতার": "Dinner / Iftar",
  "মেনু সেভ করুন": "Save Menu",
  "মেনু সেভ হয়েছে": "Menu saved",
  "সাপ্তাহিক রুটিন": "Weekly Meal Routine",
  "রুটিন সেভ করুন": "Save Routine",
  "রুটিন সেভ হয়েছে": "Routine saved",
  "কোনো মেনু নেই।": "No menu history.",
  "+ বাজার / খরচ যোগ": "+ Add Bazar / Cost",
  "বাজার ডিউটি রোস্টার": "Bazar Duty Roster",
  "নতুন বাজার / খরচ এন্ট্রি": "Add Bazar / Expense",
  "বাজার / খরচ এডিট": "Edit Bazar / Expense",
  "এই খরচ কাদের মধ্যে ভাগ হবে? (ফিস্ট / আলাদা নাস্তা)": "Split this cost among selected members:",
  "বাজারকারী / খরচকারী": "Buyer / Spender",
  "ম্যানেজার": "Manager",
  "পণ্যের তালিকা": "Item List",
  "+ নতুন লাইন": "+ Add Row",
  "পণ্য / খরচ": "Item / Expense",
  "যাতায়াত / ভাড়া (৳)": "Transport / Fare",
  "ভাড়া কোন খাতে?": "Charge Fare To",
  "মিল বাজারে": "Meal Bazar",
  "কমন খরচে": "Common Cost",
  "সর্বমোট টাকা (৳) *": "Grand Total *",
  "নোট / দোকানের নাম": "Note / Shop Name",
  "📷 মেমো/ভাউচার ছবি": "📷 Attach Memo Photo",
  "খরচ সেভ করুন": "Save Expense",
  "এই ফিল্টারে কোনো বাজার বা খরচ নেই।": "No bazar or expense entries in this filter.",
  "+ ডিউটি যোগ": "+ Add Duty",
  "+ সদস্যের টাকা জমা নিন": "+ Add Member Deposit",
  "কোনো জমা নেই।": "No deposits recorded.",
  "+ ফিক্সড বিল যোগ": "+ Add Fixed Bill",
  "📋 আগের মাসের বিল": "📋 Copy Last Month",
  "সব বিল আগে থেকেই যুক্ত আছে": "All bills are already added",
  "ফিক্সড বিল যুক্ত হয়েছে": "Fixed bill added",
  "কোনো ফিক্সড বিল নেই।": "No fixed bills recorded.",
  "সদস্যের টাকা জমা": "Record Member Deposit",
  "বিকাশ/নগদ ক্যাশ-আউট চার্জ (১.৮৫%) বাদ দিয়ে আসল জমা হিসাব করুন": "Deduct 1.85% bKash/Nagad cash-out charge",
  "এটি আমার নিজের জমা (মূল ওয়ালেটে ব্যয় হিসেবে সিঙ্ক)": "My own deposit (sync as expense in main wallet)",
  "জমা সেভ করুন": "Save Deposit",
  "ফিক্সড / কমন বিল": "Fixed / Common Bill",
  "বিলের নাম": "Bill Title",
  "বণ্টন": "Split Mode",
  "সবার মধ্যে সমান ভাগ": "Split Equally Among All",
  "সবার সমান ভাগ": "Split Equally",
  "বিল সেভ করুন": "Save Bill",
  "+ নতুন সদস্য": "+ Add Member",
  "+ প্রথম সদস্য যোগ করুন": "+ Add First Member",
  "⚙️ মেস সেটিংস": "⚙️ Mess Settings",
  "কোনো সদস্য নেই।": "No members added yet.",
  "মেস বা সার্কেলের হিসাব শুরু করতে প্রথমে সদস্যদের নাম যোগ করুন।": "Add members first to start managing your mess or circle.",
  "মিল লিখতে প্রথমে সদস্য যোগ করুন।": "Add members first to record meals.",
  "নতুন মেস সদস্য": "Add Mess Member",
  "সদস্য এডিট": "Edit Member",
  "সদস্য মুছবেন?": "Remove member?",
  "সদস্যটি তালিকা থেকে মুছে যাবে।": "This member will be removed from the list.",
  "রুম / সিট": "Room / Seat",
  "আলাদা সিট ভাড়া (৳)": "Individual Seat Rent",
  "অ্যাডভান্স ভাড়া জমা (৳)": "Advance Security Deposit",
  "ফোন নম্বর": "Phone Number",
  "ব্লাড গ্রুপ": "Blood Group",
  "সক্রিয় সদস্য (মিল ও কমন বিলে থাকবে)": "Active member (included in meals & shared bills)",
  "NID / স্টুডেন্ট আইডি কপি জমা দিয়েছে": "NID / Student ID copy submitted",
  "বিদায় স্লিপ": "Exit Slip",
  "সদস্য যোগ": "Add Member",
  "মেস প্রো সেটিংস": "Mess Pro Settings",
  "মেস / সার্কেলের নাম": "Mess / Circle Name",
  "ম্যানেজারের নাম": "Manager Name",
  "বিকাশ / নগদ পেমেন্ট নম্বর (স্লিপে দেখাবে)": "bKash / Nagad Payment Number (Shown on Slips)",
  "মিনিমাম মিল নিয়ম (০=বন্ধ)": "Minimum Meal Rule (0 = Off)",
  "গেস্ট মিল ফিক্সড রেট (০=অটো)": "Fixed Guest Meal Rate (0 = Auto)",
  "মিল রেট লিমিট অ্যালার্ট (৳)": "Meal Rate Alert Limit",
  "সেটিংস সেভ করুন": "Save Settings",
  "মেস সেটিংস সেভ হয়েছে": "Mess settings saved",
  "লক করা আছে": "Locked",
  "🔒 এই মাসটি লক করা আছে! পরিবর্তন করতে মেস সেটিংস থেকে আনলক করুন।": "🔒 This month is locked! Unlock it from Mess Settings to edit.",
  "মাল্টি মেস ও সার্কেল": "Multi Mess & Circles",
  "মূল মেস / সার্কেল": "Primary Mess / Circle",
  "অতিরিক্ত মেস / গ্রুপ": "Additional Mess / Group",
  "নতুন মেস / সার্কেল / ট্যুর গ্রুপ তৈরি করুন": "Create New Mess / Circle / Group",
  "+ নতুন মেস/সার্কেল খুলুন": "+ Create New Mess / Circle",
  "মেস / সার্কেল পরিবর্তন হয়েছে": "Switched mess / circle",
  "এই মেস গ্রুপটি মুছবেন?": "Delete this mess group?",
  "গ্রুপের তালিকা থেকে এটি সরে যাবে।": "This group will be removed from the list.",
  "গ্রুপ মুছে ফেলা হয়েছে": "Group deleted",
  "‹ মেস ড্যাশবোর্ডে ফিরুন": "‹ Back to Mess Dashboard",
  "গেস্ট / শুধু মেস মোড": "Guest / Mess-Only Mode",
  "শুধু মেস মোড": "Mess-Only Mode",
  "শুধু মেস মোড চালু": "Mess-Only Mode Active",
  "শুধু মেস লক মোড": "Mess-Only Lock Mode",
  "(ব্যক্তিগত হিসাব লক)": "(Personal Ledger Locked)",
  "চালু করলে বন্ধুর হাতে ফোন দিলেও তিনি মেস ম্যানেজার থেকে বের হয়ে আপনার ব্যক্তিগত ব্যালেন্স, ওয়ালেট বা টিউশন আয় দেখতে পারবেন না।": "When enabled, friends using your phone can only view Mess Manager and cannot access your personal balances, wallets, or tuition income.",
  "আনলক করার ৪ সংখ্যার গোপন পিন দিন *": "Enter 4-Digit PIN to Unlock *",
  "৪ সংখ্যার পিন লিখুন": "Enter a 4-digit PIN",
  "৪ সংখ্যার পিন...": "4-digit PIN...",
  "পিন সঠিক হয়নি!": "Incorrect PIN!",
  "🔒 শুধু মেস মোড চালু করুন": "🔒 Enable Mess-Only Mode",
  "🔒 শুধু মেস মোড চালু হয়েছে — বের হতে পিন লাগবে": "🔒 Mess-Only Mode enabled — PIN required to exit",
  "🔓 মেস-অনলি লক বন্ধ হয়েছে": "🔓 Mess-Only Lock disabled",
  "মেস-অনলি লক আনলক": "Unlock Mess-Only Mode",
  "মেস ম্যানেজার থেকে বের হয়ে মূল অ্যাপে যেতে আপনার ৪ সংখ্যার পিন দিন:": "Enter your 4-digit PIN to exit Mess Manager and return to the main app:",
  "মেসে ফিরুন": "Back to Mess",
  "🔓 আনলক করুন": "🔓 Unlock",
  "আনলক": "Unlock",
  "আনলক করুন": "Unlock",
  "প্রো টুলস": "Pro Tools",
  "মেস প্রো টুলস": "Mess Pro Tools",
  "💵 ম্যানেজার ক্যাশবুক": "💵 Manager Cashbook",
  "📊 খাতভিত্তিক গ্রাফ": "📊 Expense Analytics",
  "🧾 মাসিক খরচ শিট": "🧾 Monthly Sheet",
  "🔍 অটো অডিট": "🔍 Auto Audit",
  "💾 শুধু মেস ব্যাকআপ": "💾 Mess-Only Backup",
  "⚡ সাব-মিটার ক্যালক": "⚡ Sub-Meter Calc",
  "🧹 বুয়ার অনুপস্থিতি": "🧹 Maid Absent Log",
  "📞 জরুরি নম্বর": "📞 Emergency Contacts",
  "📢 টু-লেট পোস্ট": "📢 To-Let Post",
  "📋 ম্যানেজার হ্যান্ডওভার রিপোর্ট": "📋 Manager Handover Report",
  "ম্যানেজার ক্যাশবুক (হাতে টাকার হিসাব)": "Manager Cashbook",
  "‹ প্রো টুলসে ফিরুন": "‹ Back to Pro Tools",
  "ক্যাশ ইন": "Cash In",
  "ক্যাশ আউট": "Cash Out",
  "হাতে ক্যাশ": "Cash in Hand",
  "টাকা জমা": "Cash Deposit",
  "দোকান বাকি শোধ": "Shop Credit Paid",
  "নগদ খরচ": "Cash Expense",
  "কমন বিল": "Common Bill",
  "সাময়িক ধার": "Temporary Loan",
  "এই মাসে কোনো নগদ লেনদেন নেই।": "No cash entries this month.",
  "খরচের খাতভিত্তিক বিশ্লেষণ": "Category Expense Analytics",
  "মিল রেট তুলনা": "Meal Rate Comparison",
  "মোট খরচ তুলনা": "Total Cost Comparison",
  "আগের ডেটা নেই": "No prior data",
  "খাতভিত্তিক ব্যয় বিভাজন": "Expense Breakdown",
  "খাবার বাজার": "Food & Grocery",
  "যাতায়াত / ভাড়া": "Transport / Fare",
  "ফিক্সড বিল": "Fixed Bills",
  "এই মাসে এখনো কোনো খরচ নেই।": "No expenses recorded this month.",
  "অটো অডিট ও ব্যালেন্স ভেরিফায়ার": "Auto Audit & Balance Verifier",
  "অডিট ফলাফল:": "Audit Result:",
  "✅ হিসাব ১০০% মিলেছে!": "✅ Accounts Balanced 100%!",
  "সদস্য বিদায় ক্লিয়ারেন্স": "Member Exit Clearance",
  "‹ সদস্য তালিকায় ফিরুন": "‹ Back to Members",
  "ক্লিয়ারেন্স স্লিপ শেয়ার করুন": "Share Clearance Slip",
  "সদস্যকে নিষ্ক্রিয় (Left) চিহ্নিত করুন": "Mark Member as Inactive (Left)",
  "গ্যাস, চাল ও তেলের স্টক ট্র্যাকার": "Gas, Rice & Oil Stock Tracker",
  "পণ্যের নাম *": "Item Name *",
  "+ নতুন স্টক শুরু করুন": "+ Start New Stock",
  "স্টক রেকর্ড যুক্ত হয়েছে": "Stock record added",
  "শেষ ✓": "Finished ✓",
  "গ্যাস সিলিন্ডার": "Gas Cylinder",
  "চালের বস্তা (২৫ কেজি)": "Rice Sack (25 kg)",
  "সয়াবিন তেল (৫ লিটার)": "Soybean Oil (5L)",
  "গ্যাস সিলিন্ডার বা চালের বস্তা কবে শুরু হলো তা এখানে ট্র্যাক করুন।": "Track how long each gas cylinder, rice sack, or oil bottle lasts.",
  "মেসের যৌথ সম্পদ খাতা": "Shared Mess Assets Ledger",
  "+ সম্পদ যুক্ত করুন": "+ Add Asset",
  "সম্পদ যুক্ত হয়েছে": "Asset added",
  "সম্পদ (যেমন: ফ্রিজ, ফিল্টার) *": "Asset (e.g. Fridge, Filter) *",
  "কে কিনেছে / সবার ভাগ": "Purchased by / Shared",
  "ফ্রিজ, ফিল্টার, রাইস কুকার ইত্যাদি যৌথ সম্পদের তালিকা রাখুন।": "Keep a permanent record of shared items like fridge, filter, or fans.",
  "লোন ও জরিমানা খাতা": "Mess Loans & Fines",
  "মেস ক্যাশ থেকে লোন": "Loan from Mess Cash",
  "জরিমানা (ডিউটি মিস/অন্যান্য)": "Fine (Missed Duty / Other)",
  "কারণ / নোট": "Reason / Note",
  "+ যুক্ত করুন (চূড়ান্ত বিলে অটো যোগ হবে)": "+ Add (Auto-included in final bill)",
  "রেকর্ড যুক্ত হয়েছে": "Record added",
  "এই মাসে কোনো লোন বা জরিমানা নেই।": "No loans or fines this month.",
  "লোন": "Loan",
  "জরিমানা": "Fine",
  "শুধু মেস ব্যাকআপ ও হ্যান্ডওভার": "Mess-Only Backup & Handover",
  "📤 শুধু এই মেসের ব্যাকআপ নিন (.json)": "📤 Export This Mess Only (.json)",
  "📥 মেস হ্যান্ডওভার ফাইল ইমপোর্ট করুন (.json)": "📥 Import Mess Handover File (.json)",
  "মেস ব্যাকআপ ফাইল ডাউনলোড হয়েছে!": "Mess backup file downloaded!",
  "মেস হ্যান্ডওভার ইমপোর্ট করবেন?": "Import mess handover file?",
  "বর্তমান সক্রিয় মেসের জায়গায় ফাইলটির মেস ডেটা বসে যাবে (আপনার ব্যক্তিগত আয়-ব্যয় একদম নিরাপদ থাকবে)।": "This will replace the active mess data with the file's data (your personal finances stay 100% untouched).",
  "সঠিক OrthoLipi মেস ব্যাকআপ (.json) ফাইল নয়": "Invalid Ortho Lipi mess backup (.json) file",
  "মেস ডেটা সফলভাবে ইমপোর্ট হয়েছে!": "Mess data imported successfully!",
  "ফাইল ইমপোর্ট করতে সমস্যা হয়েছে": "Failed to import file",
  "বিদ্যুৎ সাব-মিটার ক্যালকুলেটর": "Electricity Sub-Meter Calculator",
  "পূর্বের ইউনিট": "Previous Reading",
  "বর্তমান ইউনিট": "Current Reading",
  "প্রতি ইউনিট রেট (৳)": "Rate per Unit",
  "বিল হিসাব করে ফিক্সড বিলে যোগ করুন": "Calculate & Add to Fixed Bills",
  "পানির জার কাউন্টার": "Water Jar Counter",
  "পানির জার বিল": "Water Jar Bill",
  "+ ১ জার": "+ 1 Jar",
  "- ১ জার": "- 1 Jar",
  "ফিক্সড বিলে যোগ করুন": "Add to Fixed Bills",
  "বুয়ার অনুপস্থিতি লগ": "Maid Absence Log",
  "+ অনুপস্থিত": "+ Absent",
  "কোনো অনুপস্থিতি নেই।": "No absences logged.",
  "জরুরি কন্টাক্ট (বাড়িওয়ালা/ওয়াইফাই/গ্যাস)": "Emergency Contacts",
  "নাম/পদবি (যেমন: বাড়িওয়ালা)": "Name / Role (e.g. Landlord)",
  "+ নম্বর সেভ": "+ Save Contact",
  "টু-লেট (To-Let) পোস্ট জেনারেটর": "To-Let Post Generator",
  "খালি সিট": "Available Seat",
  "সিট ভাড়া (৳)": "Seat Rent",
  "ঠিকানা ও সুবিধা": "Address & Facilities",
  "রেডিমেড পোস্ট শেয়ার করুন": "Share Ready-Made Post",
  "দৈনিক খরচের ক্যাশ-মেমো (PNG)": "Daily Expense Cash Memo (PNG)",
  "মেস চূড়ান্ত হিসাব (ছবি কার্ড)": "Mess Summary Card (PNG)",
  "ছবি সেভ হয়েছে": "Image saved",
  "ছবি সেভ হয়েছে—গ্যালারি থেকে গ্রুপে শেয়ার করুন": "Image saved — share to group from Gallery",
  "বাসা ভাড়া": "House Rent",
  "বিদ্যুৎ বিল": "Electricity Bill",
  "গ্যাস বিল": "Gas Bill",
  "ওয়াইফাই বিল": "WiFi Bill",
  "বুয়া বিল": "Maid Bill",
  "ময়লা বিল": "Trash Bill",
  "পানির বিল": "Water Bill",
  "চাল": "Rice",
  "ডাল": "Lentils",
  "আলু": "Potato",
  "তেল": "Oil",
  "পেঁয়াজ": "Onion",
  "মাছ": "Fish",
  "মাংস": "Meat",
  "ডিম": "Eggs",
  "সবজি": "Vegetables",
  "মসলা": "Spices",
  "আটা": "Flour",
  "লবণ": "Salt",
  "সাবান/হারপিক": "Soap/Cleaner",
  "বাল্ব/অন্যান্য": "Bulb/Other",
  "মোম/আগরবাতি": "Candle/Incense",
  "+ স্টুডেন্ট": "+ Student",
  "✓ ব্যাচ হাজিরা": "✓ Batch Attendance",
  "⋮ মেনু": "⋮ Menu",
  "ব্যাচ": "Batch",
  "পজড": "Paused",
  "ছেড়েছে": "Left",
  "মোট প্রাপ্য": "Total Expected",
  "মোট আদায়": "Total Collected",
  "সর্বমোট বকেয়া": "Total Due",
  "✓ হাজিরা": "✓ Present",
  "৳ বেতন নিন": "৳ Collect Fee",
  "হাজিরা": "Attendance",
  "পেমেন্ট": "Payments",
  "এই তালিকায় কোনো শিক্ষার্থী নেই।": "No students in this list.",
  "আগে অন্তত একজন শিক্ষার্থী যোগ করুন": "Please add at least one student first",
  "ব্যাচ-ভিত্তিক বাল্ক হাজিরা": "Batch Bulk Attendance",
  "‹ মূল স্ক্রিনে ফিরুন": "‹ Back to Dashboard",
  "ব্যাচ নির্বাচন করুন": "Select Batch",
  "সব ব্যাচ স্টুডেন্ট": "All Batch Students",
  "সব সক্রিয় স্টুডেন্ট": "All Active Students",
  "আজ কী পড়ানো হলো": "Topic Taught Today",
  "আজ কী পড়ানো হলো (নোট)": "Topic Taught Today (Note)",
  "হোমওয়ার্ক": "Homework",
  "হোমওয়ার্ক (ঐচ্ছিক)": "Homework (Optional)",
  "✓ ১ ক্লিকে সবার হাজিরা সেভ করুন": "✓ Save Attendance in 1 Click",
  "এই ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই।": "No active students in this batch.",
  "অনুপস্থিত তালিকা ও নোটিশ": "Absent List & Guardian Alerts",
  "অনুপস্থিত শিক্ষার্থীদের অভিভাবককে ১ ক্লিকে জানান:": "Notify guardians of absent students in 1 click:",
  "💬 মেসেজ": "💬 Message",
  "নম্বর সেভ নেই": "No phone saved",
  "টিউশন ড্যাশবোর্ডে ফিরুন": "Back to Tuition Dashboard",
  "‹ প্রোফাইলে ফিরুন": "‹ Back to Profile",
  "‹ সব শিক্ষার্থী": "‹ All Students",
  "💬 টেক্সট রিপোর্ট": "💬 Text Report",
  "রিপোর্ট কার্ড (PNG) সেভ হয়েছে": "Report card (PNG) saved",
  "গার্ডিয়ান PDF রিপোর্ট কার্ড তৈরি হয়েছে!": "Guardian PDF report card created!",
  "ছবি সেভ হয়েছে—গ্যালারি থেকে অভিভাবককে পাঠান": "Image saved — send to guardian from Gallery",
  "ক্লাস টাইমার ও ঘণ্টাপ্রতি আয়": "Live Class Timer & Hourly Rate",
  "টাইমার চালু করুন": "Start Timer",
  "▶️ ক্লাস টাইমার শুরু": "▶️ Start Class Timer",
  "+ আজকের হাজিরা": "+ Log Today",
  "লাইভ টাইমার ক্লাস": "Live Timer Class",
  "ডট ক্যালেন্ডার": "Attendance Dot Calendar",
  "🟢 উপস্থিত": "🟢 Present",
  "🔴 অনুপস্থিত": "🔴 Absent",
  "🟡 ছুটি": "🟡 Leave",
  "🔵 এক্সট্রা/মেকআপ": "🔵 Extra/Makeup",
  "🟣 হলিডে": "🟣 Holiday",
  "উপস্থিত": "Present",
  "অনুপস্থিত": "Absent",
  "ছুটি": "Leave",
  "বকেয়া": "Due",
  "অগ্রিম": "Advance",
  "+ বেতন নিন": "+ Collect Fee",
  "+ শিট ফি": "+ Sheet Fee",
  "শিট/ম্যাটেরিয়াল ফি": "Sheet / Material Fee",
  "💬 রিমাইন্ডার": "💬 Reminder",
  "এখনো কোনো পেমেন্ট নেই।": "No payments recorded yet.",
  "📄 গার্ডিয়ান প্রগ্রেস রিপোর্ট কার্ড (PNG / PDF)": "📄 Guardian Progress Report Card (PNG / PDF)",
  "দুর্বল অধ্যায় (Weakness)": "Weak Topics / Focus Areas",
  "কোনো দুর্বল টপিক চিহ্নিত নেই।": "No weak topics marked.",
  "+ অধ্যায়": "+ Chapter",
  "নতুন অধ্যায়": "New Chapter",
  "কোনো অধ্যায় যোগ করা হয়নি।": "No chapters added yet.",
  "পরীক্ষা ও নম্বর": "Exams & Marks",
  "PDF কার্ড": "PDF Card",
  "+ নম্বর": "+ Marks",
  "এখনো কোনো পরীক্ষার নম্বর নেই।": "No exam marks recorded yet.",
  "চুক্তির শর্ত ও রোল": "Agreement & Roll No.",
  "কোনো চুক্তির নোট লেখা হয়নি।": "No agreement notes added.",
  "ডিজিটাল অ্যাডমিশন স্লিপ শেয়ার": "Share Digital Admission Slip",
  "+ যাতায়াত খরচ": "+ Transport Cost",
  "যাতায়াত ভাড়া": "Transport Fare",
  "+ মিডিয়া ফি": "+ Media Fee",
  "মিডিয়া ফি": "Media Fee",
  "+ প্রক্সি লগ": "+ Proxy Log",
  "প্রক্সি টিচার": "Proxy Teacher",
  "+ মিটিং নোট": "+ Meeting Note",
  "গার্ডিয়ান মিটিং নোট": "Guardian Meeting Note",
  "হাজিরা ও ক্লাস নোট": "Attendance & Class Note",
  "উপস্থিত (Present)": "Present",
  "অনুপস্থিত (Absent)": "Absent",
  "ছুটি (Leave)": "Leave",
  "এক্সট্রা ক্লাস": "Extra Class",
  "মেকআপ ক্লাস": "Makeup Class",
  "হাজিরা সেভ করুন": "Save Attendance",
  "হাজিরা সেভ হয়েছে": "Attendance saved",
  "আজকের হাজিরা বাতিল করা হয়েছে": "Today's attendance removed",
  "টিউশন পজ করা হয়েছে (৩০-দিনের কাউন্টার স্থগিত)": "Tuition paused (30-day cycle suspended)",
  "টিউশন পুনরায় চালু হয়েছে (৩০-দিনের কাউন্টার সচল)": "Tuition resumed (30-day cycle active)",
  "প্রাপ্ত টাকা (৳)": "Amount Received",
  "ছাড় / ডিসকাউন্ট (৳)": "Discount",
  "পেমেন্ট ধরন": "Payment Type",
  "মাসিক বেতন": "Monthly Fee",
  "বেতন জমা": "Fee Paid",
  "🎁 বোনাস": "🎁 Bonus",
  "মাধ্যম": "Method",
  "TrxID (ঐচ্ছিক)": "TrxID (Optional)",
  "ওয়ালেট সিঙ্ক": "Sync Wallet",
  "মূল আয়-ব্যয় খাতায় অটো যোগ করুন": "Auto-add to main income records",
  "বেতন সেভ ও রিসিট দেখুন": "Save & View Receipt",
  "মানি রিসিট": "Money Receipt",
  "ডিজিটাল মানি রিসিট": "Digital Money Receipt",
  "WhatsApp-এ রিসিট পাঠান": "Send Receipt on WhatsApp",
  "নতুন শিক্ষার্থী / টিউশন": "Add Student / Tuition",
  "শিক্ষার্থী এডিট": "Edit Student",
  "শিক্ষার্থী মুছবেন?": "Delete student?",
  "এই শিক্ষার্থীর সব রেকর্ড মুছে যাবে।": "All records for this student will be deleted.",
  "শিক্ষার্থীর নাম *": "Student Name *",
  "বেতন (৳) *": "Monthly Fee *",
  "হোম টিউশন": "Home Tuition",
  "ব্যাচ স্টুডেন্ট": "Batch Student",
  "বিলিং সিস্টেম": "Billing Cycle",
  "প্রতি ৩০ দিনে ১ মাস": "Every 30 Days (Rolling)",
  "নির্দিষ্ট ক্লাসে ১ মাস": "Per Class Cycle",
  "ক্লাস ভিত্তিক": "Per Class Rate",
  "প্যাকেজ / কন্ট্রাক্ট": "Fixed Package / Contract",
  "ভর্তির তারিখ": "Joining Date",
  "মাসে ক্লাস (ক্লাস সাইকেলে)": "Classes per Month",
  "পড়ানোর বার নির্বাচন করুন": "Select Teaching Days",
  "আরও তথ্য (ঐচ্ছিক: ব্যাচ, ফোন, সময়, ম্যাপ, চুক্তি)": "More Details (Batch, Phone, Time, Map, Agreement)",
  "ব্যাচ / শ্রেণি": "Batch / Class",
  "ক্লাসের সময়": "Class Time",
  "অভিভাবকের ফোন": "Guardian Phone",
  "বোর্ড পরীক্ষার তারিখ": "Board Exam Date",
  "রোল নম্বর ও ম্যাপ লিংক": "Roll No. & Map Link",
  "চুক্তির শর্ত (Agreement)": "Agreement Terms",
  "টিউশন প্রো মেনু": "Tuition Pro Menu",
  "✅ ব্যাচ-ভিত্তিক ১-ক্লিক বাল্ক হাজিরা": "✅ 1-Click Batch Bulk Attendance",
  "🎉 ছুটি যোগ": "🎉 Add Holiday",
  "ছুটির দিন": "Holiday",
  "🏠 রুম ও খরচ": "🏠 Room & Costs",
  "রুম ভাড়া / খরচ": "Room Rent / Overhead",
  "📢 বাল্ক নোটিশ": "📢 Bulk Notice",
  "🏆 ব্যাচ মেধাতালিকা": "🏆 Batch Merit List",
  "📥 Excel/CSV ডাউনলোড": "📥 Export Excel/CSV",
  "টিউশন CSV ফাইল ডাউনলোড হয়েছে": "Tuition CSV file downloaded",
  "ডেমো ক্লাস ও ইনকোয়ারি": "Demo Classes & Leads",
  "+ নতুন ডেমো ক্লাস / ইনকোয়ারি": "+ Add Demo Class / Lead",
  "ডেমো স্টুডেন্টের নাম": "Demo student name",
  "কোনো ডেমো ক্লাস নেই।": "No demo classes logged.",
  "বাল্ক নোটিশ জেনারেটর": "Bulk Notice Generator",
  "WhatsApp গ্রুপে শেয়ার করুন": "Share to WhatsApp Group",
  "অটো মেধাতালিকা": "Auto Merit List",
  "মেধাতালিকা শেয়ার করুন": "Share Merit List",
  "পরীক্ষার নম্বর যোগ": "Add Exam Marks",
  "পরীক্ষার নাম / অধ্যায়": "Exam Name / Chapter",
  "প্রাপ্ত নম্বর": "Marks Obtained",
  "মোট নম্বর": "Total Marks",
  "নম্বর সেভ করুন": "Save Marks",
  "দুর্বল অধ্যায় (কমা দিয়ে লিখুন)": "Weak Topics (comma-separated)",
  "বিবরণ / নাম": "Description / Title",
  "শেষ করুন": "Finish",
  "শিক্ষার্থীর প্রগ্রেস রিপোর্ট কার্ড": "Student Progress Report Card",
  "প্রগ্রেস রিপোর্ট কার্ড": "Progress Report Card",
  "মোট উপস্থিতি": "Total Attendance",
  "পরীক্ষার গড়": "Exam Average",
  "সিলেবাস সম্পন্ন": "Syllabus Completed",
  "বেতন অবস্থা": "Fee Status",
  "সাম্প্রতিক পরীক্ষার ফলাফল": "Recent Exam Results",
  "পরীক্ষা / অধ্যায়": "Exam / Chapter",
  "নম্বর": "Marks",
  "গ্রেড": "Grade",
  "এখনো কোনো পরীক্ষার নম্বর যুক্ত করা হয়নি।": "No exam marks added yet.",
  "বিশেষ নজর দেওয়ার অধ্যায় (Weakness / Focus):": "Focus Areas / Weak Topics:",
  "সব অধ্যায়ে ভালো অগ্রগতি চলছে — নিয়মিত অনুশীলন চালিয়ে যাও।": "Making steady progress across all chapters — keep practicing regularly.",
  "অ্যাপিয়ারেন্স ও ডিসপ্লে": "Appearance & Display",
  "ডার্ক মোড": "Dark Mode",
  "চোখের আরামের জন্য অন্ধকার থিম": "Dark theme for comfortable viewing",
  "অ্যাপের ভাষা": "App Language",
  "বাংলা সংখ্যা (৳ ১,৫০০)": "Bangla Numerals",
  "বন্ধ করলে ইংরেজি সংখ্যা (৳ 1,500) দেখাবে": "Turn off for English numerals (1,500)",
  "হালকা ভাইব্রেশন": "Haptic Feedback",
  "বাটন ও সোয়াইপে নেটিভ অনুভূতি": "Subtle vibration on taps & swipes",
  "থিম ও বাটন রঙ": "Theme & Accent Color",
  "থিম ও বাটন রঙ (24টি)": "Theme & Accent Color (24)",
  "24টি প্রিমিয়াম রঙ থেকে বেছে নিন": "Choose from 24 premium colors",
  "৬টি প্রিমিয়াম থিম থেকে বেছে নিন": "Choose from 6 premium themes",
  "অ্যাপবার রঙ নির্বাচন": "Top-Bar Color Theme",
  "অ্যাপবার থিম পরিবর্তন হয়েছে": "Theme updated",
  "টপ বার ডাইনামিক থিম": "Dynamic Top-Bar Scene",
  "টপ বার ডাইনামিক থিম (54টি)": "Dynamic Top-Bar Scenes (54)",
  "54টি 3D অ্যানিমেটেড দৃশ্য ও অটো চেঞ্জ": "54 animated 3D scenes & auto-rotate",
  "✨ অটোমেটিক চেঞ্জ": "✨ Auto-Rotate",
  "প্রতিবার অ্যাপ খুললে ভিন্ন একটি 3D থিম আসবে": "Switch to a fresh 3D scene every time you open the app",
  "অটোমেটিক থিম চেঞ্জ চালু হয়েছে": "Auto scene rotation enabled",
  "প্রকৃতি ও পাহাড়": "Nature & Mountains",
  "সমুদ্র ও আকাশ": "Ocean & Sky",
  "রাত ও মহাকাশ": "Night & Space",
  "প্রিমিয়াম 3D": "Premium 3D",
  "এমেরাল্ড": "Emerald",
  "ওশান ব্লু": "Ocean Blue",
  "রয়্যাল পার্পল": "Royal Purple",
  "রোজ রেড": "Rose Red",
  "সানসেট অরেঞ্জ": "Sunset Orange",
  "সানসেট": "Sunset",
  "টিল গ্রিন": "Teal Green",
  "ইন্ডিগো": "Indigo",
  "ভায়োলেট": "Violet",
  "ক্রিমসন": "Crimson",
  "অ্যাম্বার": "Amber",
  "গোল্ডেন": "Golden",
  "সায়ান": "Cyan",
  "স্কাই ব্লু": "Sky Blue",
  "কোরাল": "Coral",
  "ম্যাজেন্টা": "Magenta",
  "হট পিঙ্ক": "Hot Pink",
  "ফরেস্ট": "Forest",
  "অলিভ গ্রিন": "Olive Green",
  "মিন্ট": "Mint",
  "কোবাল্ট": "Cobalt",
  "প্লাম": "Plum",
  "ব্রোঞ্জ": "Bronze",
  "রুবি": "Ruby",
  "স্লেট ডার্ক": "Slate Dark",
  "সবুজ উপত্যকা": "Green Valley",
  "হিমালয় ভোর": "Himalayan Dawn",
  "সূর্যাস্তের পাহাড়": "Sunset Peaks",
  "জোনাকি বন": "Firefly Forest",
  "সোনালী মরুভূমি": "Golden Desert",
  "সাকুরা বসন্ত": "Sakura Spring",
  "মায়াবী অরণ্য": "Mystic Woods",
  "শরতের বিকেল": "Autumn Afternoon",
  "সোনালী পাতা": "Golden Leaves",
  "রক্তিম অরণ্য": "Crimson Forest",
  "বসন্ত সন্ধ্যা": "Spring Dusk",
  "তুষারপাত": "Snowfall",
  "শিশির সকাল": "Dewy Morning",
  "গভীর সমুদ্র": "Deep Ocean",
  "সাগরতীরে সূর্যাস্ত": "Beach Sunset",
  "নীল লেগুন": "Blue Lagoon",
  "কোরাল সাগর": "Coral Sea",
  "মেঘমালার আকাশ": "Cloudy Sky",
  "ল্যাভেন্ডার আকাশ": "Lavender Sky",
  "মুক্তা সাগর": "Pearl Sea",
  "মধ্যরাতের ঢেউ": "Midnight Waves",
  "পান্না তরঙ্গ": "Emerald Waves",
  "রুবি ওয়েভ": "Ruby Wave",
  "সোনালী ঢেউ": "Golden Wave",
  "অর্কিড প্রবাহ": "Orchid Flow",
  "মিল্কিওয়ে গ্যালাক্সি": "Milky Way Galaxy",
  "নর্দার্ন অরোরা": "Northern Aurora",
  "পূর্ণিমার রাত": "Full Moon Night",
  "কসমিক নেবুলা": "Cosmic Nebula",
  "রক্তিম চাঁদ": "Blood Moon",
  "বেগুনি নিশি": "Violet Night",
  "তুষার রাত": "Snowy Night",
  "সোনালী চাঁদ": "Golden Moon",
  "আর্কটিক লাইটস": "Arctic Lights",
  "সুবর্ণ অরোরা": "Golden Aurora",
  "গোলাপী অরোরা": "Pink Aurora",
  "সবুজ জ্যোৎস্না": "Emerald Moonlight",
  "এমেরাল্ড গ্যালাক্সি": "Emerald Galaxy",
  "সোলার নোভা": "Solar Nova",
  "সাইবার নিওন 3D": "Cyber Neon 3D",
  "রয়্যাল গোল্ড 3D": "Royal Gold 3D",
  "ব্ল্যাক গোল্ড 3D": "Black Gold 3D",
  "ক্রিস্টাল এমেরাল্ড": "Crystal Emerald",
  "স্যাফায়ার প্রিজম": "Sapphire Prism",
  "অ্যামেথিস্ট 3D": "Amethyst 3D",
  "রোজ কোয়ার্টজ 3D": "Rose Quartz 3D",
  "গ্লাস অর্ব 3D": "Glass Orb 3D",
  "ভেলভেট অর্ব 3D": "Velvet Orb 3D",
  "কোবাল্ট গ্লো 3D": "Cobalt Glow 3D",
  "ডায়মন্ড রুবি 3D": "Diamond Ruby 3D",
  "জেড স্টোন 3D": "Jade Stone 3D",
  "গ্লোয়িং সান 3D": "Glowing Sun 3D",
  "রয়্যাল সিল্ক": "Royal Silk",
  "মিস্টিক গ্রে": "Mystic Gray",
  "লেখার সাইজ (বড়দের জন্য আরামদায়ক)": "Font Size",
  "লেখার সাইজ পরিবর্তন হয়েছে": "Font size updated",
  "হিসাবের সাইকেল ও নিরাপত্তা": "Billing Cycle & Security",
  "মাস শুরুর তারিখ": "Month Start Date",
  "বেতন বা হাতখরচ পাওয়ার দিন অনুযায়ী": "Align with salary or allowance day",
  "সিকিউরিটি পিন লক ও রিকভারি": "PIN Lock & Recovery",
  "সিকিউরিটি পিন ও রিকভারি": "Security PIN & Recovery",
  "অ্যাপ সুরক্ষিত রাখতে পিন সেট করুন": "Set a PIN to protect your app",
  "পিন চালু আছে (রিকভারিসহ)": "PIN enabled (with recovery)",
  "৪ সংখ্যার পিন চালু আছে": "4-digit PIN is enabled",
  "৪ সংখ্যার পিনের সাথে একটি গোপন প্রশ্ন সেট করে রাখুন, যাতে ভবিষ্যতে পিন ভুলে গেলেও ডেটা না হারিয়েই আনলক করতে পারেন।": "Set a security question with your 4-digit PIN so you can recover access without losing data.",
  "নতুন ৪ সংখ্যার পিন": "New 4-Digit PIN",
  "পুনরায় পিন লিখুন": "Confirm PIN",
  "আবার লিখুন": "Re-enter PIN",
  "গোপন রিকভারি প্রশ্ন (পিন ভুলে গেলে কাজে লাগবে)": "Secret Recovery Question (if you forget PIN)",
  "গোপন প্রশ্নের উত্তর": "Recovery Answer",
  "পিন লক চালু করুন": "Enable PIN Lock",
  "পিন ও রিকভারি আপডেট করুন": "Update PIN & Recovery",
  "পিন বন্ধ করুন": "Disable PIN",
  "এখনই লক করুন": "Lock Now",
  "পিন লক বন্ধ করবেন?": "Disable PIN lock?",
  "পিন বন্ধ করলে সরাসরি অ্যাপ খোলা যাবে।": "The app will open directly without asking for a PIN.",
  "সিকিউরিটি পিন ও রিকভারি চালু হয়েছে": "Security PIN & recovery enabled",
  "সিকিউরিটি পিন বন্ধ করা হয়েছে": "Security PIN disabled",
  "অনুগ্রহ করে ঠিক ৪টি সংখ্যা লিখুন": "Please enter exactly 4 digits",
  "দুটি পিন এক হয়নি, আবার লিখুন": "PINs do not match, try again",
  "গোপন প্রশ্ন ও উত্তর লিখুন": "Enter a recovery question and answer",
  "পিন সঠিক নয়! আবার চেষ্টা করুন।": "Incorrect PIN! Please try again.",
  "আপনার গোপন প্রশ্ন:": "Your Security Question:",
  "সঠিক উত্তর লিখুন": "Enter your answer",
  "উত্তর সঠিক হয়নি, আবার চেষ্টা করুন।": "Incorrect answer, try again.",
  "পিন রিসেট হয়েছে! সেটিংস থেকে নতুন পিন দিন।": "PIN reset! Set a new PIN in Settings.",
  "হোম উইজেট কাস্টমাইজ": "Customize Home Widgets",
  "ড্যাশবোর্ডের কার্ড চালু/বন্ধ ও সাজানো": "Show, hide & reorder dashboard cards",
  "ওয়েলকাম সেটআপ আবার দেখুন": "Re-run Welcome Setup",
  "নাম, রঙ ও শুরুর ব্যালেন্স দ্রুত সাজান": "Update name, theme & starting balance",
  "ডেটা ব্যাকআপ ও রিস্টোর": "Data Backup & Restore",
  "ডেটা ব্যাকআপ ও রিস্টোর (Pro)": "Data Backup & Restore (Pro)",
  "ডেটা ব্যাকআপ ও PDF": "Data Backup & PDF",
  "JSON ও PDF ব্যাকআপ, রিস্টোর ও রিসেট": "JSON & PDF backup, restore & reset",
  "JSON ও PDF ব্যাকআপ এবং রিস্টোর": "JSON & PDF Backup and Restore",
  "আপনার সকল হিসাব সম্পূর্ণ অফলাইনে ফোনেই সুরক্ষিত থাকে।": "All your records stay safely stored 100% offline on your device.",
  "আপনার হিসাব ১০০% অফলাইনে ফোনেই সুরক্ষিত থাকে।": "All your records stay safely stored 100% offline on your device.",
  "ব্যাকআপ নিন (.json)": "Export Backup (.json)",
  "💾 সম্পূর্ণ ব্যাকআপ নিন (.json)": "💾 Full Backup (.json)",
  "📄 PDF ব্যাকআপ ডাউনলোড (.pdf)": "📄 Download PDF Backup (.pdf)",
  "📥 ব্যাকআপ ফাইল রিস্টোর করুন (.json)": "📥 Restore Backup File (.json)",
  "রিস্টোর করুন": "Restore",
  "ব্যাকআপ রিস্টোর করবেন?": "Restore backup?",
  "রিস্টোর করলে বর্তমান ডেটার জায়গায় ব্যাকআপ ফাইলের ডেটা বসে যাবে।": "Restoring will replace current data with the backup file.",
  "রিস্টোর করার আগে ফাইলটি যাচাই করা হবে এবং সমস্যা হলে আগের ডেটা অটো ফেরত আসবে।": "The file will be validated first; if anything fails, your existing data stays intact.",
  "সকল ডেটা সফলভাবে রিস্টোর হয়েছে!": "All data restored successfully!",
  "PDF ব্যাকআপ তৈরি হচ্ছে...": "Generating PDF backup...",
  "PDF ব্যাকআপ সফলভাবে তৈরি হয়েছে!": "PDF backup created successfully!",
  "ব্যাকআপ তৈরি করতে সমস্যা হয়েছে": "Failed to create backup",
  "সঠিক ব্যাকআপ ফাইল নয়": "Invalid backup file",
  "সঠিক ব্যাকআপ (.json) ফাইল নির্বাচন করুন": "Please select a valid backup (.json) file",
  "সঠিক OrthoLipi ব্যাকআপ (.json) ফাইল নির্বাচন করুন": "Please select a valid Ortho Lipi backup (.json) file",
  "এটি সঠিক অর্থলিপি (Ortho Lipi) ব্যাকআপ ফাইল নয়": "Not a valid Ortho Lipi backup file",
  "ব্যাকআপ ফাইলটি বৈধ JSON নয়": "Backup file is not valid JSON",
  "ব্যাকআপ ফাইলে কোনো অ্যাকাউন্ট ডেটা নেই": "No account data found in backup file",
  "রিস্টোর ব্যর্থ হয়েছে—আপনার আগের ডেটা নিরাপদে ফিরিয়ে আনা হয়েছে": "Restore failed — your previous data has been safely preserved",
  "সব ডেটা মুছে নতুন শুরু করুন": "Erase All Data & Reset",
  "সব ডেটা মুছে ফেলবেন?": "Erase all data?",
  "সতর্কতা: আপনার সকল আয়-ব্যয়, ওয়ালেট, বাজার লিস্ট, নোট ও টাস্ক স্থায়ীভাবে মুছে যাবে!": "Warning: All transactions, wallets, lists, notes, and tasks will be permanently erased!",
  "অ্যাপ সম্পূর্ণ রিসেট করা হয়েছে": "App completely reset",
  "প্রোফাইল এডিট করতে ট্যাপ করুন": "Tap to edit profile",
  "রেটিং, রিভিউ ও সাপোর্ট": "Ratings, Reviews & Support",
  "রেটিং, রিভিউ ও সাপোর্ট হাব": "Ratings, Reviews & Support Hub",
  "রিভিউ, ফিচার ভোট ও সাপোর্ট": "Reviews, Feature Votes & Support",
  "রেটিং দিন • ফিচার ভোট • সরাসরি যোগাযোগ": "Rate app • Vote features • Direct support",
  "স্টোরেজ, ট্র্যাশ ও মেইনটেন্যান্স": "Storage, Trash & Maintenance",
  "সিকিউরিটি ও প্রাইভেসি কন্ট্রোল": "Security & Privacy Controls",
  "অটো-লক • বায়োমেট্রিক • স্টার্টআপ প্রাইভেসি • ব্যাকআপ রিমাইন্ডার": "Auto-lock • Biometric • Startup privacy • Backup reminder",
  "অ্যাপ প্রেফারেন্স ও ব্যবহারবিধি": "App Preferences & Guide",
  "রিমাইন্ডার, শেয়ার ও নীতিমালা": "Reminder, Share & Policy",
  "দৈনিক হিসাব রিমাইন্ডার": "Daily Expense Reminder",
  "প্রতিদিন নির্দিষ্ট সময়ে হিসাব লেখার নোটিফিকেশন": "Daily notification to log expenses",
  "প্রতিদিন নির্দিষ্ট সময়ে নোটিফিকেশন": "Daily reminder at your chosen time",
  "দৈনিক রিমাইন্ডার বন্ধ করা হয়েছে": "Daily reminder disabled",
  "নোটিফিকেশন অনুমতি দেওয়া হয়নি": "Notification permission not granted",
  "বন্ধুদের সাথে অ্যাপ শেয়ার করুন": "Share App with Friends",
  "বন্ধুদের সাথে শেয়ার করুন": "Share with Friends",
  "অর্থলিপি ডাউনলোড লিংক শেয়ার করুন": "Share Ortho Lipi download link",
  "গোপনীয়তা নীতি": "Privacy Policy",
  "আপনার ডেটা কীভাবে সুরক্ষিত থাকে": "How your data stays private",
  "ডেভেলপার পরিচিতি": "About Developer",
  "অর্থলিপি-এর নির্মাতা ও যোগাযোগ": "Creator & Contact Info",
  "অ্যাপ নির্মাতা ও ডেভেলপার": "App Creator & Developer",
  "দৈনন্দিন আয়-ব্যয়, টিউশন ও মেসের হিসাব সহজ, নির্ভুল ও সম্পূর্ণ অফলাইনে রাখার জন্য \"অর্থলিপি\" (OrthoLipi) তৈরি করা হয়েছে।": "Ortho Lipi was built to make daily finance, tuition, and mess tracking simple, accurate, and 100% offline.",
  "১. ১০০% অফলাইন ডেটা সুরক্ষা:": "1. 100% Offline Data Privacy:",
  "আপনার সকল আয়-ব্যয়, ওয়ালেট, দেনা-পাওনা, টিউশন ও মেসের হিসাব শুধুমাত্র আপনার নিজের ফোনের ভেতরেই (IndexedDB) সংরক্ষিত থাকে।": "All your finances, wallets, debts, tuition, and mess records are stored exclusively on your device (IndexedDB).",
  "২. কোনো আর্থিক তথ্য সংগ্রহ করা হয় না:": "2. Zero Financial Data Collection:",
  "আপনার কোনো লেনদেন, টাকার পরিমাণ বা রিসিট ছবি কখনোই কোনো অনলাইন সার্ভারে পাঠানো হয় না।": "Your transactions, amounts, and receipt photos are never sent to any online server.",
  "৩. অ্যাপ পারমিশন:": "3. App Permissions:",
  "আপনি দৈনিক রিমাইন্ডার চালু করলেই কেবল নোটিফিকেশন পারমিশন ব্যবহৃত হয় এবং ব্যাকআপ/রিপোর্ট শেয়ার করার সময় শেয়ার পারমিশন কাজ করে।": "Notification permission is only used for daily reminders, and share permission is only used when exporting backups or reports.",
  "৪. সম্পূর্ণ নিয়ন্ত্রণ আপনার হাতে:": "4. Full Control in Your Hands:",
  "আপনি যেকোনো সময় সেটিংস থেকে JSON ব্যাকআপ নিতে অথবা সব ডেটা স্থায়ীভাবে মুছে ফেলতে পারবেন।": "You can export a JSON backup or permanently erase all data anytime from Settings.",
  "মতামত বা সমস্যা জানান": "Send Feedback or Report Issue",
  "সরাসরি ডেভেলপারকে ফিডব্যাক পাঠান": "Send feedback directly to the developer",
  "মতামতের ধরন": "Feedback Type",
  "⭐ সাধারণ মতামত": "⭐ General Feedback",
  "🐛 কোনো সমস্যা / বাগ রিপোর্ট": "🐛 Bug / Issue Report",
  "💡 নতুন ফিচারের পরামর্শ": "💡 Feature Suggestion",
  "হোয়াটসঅ্যাপে পাঠান": "Send via WhatsApp",
  "ইমেইলে পাঠান": "Send via Email",
  "গুগল ড্রাইভ থেকে ডাউনলোড": "Download from Google Drive",
  "টেলিগ্রাম থেকে আপডেট নিন": "Get Updates on Telegram",
  "হোয়াটসঅ্যাপ থেকে আপডেট নিন": "Get Updates on WhatsApp",
  "ড্রাইভ, টেলিগ্রাম বা হোয়াটসঅ্যাপ থেকে আপডেট নিন।": "Download the latest update from Drive, Telegram, or WhatsApp.",
  "হোয়াটসঅ্যাপ": "WhatsApp",
  "টেলিগ্রাম": "Telegram",
  "ইমেইল": "Email",
  "ফেসবুক": "Facebook",
  "অনুগ্রহ করে আপনার বার্তা লিখুন": "Please enter your message",
  "অ্যাপ থেকে বের হতে আবার ব্যাক চাপুন": "Press back again to exit the app",
  "অ্যাপ লোড করতে সমস্যা হয়েছে, পেজ রিলোড করুন": "Failed to load app, please reload",
  "IndexedDB ওপেন করা যায়নি": "Could not open local database",
  "অটো ডার্ক মোড": "Auto Dark Mode",
  "সিস্টেম বেছে নিলে ফোনের থিম অনুযায়ী অটো বদলাবে": "Follows your phone theme automatically on System",
  "থিম মোড আপডেট হয়েছে": "Theme mode updated",
  "লাইট": "Light",
  "ডার্ক": "Dark",
  "সিস্টেম": "System",
  "কারেন্সি / মুদ্রা সিম্বল": "Currency Symbol",
  "টাকা (BDT)": "Taka (BDT)",
  "ডলার (USD)": "Dollar (USD)",
  "রুপি (INR)": "Rupee (INR)",
  "রিয়াল (SAR)": "Riyal (SAR)",
  "দিরহাম (AED)": "Dirham (AED)",
  "পাউন্ড (GBP)": "Pound (GBP)",
  "ইউরো (EUR)": "Euro (EUR)",
  "কাস্টম সিম্বল (যেমন: MYR)": "Custom symbol (e.g. MYR)",
  "ডিফল্ট স্টার্টআপ স্ক্রিন": "Default Startup Screen",
  "অ্যাপ খুললে প্রথমে যা দেখাবে": "Screen shown when app launches",
  "ডিফল্ট কুইক ওয়ালেট": "Default Quick Wallet",
  "নতুন লেনদেনে আগে সিলেক্ট থাকবে": "Pre-selected wallet for new entries",
  "স্বয়ংক্রিয়": "Automatic",
  "(অটো সিলেক্ট)": "(Auto Select)",
  "অ্যাপ অনুযায়ী": "Follow App Theme",
  "পারফরম্যান্স / লাইট মোড": "Performance / Lite Mode",
  "3D অ্যানিমেশন বন্ধ করে ব্যাটারি ও স্পিড বাঁচান": "Disable 3D animations to save battery & speed",
  "লাইট পারফরম্যান্স মোড চালু হয়েছে": "Lite performance mode enabled",
  "ফুল অ্যানিমেশন মোড চালু হয়েছে": "Full animation mode enabled",
  "১০০% অফলাইন (জিরো-নেটওয়ার্ক)": "100% Offline (Zero-Network)",
  "সব ব্যাকগ্রাউন্ড অনলাইন কল স্থায়ীভাবে বন্ধ রাখুন": "Permanently stop all background network calls",
  "১০০% অফলাইন জিরো-নেটওয়ার্ক মোড চালু হয়েছে": "100% Offline Zero-Network mode enabled",
  "অনলাইন সিঙ্ক পুনরায় চালু হয়েছে": "Online sync re-enabled",
  "📖 অফলাইন ব্যবহারবিধি (মিনি গাইড)": "📖 Offline User Guide",
  "অফলাইন ব্যবহারবিধি (মিনি গাইড)": "Offline User Guide",
  "📩 SMS স্মার্ট পেস্ট ও ভয়েস এন্ট্রি": "📩 Smart SMS Paste & Voice Entry",
  "নতুন লেনদেন (+) ফর্মে “SMS পেস্ট” বাটনে চাপলে বিকাশ/নগদ/ব্যাংক SMS থেকে অটো টাকা ও TrxID বসে যাবে। “বাংলা ভয়েস” বাটনে মুখে বললেই হিসাব যুক্ত হবে।": "Tap \"Paste SMS\" in Add Transaction (+) to auto-extract amounts & TrxID from bKash/Nagad/Bank SMS, or tap \"Voice Entry\" to dictate.",
  "🍽️ মেস ম্যানেজার (মিল ও সমান ভাগ)": "🍽️ Mess Manager (Meal & Equal Split)",
  "🎓 টিউশন ৩০-দিন সাইকেল ও ব্যাচ হাজিরা": "🎓 Tuition 30-Day Cycle & Batch Attendance",
  "ভর্তির তারিখ থেকে প্রতি ৩০ দিনে ১ মাস অটো হিসাব হয়। ব্যাচের জন্য ওপরে “✓ ব্যাচ হাজিরা” দিয়ে ১ ক্লিকে সবার হাজিরা দিন এবং “📄” বাটন থেকে গার্ডিয়ান PDF রিপোর্ট কার্ড পাঠান।": "30-day rolling billing starts from joining date. Use \"✓ Batch Attendance\" for 1-click roll call and \"📄\" to send Guardian PDF Report Cards.",
  "📅 কাস্টম মাস শুরুর তারিখ": "📅 Custom Month Start Date",
  "মাসের ৫ বা ১০ তারিখে বেতন বা হাতখরচ পেলে সেটিংসে “মাস শুরুর তারিখ” বদলে নিন—সব মাসিক রিপোর্ট সেই সাইকেল অনুযায়ী হিসাব হবে।": "If you receive salary or allowance on the 5th or 10th, change \"Month Start Date\" in Settings so all monthly reports align with your cycle.",
  "🔐 ৫–৬ বছরের ডেটা সুরক্ষা": "🔐 Long-Term Data Protection",
  "৪ সংখ্যার সিকিউরিটি পিন": "4-Digit Security PIN",
  "চালু আছে (রিকভারি প্রশ্নসহ)": "Enabled (with recovery question)",
  "অটো-লক টাইমার": "Auto-Lock Timer",
  "অ্যাপ মিনিমাইজ করলে কতক্ষণ পর লক হবে": "Lock app after minimizing",
  "সাথে সাথে": "Immediately",
  "১ মিনিট পর": "After 1 min",
  "৫ মিনিট পর": "After 5 mins",
  "ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক লক": "Fingerprint / Biometric Lock",
  "পিন চালু থাকলে ফিঙ্গারপ্রিন্টে আনলক": "Unlock with fingerprint when PIN is enabled",
  "বায়োমেট্রিক চালু করতে আগে ৪ সংখ্যার পিন চালু করুন": "Enable a 4-digit PIN first to turn on Biometric Lock",
  "বায়োমেট্রিক আনলক চালু হয়েছে": "Biometric unlock enabled",
  "বায়োমেট্রিক বন্ধ করা হয়েছে": "Biometric unlock disabled",
  "স্টার্টআপে প্রাইভেসি মোড": "Privacy Mode on Startup",
  "অ্যাপ খুললেই সব ব্যালেন্স লুকানো থাকবে": "Hide all balances whenever app opens",
  "ব্যাকআপ রিমাইন্ডার শিডিউল": "Backup Reminder Schedule",
  "কতদিন পর পর ব্যাকআপের কথা মনে করাবে": "How often to remind you to back up",
  "৭ দিন পর": "Every 7 days",
  "১৫ দিন পর": "Every 15 days",
  "৩০ দিন পর": "Every 30 days",
  "মোট ডেটাবেস সাইজ": "Total Database Size",
  "মোট সংরক্ষিত লেনদেন": "Total Saved Transactions",
  "মোট সংরক্ষিত লেনদেন:": "Total Saved Transactions:",
  "🗑️ ট্র্যাশ বিন (৩০ দিনের রিসাইকেল বিন)": "🗑️ Trash Bin (30-Day Recycle Bin)",
  "ভুল করে মুছে ফেলা লেনদেন, নোট, টাস্ক, স্টুডেন্ট বা মেস রেকর্ড ৩০ দিন পর্যন্ত এখান থেকে ফেরত আনতে পারবেন।": "Recover accidentally deleted transactions, notes, tasks, students, or mess records for up to 30 days.",
  "ট্র্যাশ বিন খুলুন": "Open Trash Bin",
  "‹ স্টোরেজে ফিরুন": "‹ Back to Storage",
  "ট্র্যাশ বিন একদম খালি আছে।": "Trash bin is completely empty.",
  "ট্র্যাশ বিন খালি করবেন?": "Empty Trash Bin?",
  "ট্র্যাশে থাকা সব আইটেম স্থায়ীভাবে মুছে যাবে।": "All items in Trash will be permanently deleted.",
  "ট্র্যাশ বিন খালি করা হয়েছে": "Trash Bin emptied",
  "টাস্ক": "Tasks",
  "টিউশন শিক্ষার্থী": "Tuition Students",
  "মেস বাজার/খরচ": "Mess Bazar/Costs",
  "মেস জমা": "Mess Deposits",
  "🧹 পুরোনো রিসিট ছবি ক্লিনার": "🧹 Old Receipt Photo Cleaner",
  "আপনার সব হিসাব ও টাকার অঙ্ক অক্ষত রেখেই শুধু পুরোনো রিসিটের ছবি মুছে অ্যাপ হালকা রাখুন।": "Keep all your amounts and records intact while clearing old receipt images to free up space.",
  "১ বছরের পুরোনো": "Older than 1 Year",
  "সব রিসিট ছবি": "All Receipt Photos",
  "মোছার মতো কোনো রিসিট ছবি নেই": "No receipt photos to clear",
  "রিসিট ছবি মুছবেন?": "Delete receipt photos?",
  "📦 বছর ক্লোজ ও আর্কাইভ (Year Archive)": "📦 Close & Archive Year",
  "পুরোনো বছরের সব লেনদেন JSON আকারে সেভ করে অ্যাপ থেকে ক্লিয়ার করুন (ব্যালেন্স অটো ওয়ালেটে সমন্বয় হয়ে যাবে)।": "Export an old year's transactions as JSON and archive them (wallet balances adjust automatically).",
  "আর্কাইভ করুন": "Archive Year",
  "আর্কাইভ করার মতো কোনো বছরের লেনদেন নেই।": "No yearly transactions available to archive.",
  "এই বছরে কোনো লেনদেন নেই": "No transactions in this year",
  "🛠️ সেফ ক্যাশ রিপেয়ার": "🛠️ Safe Cache Repair",
  "কোনো হিসাব না মুছেই শুধু অস্থায়ী UI, অনুবাদ ও নোটিশ ক্যাশ পরিষ্কার করে অ্যাপ নতুনের মতো ফাস্ট করুন।": "Clear temporary UI, language, and notice caches without touching any of your financial data.",
  "অস্থায়ী ক্যাশ পরিষ্কার হয়েছে — রিলোড হচ্ছে...": "Temporary cache cleared — reloading...",
  "💾 সম্পূর্ণ ব্যাকআপ (.json)": "💾 Full Backup (.json)",
  "🪶 ছবি ছাড়া হালকা ব্যাকআপ (.json)": "🪶 Lite Backup — No Photos (.json)",
  "ছবি বাদ দিয়ে হালকা ফাইল বানান (দ্রুততর)": "Exclude photos for a smaller, faster backup file",
  "🔐 পাসওয়ার্ড-লকড এনক্রিপ্টেড ব্যাকআপ": "🔐 Password-Encrypted Backup",
  "☁️ এনক্রিপ্টেড ক্লাউড ব্যাকআপ ও রিস্টোর": "☁️ Encrypted Cloud Backup & Restore",
  "📄 সম্পূর্ণ PDF ব্যাকআপ (.pdf)": "📄 Full PDF Backup (.pdf)",
  "📥 ব্যাকআপ রিস্টোর করুন (.json / এনক্রিপ্টেড)": "📥 Restore Backup (.json / Encrypted)",
  "🗑️ সব ডেটা মুছে নতুন শুরু করুন": "🗑️ Erase All Data & Factory Reset",
  "পাসওয়ার্ড-লকড এনক্রিপ্টেড ব্যাকআপ": "Password-Encrypted Backup",
  "এই ব্যাকআপটি আপনার পাসওয়ার্ড দিয়ে AES-256 এনক্রিপ্ট করা হবে। পাসওয়ার্ড ছাড়া কেউ এটি খুলতে পারবে না।": "This backup will be AES-256 encrypted with your password. No one can open it without your password.",
  "গোপন পাসওয়ার্ড / পিন (কমপক্ষে ৪ অক্ষর) *": "Secret Password / PIN (min. 4 chars) *",
  "গোপন পাসওয়ার্ড / পিন (মনে রাখবেন) *": "Secret Password / PIN (remember this) *",
  "পাসওয়ার্ড নিশ্চিত করুন *": "Confirm Password *",
  "কমপক্ষে ৪ অক্ষর...": "At least 4 characters...",
  "পাসওয়ার্ড লিখুন...": "Enter password...",
  "🔐 এনক্রিপ্টেড ব্যাকআপ ডাউনলোড": "🔐 Download Encrypted Backup",
  "🔐 এনক্রিপ্টেড ব্যাকআপ ডাউনলোড হয়েছে!": "🔐 Encrypted backup downloaded!",
  "দুটি পাসওয়ার্ড মেলেনি": "Passwords do not match",
  "এনক্রিপ্টেড ব্যাকআপ আনলক": "Unlock Encrypted Backup",
  "এই ব্যাকআপ ফাইলটি পাসওয়ার্ড দিয়ে লক করা। রিস্টোর করতে পাসওয়ার্ড দিন:": "This backup file is password-protected. Enter your password to restore:",
  "🔓 আনলক ও রিস্টোর করুন": "🔓 Unlock & Restore",
  "ভুল পাসওয়ার্ড! ফাইলটি আনলক করা যায়নি।": "Wrong password! Could not unlock file.",
  "এই ব্রাউজারটি AES-GCM ডিক্রিপশন সাপোর্ট করে না": "This browser does not support AES-GCM decryption",
  "এনক্রিপ্টেড ফাইল ফরম্যাট সঠিক নয়": "Invalid encrypted file format",
  "এনক্রিপ্টেড ক্লাউড ব্যাকআপ": "Encrypted Cloud Backup",
  "আপনার ব্যাকআপ আইডি (মোবাইল নম্বর বা ইমেইল) *": "Your Backup ID (Phone or Email) *",
  "☁️ আপলোড (ব্যাকআপ)": "☁️ Upload Backup",
  "📥 ক্লাউড রিস্টোর": "📥 Restore from Cloud",
  "ব্যাকআপ আইডি ও কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন": "Enter a Backup ID and a password (min. 4 chars)",
  "সঠিক আইডি ও পাসওয়ার্ড দিন": "Enter a valid ID and password",
  "এনক্রিপ্ট করে ক্লাউডে পাঠানো হচ্ছে...": "Encrypting and uploading to cloud...",
  "☁️ এনক্রিপ্টেড ক্লাউড ব্যাকআপ সফল হয়েছে!": "☁️ Encrypted cloud backup successful!",
  "ক্লাউড ব্যাকআপ ব্যর্থ হয়েছে—ইন্টারনেট বা Firebase Rules চেক করুন": "Cloud backup failed — check internet or Firebase Rules",
  "ক্লাউড থেকে ডেটা আনা হচ্ছে...": "Fetching backup from cloud...",
  "এই আইডিতে কোনো ক্লাউড ব্যাকআপ পাওয়া যায়নি": "No cloud backup found for this ID",
  "ক্লাউড থেকে রিস্টোর করবেন?": "Restore from Cloud?",
  "ক্লাউডের ব্যাকআপ ডিক্রিপ্ট করে আপনার অ্যাপে বসানো হবে।": "Your cloud backup will be decrypted and restored into the app.",
  "ভুল পাসওয়ার্ড অথবা ক্লাউড ব্যাকআপ লোড করা যায়নি": "Wrong password or failed to load cloud backup",
  "নোটিফিকেশন": "Notifications",
  "📊 মাসিক বাজেট অবস্থা": "📊 Monthly Budget Status",
  "আগামী 7 দিনে কোনো আসন্ন বিল নেই।": "No upcoming bills in the next 7 days.",
  "কোনো নতুন নোটিশ নেই।": "No new notices.",
  "নোটিফিকেশন বক্সে সংরক্ষিত থাকবে": "Saved in Notification Center",
  "মাস নির্বাচন করুন": "Select Month",
  "লেনদেন, টিউশন, মেস, নোট, টাকা বা টুলস খুঁজুন...": "Search transactions, tuition, mess, notes, or tools...",
  "সাম্প্রতিক সার্চ": "Recent Searches",
  "রেটিং ও সাপোর্ট হাব": "Ratings & Support Hub",
  "অর্থলিপি কমিউনিটি ও সহায়তা": "Ortho Lipi Community & Support",
  "রেটিং ও রিভিউ": "Ratings & Reviews",
  "ফিচার ভোট": "Feature Voting",
  "সহায়তা": "Support",
  "⭐ অর্থলিপি কেমন লাগছে?": "⭐ Enjoying Ortho Lipi?",
  "আপনার মতামত আমাদের আরও ভালো করতে সাহায্য করবে": "Your feedback helps us improve the app",
  "রেটিং দিন": "Rate Now",
  "আপনার রেটিং ও মতামত দিন": "Rate & Review App",
  "আপনার রিভিউ আপডেট করুন": "Update Your Review",
  "আপনার নাম": "Your Name",
  "অ্যাপটি কেমন লাগছে লিখুন (ঐচ্ছিক)...": "Write your feedback (optional)...",
  "রিভিউ প্রকাশ করুন": "Publish Review",
  "রিভিউ আপডেট করুন": "Update Review",
  "আপনার মূল্যবান রিভিউ প্রকাশিত হয়েছে!": "Your review has been published!",
  "রিভিউ দিতে ইন্টারনেট সংযোগ চালু করুন": "Turn on internet to submit a review",
  "রিভিউ পাঠানো যায়নি, একটু পর আবার চেষ্টা করুন।": "Could not submit review, please try again.",
  "এখনো কোনো রিভিউ নেই। আপনিই প্রথম রিভিউ দিন!": "No reviews yet. Be the first to review!",
  "সর্বশেষ": "Latest",
  "সর্বোচ্চ রেটিং": "Highest Rated",
  "5 স্টার": "5 Stars",
  "ডিজাইন দারুণ": "Great Design",
  "অফলাইনে ফাস্ট": "Fast Offline",
  "টিউশন ফিচার সেরা": "Best Tuition Tools",
  "মেস হিসাব সহজ": "Easy Mess Manager",
  "বাগ আছে": "Found a Bug",
  "নতুন ফিচারের পরামর্শ দিন": "Suggest a New Feature",
  "কী ফিচার চান লিখুন...": "Describe the feature you want...",
  "সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)": "Short description (optional)",
  "+ পরামর্শ যুক্ত করুন": "+ Submit Suggestion",
  "আপনার পরামর্শ যুক্ত হয়েছে!": "Your suggestion has been submitted!",
  "পরামর্শ দিতে ইন্টারনেট সংযোগ চালু করুন": "Turn on internet to submit a suggestion",
  "এই মুহূর্তে পাঠানো যায়নি, একটু পর আবার চেষ্টা করুন।": "Could not send right now, please try again.",
  "এখনো কোনো ফিচার পরামর্শ নেই।": "No feature suggestions yet.",
  "সরাসরি যোগাযোগ ও সহায়তা": "Direct Contact & Support",
  "বিষয় নির্বাচন করুন": "Select Topic",
  "কোনো সমস্যা বা বাগ রিপোর্ট": "Bug or Issue Report",
  "নতুন ফিচারের পরামর্শ": "New Feature Suggestion",
  "সাধারণ জিজ্ঞাসা": "General Question",
  "আপনার বার্তা": "Your Message",
  "আপনার কথা বা সমস্যাটি বিস্তারিত লিখুন...": "Describe your message or issue...",
  "অনুগ্রহ করে আপনার বার্তাটি লিখুন": "Please enter your message",
  "সাধারণ প্রশ্ন ও উত্তর": "Frequently Asked Questions",
  "আমার হিসাব কি অনলাইনে সংরক্ষিত হয়?": "Is my financial data stored online?",
  "না। আপনার সব আয়-ব্যয়, টিউশন, মেস ও নোট সম্পূর্ণ অফলাইনে শুধুমাত্র আপনার ফোনেই সংরক্ষিত থাকে।": "No. All your transactions, tuition, mess records, and notes are stored 100% offline on your device.",
  "ফোন বদলালে পুরোনো হিসাব কীভাবে নেব?": "How do I move my data to a new phone?",
  "সেটিংস → ডেটা ব্যাকআপ ও রিস্টোর থেকে JSON ব্যাকআপ ফাইল সেভ করে নতুন ফোনে রিস্টোর করলেই সব হিসাব ফিরে আসবে।": "Export a JSON backup from Settings → Data Backup & Restore and restore it on your new phone.",
  "অ্যাপের পিন ভুলে গেলে কী করব?": "What if I forget my app PIN?",
  "লক স্ক্রিনের নিচে “পিন ভুলে গেছেন?” বাটনে চেপে আপনার গোপন প্রশ্নের উত্তর দিলেই পিন রিসেট হয়ে যাবে।": "Tap \"Forgot PIN?\" on the lock screen and answer your security question to reset it.",
  "নতুন আপডেট কীভাবে পাব?": "How do I get new updates?",
  "নতুন আপডেট এলেই হোম স্ক্রিনে বার্তা দেখাবে। সেখান থেকে সরাসরি আপডেট নিতে পারবেন।": "Whenever a new update is released, a notification banner appears on your Home screen.",
  "ইন্টারনেট সংযোগ চালু করুন": "Please turn on your internet connection",
  "অ্যাডমিন কন্ট্রোল প্যানেল": "Admin Control Panel",
  "অ্যাডমিন প্যানেল": "Admin Panel",
  "অ্যাডমিন ভেরিফিকেশন": "Admin Verification",
  "অ্যাডমিন পিন দিন": "Enter Admin PIN",
  "গোপন পিন লিখুন...": "Enter secret PIN...",
  "পিন সঠিক হয়নি": "Incorrect PIN",
  "অ্যাডমিন মোড চালু হয়েছে": "Admin mode enabled",
  "অ্যাডমিন সিকিউরিটি সেটআপ": "Admin Security Setup",
  "🔐 Firebase Auth এখনো সংযুক্ত নয়": "🔐 Firebase Auth Not Connected",
  "সিকিউর অ্যাডমিন লগইন (Firebase Auth)": "Secure Admin Login (Firebase Auth)",
  "অ্যাডমিন ইমেইল *": "Admin Email *",
  "অ্যাডমিন পাসওয়ার্ড *": "Admin Password *",
  "🔐 Firebase দিয়ে লগইন করুন": "🔐 Login with Firebase",
  "অ্যাডমিন লগইনের জন্য ইন্টারনেট চালু করুন": "Connect to the internet for admin login",
  "✅ সিকিউর অ্যাডমিন লগইন সফল!": "✅ Secure admin login successful!",
  "ইমেইল বা পাসওয়ার্ড সঠিক হয়নি": "Invalid email or password",
  "লগইন ব্যর্থ হয়েছে": "Login failed",
  "অ্যাডমিন লগআউট সম্পন্ন হয়েছে": "Admin logged out",
  "মোট ইউজার": "Total Users",
  "আজ সক্রিয়": "Active Today",
  "7 দিনে সক্রিয়": "Active (7d)",
  "সক্রিয় (২৪ ঘণ্টা)": "Active (24h)",
  "📍 শীর্ষ জেলা:": "📍 Top District:",
  "নাম, নম্বর, ইমেইল বা জেলা খুঁজুন...": "Search name, phone, email, or district...",
  "কোনো ইউজার পাওয়া যায়নি।": "No users found.",
  "এখনো কোনো ইউজার রেকর্ড নেই।": "No user records yet.",
  "তথ্য আপডেট হয়েছে": "Data refreshed",
  "নোটিশ বোর্ড": "Notice Board",
  "রিভিউ/ভোট": "Reviews / Votes",
  "📢 সবাইকে নোটিশ": "📢 Global Notice",
  "📩 নির্দিষ্ট একজনকে": "📩 Direct Notice",
  "📩 নোটিশ পাঠান": "📩 Send Notice",
  "📞 কল": "📞 Call",
  "🌍 সবার জন্য (Global)": "🌍 Everyone (Global)",
  "সবার জন্য নোটিশ": "Global Notice",
  "ব্যক্তিগত নোটিশ": "Personal Notice",
  "সবাইকে নোটিশ পাঠান": "Send Global Notice",
  "ব্যক্তিগত নোটিশ পাঠান": "Send Personal Notice",
  "নোটিশ আপডেট করুন": "Update Notice",
  "প্রাপক ইউজার নির্বাচন করুন *": "Select Recipient User *",
  "প্রাপক ইউজার নির্বাচন করুন": "Please select a recipient user",
  "ইউজার বেছে নিন...": "Choose a user...",
  "মেয়াদ": "Expires On",
  "বিস্তারিত বার্তা *": "Detailed Message *",
  "নোটিশটি লিখুন...": "Write your notice...",
  "বাটন লেখা (ঐচ্ছিক)": "Button Label (Optional)",
  "বাটন লিংক (ঐচ্ছিক)": "Button URL (Optional)",
  "নোটিশ প্রকাশিত হয়েছে!": "Notice published!",
  "ব্যক্তিগত নোটিশ পাঠানো হয়েছে!": "Personal notice sent!",
  "নোটিশ পাঠানো যায়নি, একটু পর চেষ্টা করুন।": "Failed to send notice, try again.",
  "নোটিশ মুছবেন?": "Delete notice?",
  "এই নোটিশটি সবার স্ক্রিন থেকে সরে যাবে।": "This notice will be removed for everyone.",
  "নোটিশ মুছে ফেলা হয়েছে": "Notice deleted",
  "এখনো কোনো নোটিশ পাঠানো হয়নি।": "No notices sent yet.",
  "অদেখা": "Unseen",
  "তথ্য ℹ️": "Info ℹ️",
  "নতুন আপডেট 🚀": "New Update 🚀",
  "জরুরি ⚠️": "Urgent ⚠️",
  "শুভেচ্ছা 🎉": "Greeting 🎉",
  "রিপ্লাই": "Reply",
  "রিভিউয়ে রিপ্লাই দিন": "Reply to Review",
  "ডেভেলপার রিপ্লাই": "Developer Reply",
  "আপনার উত্তর লিখুন...": "Write your reply...",
  "রিপ্লাই প্রকাশ করুন": "Publish Reply",
  "রিপ্লাই প্রকাশিত হয়েছে": "Reply published",
  "রিপ্লাই পাঠানো যায়নি": "Failed to send reply",
  "কোনো মন্তব্য নেই": "No comment",
  "রিভিউ মুছবেন?": "Delete review?",
  "এই রিভিউটি মুছে যাবে।": "This review will be deleted.",
  "রিভিউ মুছে ফেলা হয়েছে": "Review deleted",
  "পরামর্শ মুছবেন?": "Delete suggestion?",
  "এই পরামর্শটি তালিকা থেকে মুছে যাবে।": "This suggestion will be removed.",
  "পরামর্শ মুছে ফেলা হয়েছে": "Suggestion deleted",
  "স্ট্যাটাস আপডেট হয়েছে": "Status updated",
  "আপডেট করা যায়নি": "Could not update",
  "মুছে ফেলা যায়নি": "Could not delete",
  "উন্মুক্ত": "Open",
  "পরিকল্পিত": "Planned",
  "কাজ চলছে": "In Progress",
  "যুক্ত হয়েছে ✅": "Added ✅",
  "যুক্ত ✅": "Done ✅",
  "⚠️ একটি অপ্রত্যাশিত সমস্যা হয়েছে": "⚠️ An unexpected issue occurred",
  "আপনার হিসাব ১০০% সুরক্ষিত আছে। অ্যাপটি রিলোড বা ক্যাশ রিপেয়ার করুন।": "Your records are 100% safe. Please reload or repair cache.",
  "পিন লক": "PIN Lock",
  "অর্থলিপি লক করা আছে": "Ortho Lipi is Locked",
  "প্রবেশ করতে আপনার ৪ সংখ্যার পিন দিন": "Enter your 4-digit PIN to unlock",
  "পিন ভুলে গেছেন? রিকভারি করুন": "Forgot PIN? Recover now",
  "👆 ফিঙ্গারপ্রিন্ট দিয়ে আনলক করুন": "👆 Unlock with Fingerprint",
  "অর্থলিপি সিকিউরিটি": "Ortho Lipi Security",
  "বায়োমেট্রিক যাচাইকরণ": "Biometric Verification",
  "পিন ব্যবহার করুন": "Use PIN",
  "অর্থলিপি আনলক করুন": "Unlock Ortho Lipi",
  "অর্থলিপি আনলক করতে আপনার ফিঙ্গারপ্রিন্ট দিন": "Use your fingerprint to unlock Ortho Lipi",
  "এই ডিভাইসে বায়োমেট্রিক প্লাগইন উপলব্ধ নয়—পিন দিয়ে আনলক করুন": "Biometric plugin unavailable on this device — unlock with PIN",
  "ফোনে ফিঙ্গারপ্রিন্ট সেট করা নেই": "No fingerprint enrolled on this device",
  "যেমন: ২৫০ বা ১২০+৪৫": "e.g. 250 or 120+45",
  "যেমন: রিকশা ভাড়া, চা নাস্তা #আড্ডা": "e.g. Rickshaw fare, Tea #hangout",
  "যেমন: সকালের নাস্তা": "e.g. Breakfast",
  "যেমন: রকেট, ডাচ-বাংলা ব্যাংক": "e.g. Rocket, DBBL Bank",
  "যেমন: বাসা ভাড়া, ওয়াইফাই বিল": "e.g. House Rent, WiFi Bill",
  "যেমন: পরিবার, দোকান, টিউশনি": "e.g. Family, Shop, Tuition",
  "যেমন: জিম, বই": "e.g. Gym, Books",
  "যেমন: নতুন ফোন, জরুরি ফান্ড": "e.g. New Phone, Emergency Fund",
  "যেমন: রহিম, সাকিব": "e.g. Rahim, Sakib",
  "যেমন: ৫০০০": "e.g. 5000",
  "যেমন: 5000 বা 10000": "e.g. 5000 or 10000",
  "যেমন: 500": "e.g. 500",
  "যেমন: 1234": "e.g. 1234",
  "যেমন: B+": "e.g. B+",
  "যেমন: BKA89...": "e.g. BKA89...",
  "যেমন: আমার প্রিয় রঙ কী?": "e.g. What is my favorite color?",
  "আমার প্রিয় রঙ কী?": "What is my favorite color?",
  "যেমন: নীল": "e.g. Blue",
  "যেমন: বাজারের তালিকা, জরুরি হিসাব": "e.g. Grocery list, Important notes",
  "যেমন: আকাশ, রাকিব, মা...": "e.g. Akash, Rakib, Mom...",
  "যেমন: আজ রিকশা ভাড়া ৫০ টাকা": "e.g. Rickshaw fare 50 today",
  "যেমন: বিকাশে ২য় কিস্তি": "e.g. 2nd installment via bKash",
  "যেমন: কক্সবাজার ট্যুর": "e.g. Cox's Bazar Tour",
  "যেমন: ৫ বছরের DPS বা ল্যাপটপ কিস্তি": "e.g. 5-Year DPS or Laptop EMI",
  "যেমন: DBBL, বিকাশ": "e.g. DBBL, bKash",
  "যেমন: রাউটার, হেডফোন": "e.g. Router, Headphones",
  "যেমন: Star Tech, দারাজ": "e.g. Star Tech, Daraz",
  "যেমন: ট্যুর প্যাকিং": "e.g. Tour Packing",
  "যেমন: 017XXXXXXXX বা name@gmail.com": "e.g. 017XXXXXXXX or name@gmail.com",
  "যেমন: 017... (বিকাশ/নগদ)": "e.g. 017... (bKash/Nagad)",
  "যেমন: CIRCLE ⭕, হোস্টেল রুম ৪০২": "e.g. CIRCLE ⭕, Hostel Room 402",
  "যেমন: প্রথম কিস্তি": "e.g. First installment",
  "যেমন: বাড়ি যাচ্ছে": "e.g. Going home",
  "যেমন: মিরপুর ১০, ওয়াইফাই ও ফ্রিজ আছে": "e.g. Mirpur 10, WiFi & Fridge available",
  "যেমন: অধ্যায় ৩ - ভেক্টর": "e.g. Chapter 3 - Vectors",
  "যেমন: অধ্যায় ৪": "e.g. Chapter 4",
  "যেমন: অনুশীলনী ৩.১": "e.g. Exercise 3.1",
  "যেমন: মডেল টেস্ট ১": "e.g. Model Test 1",
  "যেমন: ভেক্টর, ত্রিকোণমিতি, ক্যালকুলাস": "e.g. Vectors, Trigonometry, Calculus",
  "যেমন: আগামীকাল বৃষ্টির কারণে বিকেল ৪টার ব্যাচ বন্ধ থাকবে।": "e.g. Tomorrow's 4 PM batch is off due to rain.",
  "রোল (যেমন: 101)": "Roll (e.g. 101)",
  "Google Maps লিংক": "Google Maps Link",
  "যেমন: নতুন আপডেট এসেছে!": "e.g. New update available!",
  "যেমন: আপডেট নিন": "e.g. Update Now",
  "পরিমাণ (যেমন: ১২ কেজি)": "Quantity (e.g. 12 kg)",
  "আপনার মতামত বা সমস্যাটি বিস্তারিত লিখুন...": "Describe your feedback or issue in detail...",
  "Firebase Realtime Database থেকে লাইভ তথ্য আনা হচ্ছে...": "Fetching live data from Firebase Realtime Database...",
  "Firebase থেকে ডেটা লোড করা যায়নি। ইন্টারনেট ও Database Rules চেক করুন।": "Failed to load Firebase data. Check internet & Database Rules.",
  "অ্যাডমিন সিক্রেট কোড দিন": "Enter Admin Secret Code",
  "লাইভ ইউজার দেখতে ইন্টারনেট সংযোগ চালু করুন।": "Connect to the internet to view live users.",
  "সিক্রেট কোড লিখুন...": "Enter secret code...",
  "আপনার ব্যক্তিগত আয়-ব্যয় ছাড়াই": "Without your personal income or expenses,",
  "-এর সম্পূর্ণ হিসাব এক্সপোর্ট করে নতুন ম্যানেজারকে দিন। তিনি ইমপোর্ট করলেই আগের জায়গা থেকে হিসাব চালাতে পারবেন।": "'s full accounts can be exported for the new manager to import and continue seamlessly.",
  "সমান ভাগ মোড (মিল ছাড়া):": "Equal Split Mode (No Meals):",
  "রিপোর্ট কার্ড (PNG/PDF)": "Report Card (PNG/PDF)",
  "#ঈদ_শপিং": "#Eid_Shopping",
  "#ট্যুর": "#Tour",
  "#বাজার": "#Bazar",
  "বা": "or",
  "৳ দাম": "৳ Price",
  "৳ দিয়েছে": "৳ Paid",
  "-এ আছে:": " balance:",
  "হার্ডকোডেড পিন নিরাপত্তা ঝুঁকি তৈরি করে। নিরাপদ অ্যাডমিন অ্যাক্সেসের জন্য:": "Hardcoded PINs are insecure. For safe admin access:",
  "Firebase Console → Authentication → Email/Password এবং Anonymous চালু করুন।": "Enable Email/Password and Anonymous in Firebase Console → Authentication.",
  "আপনার ডেভেলপার ইমেইল ও পাসওয়ার্ড দিয়ে ১টি Admin ইউজার তৈরি করুন।": "Create an Admin user with your developer email & password.",
  "ফাইলে": "file, paste your",
  "বসিয়ে নিন।": "key.",
  "ফোন হারালেও হিসাব নিরাপদ থাকবে। আপনার ডেটা ফোনেই পাসওয়ার্ড দিয়ে": "Your records stay safe even if you lose your phone. Data is",
  "এনক্রিপ্ট হয়ে": "encrypted on-device",
  "ক্লাউডে সেভ হয়—ডেভেলপার বা সার্ভার কেউই আপনার হিসাব পড়তে পারবে না।": "before cloud upload — neither the developer nor any server can read it."
};

  /* =======================================================
     3. BOUNDARY-SAFE PHRASES (NEVER CORRUPTS INNER WORDS)
     ======================================================= */
  const RAW_PHRASES = [
  [
    "দোকান বাকি (খরচে ধরবে কিন্তু এখন ক্যাশ থেকে কাটবে না)",
    "Shop Credit (counts in expense, not deducted from cash yet)"
  ],
  [
    "নিজ পকেট থেকে দিলে জমা হিসেবে অটো যুক্ত করুন",
    "Paid from own pocket — auto-add as member deposit"
  ],
  [
    "পরিবার থেকে প্রাপ্ত",
    "Family Support"
  ],
  [
    "মোবাইল ও ইন্টারনেট",
    "Mobile & Internet"
  ],
  [
    "বাসা ভাড়া ও বিল",
    "Rent & Bills"
  ],
  [
    "বেতন / টিউশনি",
    "Salary / Tuition"
  ],
  [
    "খাবার ও বাজার",
    "Food & Grocery"
  ],
  [
    "বোনাস / উপহার",
    "Bonus / Gift"
  ],
  [
    "ওয়ালেট ট্রান্সফার",
    "Wallet Transfer"
  ],
  [
    "অন্যান্য ব্যয়",
    "Other Expense"
  ],
  [
    "অন্যান্য আয়",
    "Other Income"
  ],
  [
    "দোকান বাকি",
    "Shop Credit"
  ],
  [
    "নগদ টাকা",
    "Cash"
  ],
  [
    "যাতায়াত",
    "Transport"
  ],
  [
    "কেনাকাটা",
    "Shopping"
  ],
  [
    "পড়াশোনা",
    "Education"
  ],
  [
    "চিকিৎসা",
    "Medical"
  ],
  [
    "বৃহস্পতিবার",
    "Thursday"
  ],
  [
    "মঙ্গলবার",
    "Tuesday"
  ],
  [
    "রবিবার",
    "Sunday"
  ],
  [
    "সোমবার",
    "Monday"
  ],
  [
    "বুধবার",
    "Wednesday"
  ],
  [
    "শুক্রবার",
    "Friday"
  ],
  [
    "শনিবার",
    "Saturday"
  ],
  [
    "ব্যবসা",
    "Business"
  ],
  [
    "বিকাশ",
    "bKash"
  ],
  [
    "রকেট",
    "Rocket"
  ],
  [
    "উপায়",
    "Upay"
  ],
  [
    "ব্যাংক",
    "Bank"
  ],
  [
    "নগদ",
    "Nagad"
  ],
  [
    "ক্যাশ",
    "Cash"
  ],
  [
    "মেস",
    "Mess"
  ],
  [
    "মাসিক সামারি ছবি কার্ড বানান (হোয়াটসঅ্যাপ শেয়ার)",
    "Create Monthly Summary Card (PNG)"
  ],
  [
    "অর্থলিপি v2.9 • সম্পূর্ণ মাসিক বাজার ও খরচ শিট",
    "Ortho Lipi v2.9 • Complete Monthly Expense Sheet"
  ],
  [
    "সবাই উপস্থিত (✓) আছে — অনুপস্থিতদের আনচেক করুন",
    "Everyone is marked present (✓) — uncheck absentees"
  ],
  [
    "সিস্টেম ডার্ক • লাইট মোড • অফলাইন সুইচ • গাইড",
    "Auto Dark • Lite Mode • Offline Switch • Guide"
  ],
  [
    "সকল ডেটা যাচাই করে সফলভাবে রিস্টোর হয়েছে!",
    "All data verified & restored!"
  ],
  [
    "অর্থলিপি v2.9 • টিউশন প্রো রিপোর্ট কার্ড",
    "Ortho Lipi v2.9 • Tuition Pro Report Card"
  ],
  [
    "ছবি ছাড়া হালকা ব্যাকআপ ডাউনলোড হয়েছে!",
    "Lite backup (no photos) downloaded!"
  ],
  [
    "রিসিট ক্লিনার • বছর আর্কাইভ • রিপেয়ার",
    "Receipt Cleaner • Year Archive • Repair"
  ],
  [
    "অর্থলিপি v2.9 • ডিজিটাল মেস ক্যাশ-মেমো",
    "Ortho Lipi v2.9 • Digital Mess Cash Memo"
  ],
  [
    "ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে",
    "Backup downloaded successfully"
  ],
  [
    "ব্যাচ হাজিরা, রিপোর্ট কার্ড ও রিসিট",
    "Batch Attendance, Cards & Receipts"
  ],
  [
    "মেস গ্রুপে শেয়ারের ছবি কার্ড (PNG)",
    "Group Summary Card (PNG)"
  ],
  [
    "লেনদেন পুনরায় ফিরিয়ে আনা হয়েছে",
    "Transaction restored"
  ],
  [
    "মিল, বাজার, খরচ, মেমো ও ক্যাশবুক",
    "Meals, Bazar, Memos & Cashbook"
  ],
  [
    "অর্থলিপি v2.9 মেস ম্যানেজার প্রো",
    "Ortho Lipi v2.9 Mess Manager Pro"
  ],
  [
    "দোকান বাকি (ক্যাশ থেকে কাটেনি):",
    "Shop Credit (Not deducted from cash):"
  ],
  [
    "চূড়ান্ত পরিশোধ করবেন (বকেয়া):",
    "Final Payable (Due):"
  ],
  [
    "এই গতিতে চললে মাস শেষে সম্ভাব্য",
    "At this pace, estimated month-end"
  ],
  [
    "প্রোফাইল সফলভাবে আপডেট হয়েছে",
    "Profile updated successfully"
  ],
  [
    "স্ট্যাটাস: বকেয়া পরিশোধযোগ্য",
    "Status: Due Payable"
  ],
  [
    "• এই মাসে এখনো কোনো জমা নেই।",
    "• No deposits recorded this month."
  ],
  [
    "আজকের হাজিরা যুক্ত হয়েছে ✓",
    "Today's attendance marked ✓"
  ],
  [
    "— সম্পূর্ণ বাজার ও খরচ খাতা",
    "— Complete Bazar & Expense Sheet"
  ],
  [
    "পেমেন্ট নম্বর (বিকাশ/নগদ):",
    "Payment Number (bKash/Nagad):"
  ],
  [
    "রিসিট / বিলের ছবি যোগ করুন",
    "Attach Receipt Photo"
  ],
  [
    "☁️ সর্বশেষ ক্লাউড ব্যাকআপ:",
    "☁️ Last cloud backup:"
  ],
  [
    "লেনদেন সফলভাবে সেভ হয়েছে",
    "Transaction saved successfully"
  ],
  [
    "ওয়ারেন্টি মেয়াদ সতর্কতা",
    "Warranty Expiry Alerts"
  ],
  [
    "মোট খরচ (বাজার+কমন+বিল):",
    "Total Cost (Bazar+Common+Bills):"
  ],
  [
    "— প্রগ্রেস রিপোর্ট কার্ড",
    "— Progress Report Card"
  ],
  [
    "— লো-ব্যালেন্স অ্যালার্ট",
    "— Low-Balance Alert"
  ],
  [
    "লেনদেন মুছে ফেলা হয়েছে",
    "Transaction deleted"
  ],
  [
    "ম্যানেজারের হাতে ক্যাশ:",
    "Manager Cash in Hand:"
  ],
  [
    "📌 চূড়ান্ত পরিশোধ করবে:",
    "📌 Final Payable:"
  ],
  [
    "✅ বাল্ক হাজিরা সম্পন্ন",
    "✅ Bulk attendance saved"
  ],
  [
    "ম্যানেজারের হাতে ক্যাশ",
    "Manager Cash in Hand"
  ],
  [
    "স্ট্যাটাস: নিষ্পত্তি ✓",
    "Status: Settled ✓"
  ],
  [
    "আসন্ন বিলের কাউন্টডাউন",
    "Upcoming Bills"
  ],
  [
    "মেস সেটিংস সেভ হয়েছে",
    "Mess settings saved"
  ],
  [
    "শিক্ষার্থী সেভ হয়েছে",
    "Student saved"
  ],
  [
    "অর্থলিপি অফলাইন অ্যাপ",
    "Ortho Lipi Offline App"
  ],
  [
    "ফেরত দিতে হবে (পাবে):",
    "To Refund (Gets):"
  ],
  [
    "✅ চূড়ান্ত ফেরত পাবে:",
    "✅ Final Refund:"
  ],
  [
    "অ্যাডভান্স ভাড়া জমা:",
    "Advance Security Deposit:"
  ],
  [
    "চলতি মাসের ব্যালেন্স:",
    "Current Month Balance:"
  ],
  [
    "স্ট্যাটাস: ফেরত পাবেন",
    "Status: Refundable"
  ],
  [
    "মেয়াদ শেষে সম্ভাব্য:",
    "Est. at Maturity:"
  ],
  [
    "— ব্যক্তিগত বিল স্লিপ",
    "— Personal Bill Slip"
  ],
  [
    "চূড়ান্ত ফেরত পাবেন:",
    "Final Refund:"
  ],
  [
    "লো-ব্যালেন্স ওয়ালেট",
    "Low-Balance Wallets"
  ],
  [
    "হোয়াটসঅ্যাপ রিপোর্ট",
    "WhatsApp Report"
  ],
  [
    "লেনদেন আপডেট হয়েছে",
    "Transaction updated"
  ],
  [
    "অর্থলিপি টিউশন প্রো",
    "Ortho Lipi Tuition Pro"
  ],
  [
    "মেস ক্যাশ থেকে লোন:",
    "Mess Cash Loans:"
  ],
  [
    "— বর্তমানে জমা আছে:",
    "— Currently saved:"
  ],
  [
    "বর্তমান মেস ক্যাশ:",
    "Current Mess Cash:"
  ],
  [
    "মিল রেট অ্যালার্ট:",
    "Meal Rate Alert:"
  ],
  [
    "সদস্যভিত্তিক হিসাব",
    "Member Accounts"
  ],
  [
    "আদায়যোগ্য (দিবে):",
    "To Collect (Owes):"
  ],
  [
    "সক্রিয় হিসাব খাতা",
    "Active Ledger"
  ],
  [
    "শিক্ষকের স্বাক্ষর:",
    "Teacher Signature:"
  ],
  [
    "— ক্লাসিক মিল খাতা",
    "— Classic Meal Sheet"
  ],
  [
    "সেটিংস সেভ হয়েছে",
    "Settings saved"
  ],
  [
    "• সেরা বাজারকারী:",
    "• Top Buyer:"
  ],
  [
    "🏆 মাসের হাইলাইটস:",
    "🏆 Monthly Highlights:"
  ],
  [
    "📌 দিবেন (বকেয়া):",
    "📌 Owes (Due):"
  ],
  [
    "মাসভিত্তিক বিবরণী",
    "Monthly Breakdown"
  ],
  [
    "— বিল স্লিপ (PNG)",
    "— Bill Slip (PNG)"
  ],
  [
    "সদস্য সেভ হয়েছে",
    "Member saved"
  ],
  [
    "কমন + ফিক্সড বিল",
    "Common & Fixed Bills"
  ],
  [
    "ফিস্ট/নির্দিষ্ট:",
    "Feast/Specific:"
  ],
  [
    "দোকানে বাকি আছে:",
    "Unpaid Shop Credit:"
  ],
  [
    "শুরুর ব্যালেন্স:",
    "Starting Balance:"
  ],
  [
    "সিলেবাস চেকলিস্ট",
    "Syllabus Checklist"
  ],
  [
    "যাতায়াত / ভাড়া",
    "Transport / Fare"
  ],
  [
    "সর্বশেষ ব্যাকআপ:",
    "Last backup:"
  ],
  [
    "সর্বশেষ সক্রিয়:",
    "Last active:"
  ],
  [
    "(MFS চার্জ বাদে)",
    "(After MFS Fee)"
  ],
  [
    "ব্যক্তিগত বার্তা",
    "Personal Message"
  ],
  [
    "• সর্বোচ্চ মিল:",
    "• Most Meals:"
  ],
  [
    "সেরা বাজারকারী:",
    "Top Buyer:"
  ],
  [
    "মাসের হাইলাইটস:",
    "Monthly Highlights:"
  ],
  [
    "নির্দিষ্ট/ফিস্ট",
    "Feast/Specific"
  ],
  [
    "বর্তমান মিল রেট",
    "Current Meal Rate"
  ],
  [
    "গতকালের মিল কপি",
    "Copy Yesterday"
  ],
  [
    "গড় দৈনিক ব্যয়",
    "Avg. Daily Spend"
  ],
  [
    "পরীক্ষা বাকি আর",
    "exam in"
  ],
  [
    "পার্সেন্টেজ বার",
    "Percentage Bars"
  ],
  [
    "কোনো লেনদেন নেই",
    "No transactions yet"
  ],
  [
    "খরচ সেভ হয়েছে",
    "Expense saved"
  ],
  [
    "মোট বাজার+খরচ:",
    "Total Bazar+Cost:"
  ],
  [
    "গ্যাস/চাল স্টক",
    "Gas/Rice Stock"
  ],
  [
    "রিসিট গ্যালারি",
    "Receipt Gallery"
  ],
  [
    "পেমেন্ট নম্বর:",
    "Payment Number:"
  ],
  [
    "সর্বশেষ আপডেট:",
    "Last updated:"
  ],
  [
    "— কিস্তি লেজার",
    "— Payment Ledger"
  ],
  [
    "সর্বোচ্চ মিল:",
    "Most Meals:"
  ],
  [
    "অন্যান্য/কমন:",
    "Common Costs:"
  ],
  [
    "পরের মাসে জের",
    "Carry Forward"
  ],
  [
    "মোট আনুমানিক:",
    "Estimated Total:"
  ],
  [
    "• মোট পরিশোধ:",
    "• Total Paid:"
  ],
  [
    "মোট ব্যালেন্স",
    "Total Balance"
  ],
  [
    "সঞ্চিত হয়েছে",
    "Saved"
  ],
  [
    "প্রতিদিন গড়ে",
    "Daily avg."
  ],
  [
    "উপস্থিতির হার",
    "Attendance Rate"
  ],
  [
    "মোট যৌথ সম্পদ",
    "Total Shared Assets"
  ],
  [
    "লোন ও জরিমানা",
    "Loans & Fines"
  ],
  [
    "ব্যাচ/শ্রেণি:",
    "Batch/Class:"
  ],
  [
    "আগেরটি চলেছিল",
    "Previous lasted"
  ],
  [
    "প্রতি কিস্তি:",
    "Per Installment:"
  ],
  [
    "কোনো ডেটা নেই",
    "No data available"
  ],
  [
    "— মাসিক হিসাব",
    "— Monthly Summary"
  ],
  [
    "লোন/জরিমানা:",
    "Loan/Fine:"
  ],
  [
    "অন্যান্য/কমন",
    "Common Costs"
  ],
  [
    "সব বাজারকারী",
    "All Buyers"
  ],
  [
    "খাবারের মেনু",
    "Meal Menu"
  ],
  [
    "মোট এন্ট্রি:",
    "Total Entries:"
  ],
  [
    "⚠️ পার্থক্য:",
    "⚠️ Difference:"
  ],
  [
    "• দোকান বাকি",
    "• Shop Credit"
  ],
  [
    "• বাকি শোধ ✓",
    "• Credit Paid ✓"
  ],
  [
    "সমান ভাগ মোড",
    "Equal Split Mode"
  ],
  [
    "টিউশন সামারি",
    "Tuition Summary"
  ],
  [
    "তৈরির তারিখ:",
    "Generated:"
  ],
  [
    "ব্যবহারকারী:",
    "User:"
  ],
  [
    "— ক্যাশ মেমো",
    "— Cash Memo"
  ],
  [
    "— বেতন গ্রহণ",
    "— Collect Fee"
  ],
  [
    "— সারসংক্ষেপ",
    "— Summary"
  ],
  [
    "মোট লেনদেন:",
    "Total Transactions:"
  ],
  [
    "মোট পরিশোধ:",
    "Total Paid:"
  ],
  [
    "মোট পরীক্ষা",
    "Total Exams"
  ],
  [
    "মাসিক বাজেট",
    "Monthly Budget"
  ],
  [
    "নোটিশ বোর্ড",
    "Notice Board"
  ],
  [
    "ট্র্যাশ বিন",
    "Trash Bin"
  ],
  [
    "কেনা হয়েছে",
    "Bought"
  ],
  [
    "আজকের রুটিন",
    "Today's Schedule"
  ],
  [
    "শিক্ষার্থী:",
    "Student:"
  ],
  [
    "মেয়াদ শেষ:",
    "Expires:"
  ],
  [
    "— অনুপস্থিত",
    "— Absent"
  ],
  [
    "— বাকি আছে:",
    "— Remaining:"
  ],
  [
    "অ্যাডভান্স:",
    "Advance:"
  ],
  [
    "/ 100 স্কোর",
    "/ 100 Score"
  ],
  [
    "ক্যালেন্ডার",
    "Calendar"
  ],
  [
    "ক্যালকুলেটর",
    "Calculator"
  ],
  [
    "মিল বাজার:",
    "Meal Bazar:"
  ],
  [
    "অটো মিল-অফ",
    "Auto Meal-Off"
  ],
  [
    "মোট বাজেট:",
    "Total Budget:"
  ],
  [
    "মোট ক্লাস:",
    "Total classes:"
  ],
  [
    "• অভিভাবক:",
    "• Guardian:"
  ],
  [
    "ফিক্সড বিল",
    "Fixed Bills"
  ],
  [
    "🎉 আজ ছুটি:",
    "🎉 Holiday Today:"
  ],
  [
    "রোল নম্বর:",
    "Roll No.:"
  ],
  [
    "মাল্টি মেস",
    "Multi Mess"
  ],
  [
    "ডেমো ক্লাস",
    "Demo Classes"
  ],
  [
    "ওয়ারেন্টি",
    "Warranties"
  ],
  [
    "জমার বিবরণ",
    "Deposit History"
  ],
  [
    "অনুপস্থিত:",
    "Absent:"
  ],
  [
    "এরপর বাকি:",
    "Remaining after:"
  ],
  [
    "মোট চলেছে:",
    "Total lasted:"
  ],
  [
    "বাজারকারী:",
    "Buyer:"
  ],
  [
    "শেষ তারিখ:",
    "Due Date:"
  ],
  [
    "— প্রোফাইল",
    "— Profile"
  ],
  [
    "অর্থলিপি v",
    "Ortho Lipi v"
  ],
  [
    "রিমাইন্ডার",
    "Reminder"
  ],
  [
    "মিল বাজার",
    "Meal Bazar"
  ],
  [
    "মোট বাজার",
    "Total Bazar"
  ],
  [
    "রিসিট ছবি",
    "Receipt Photos"
  ],
  [
    "পানির জার",
    "Water Jars"
  ],
  [
    "যৌথ সম্পদ",
    "Shared Assets"
  ],
  [
    "অন্যান্য:",
    "Other:"
  ],
  [
    "পরের মাস:",
    "Next month:"
  ],
  [
    "মূল টাকা:",
    "Principal:"
  ],
  [
    "অতিরিক্ত:",
    "Over:"
  ],
  [
    "শুধুমাত্র",
    "only"
  ],
  [
    "বিল/সিট:",
    "Bills & Seat:"
  ],
  [
    "মিল রেট:",
    "Meal Rate:"
  ],
  [
    "মোট জমা:",
    "Total Deposit:"
  ],
  [
    "মোট বিল:",
    "Total Bill:"
  ],
  [
    "মোট খরচ:",
    "Total Expense:"
  ],
  [
    "মোট মিল:",
    "Total Meals:"
  ],
  [
    "✅ পাবেন:",
    "✅ Gets:"
  ],
  [
    "• ক্যাশ:",
    "• Cash:"
  ],
  [
    "মাসিক ফি",
    "Monthly Fee"
  ],
  [
    "নিট লাভ:",
    "Net Profit:"
  ],
  [
    "অভিভাবক:",
    "Guardian:"
  ],
  [
    "উপস্থিত:",
    "Present:"
  ],
  [
    "সক্রিয়:",
    "Active:"
  ],
  [
    "সময়কাল:",
    "Period:"
  ],
  [
    "পরবর্তী:",
    "Next:"
  ],
  [
    "সম্পন্ন:",
    "Completed:"
  ],
  [
    "মোট মিল",
    "Total Meals"
  ],
  [
    "মোট জমা",
    "Total Deposit"
  ],
  [
    "মোট বিল",
    "Total Bill"
  ],
  [
    "মোট খরচ",
    "Total Expense"
  ],
  [
    "কমন খরচ",
    "Common Cost"
  ],
  [
    "শিক্ষক:",
    "Teacher:"
  ],
  [
    "মাধ্যম:",
    "Method:"
  ],
  [
    "প্রাপক:",
    "Recipient:"
  ],
  [
    "সাইকেল:",
    "Cycle:"
  ],
  [
    "অবস্থা:",
    "Status:"
  ],
  [
    "মেয়াদ:",
    "Tenure:"
  ],
  [
    "অবশিষ্ট",
    "Balance"
  ],
  [
    "সর্বমোট",
    "Total"
  ],
  [
    "অধ্যায়",
    "chapters"
  ],
  [
    "• বিল:",
    "• Bill:"
  ],
  [
    "• রোল:",
    "• Roll:"
  ],
  [
    "ট্যাগ:",
    "Tag:"
  ],
  [
    "পৃষ্ঠা",
    "Page"
  ],
  [
    "সদস্য:",
    "Member:"
  ],
  [
    "ব্যাচ:",
    "Batch:"
  ],
  [
    "ভর্তি:",
    "Joined:"
  ],
  [
    "ভাড়া:",
    "Fare:"
  ],
  [
    "বাজার:",
    "Bazar:"
  ],
  [
    "ক্যাশ:",
    "Cash:"
  ],
  [
    "তারিখ:",
    "Date:"
  ],
  [
    "/ঘণ্টা",
    "/hr"
  ],
  [
    "মুদ্রা",
    "Currency"
  ],
  [
    "উপকারী",
    "Helpful"
  ],
  [
    "বকেয়া",
    "Due"
  ],
  [
    "অগ্রিম",
    "Advance"
  ],
  [
    "#ট্যাগ",
    "#Tags"
  ],
  [
    "খাতা:",
    "Ledger:"
  ],
  [
    "রক্ত:",
    "Blood:"
  ],
  [
    "সীমা:",
    "Limit:"
  ],
  [
    "চলছে:",
    "Running:"
  ],
  [
    "শুরু:",
    "Started:"
  ],
  [
    "বাকি:",
    "Left:"
  ],
  [
    "/ দিন",
    "/ day"
  ],
  [
    "রিভিউ",
    "Reviews"
  ],
  [
    "চলমান",
    "Active"
  ],
  [
    "পাওনা",
    "Receivable"
  ],
  [
    "ইউজার",
    "Users"
  ],
  [
    "সদস্য",
    "Members"
  ],
  [
    "ব্যয়",
    "Expense"
  ],
  [
    "রিপিট",
    "Repeat"
  ],
  [
    "কমন:",
    "Common:"
  ],
  [
    "ধরন:",
    "Type:"
  ],
  [
    "শেষ:",
    "Ends:"
  ],
  [
    "জমা:",
    "Deposit:"
  ],
  [
    "বিল:",
    "Bill:"
  ],
  [
    "মিল:",
    "Meals:"
  ],
  [
    "রেট:",
    "Rate:"
  ],
  [
    "মাস:",
    "Month:"
  ],
  [
    "রুম:",
    "Room:"
  ],
  [
    "সিট:",
    "Seat:"
  ],
  [
    "নোট:",
    "Note:"
  ],
  [
    "মোট:",
    "Total:"
  ],
  [
    "বনাম",
    "vs"
  ],
  [
    "দেনা",
    "Payable"
  ],
  [
    "পাবে",
    "Gets"
  ],
  [
    "দিবে",
    "Owes"
  ],
  [
    "সবাই",
    "All"
  ],
  [
    "বাকি",
    "Remaining"
  ],
  [
    "বেশি",
    "higher"
  ],
  [
    "খরচ",
    "Expenses"
  ],
  [
    "আয়",
    "Income"
  ],
  [
    "নিট",
    "Net"
  ],
  [
    "কপি",
    "Copy"
  ],
  [
    "কম",
    "lower"
  ]
];

  const COMPILED_PHRASES = [...RAW_PHRASES].sort((a, b) => b[0].length - a[0].length).map(([bn, en]) => {
    const startsBn = /^[\u0980-\u09FF]/.test(bn);
    const endsBn = /[\u0980-\u09FF]$/.test(bn);
    const left = startsBn ? '(^|[^\u0980-\u09FF])' : '()';
    const right = endsBn ? '(?=[^\u0980-\u09FF]|$)' : '';
    return [new RegExp(`${left}${escapeRegex(bn)}${right}`, 'g'), en, bn];
  });

  /* =======================================================
     4. GRAMMAR-SAFE DYNAMIC SENTENCE & PLURAL RULES
     ======================================================= */
  const REGEX_RULES = [
    [/^নিট \((\d+)টি\)$/, (_, n) => `Net (${n})`],
    [/^সর্বমোট \((\d+)\)$/, (_, n) => `Total (${n})`],
    [/^আরও দেখুন \(আরও (\d+)টি লেনদেন বাকি\)$/, (_, n) => `Load More (${n} more)`],
    [/^হাজিরা সেভ: উপস্থিত (\d+) জন, অনুপস্থিত (\d+) জন$/, (_, p, a) => `Attendance saved: ${p} present, ${a} absent`],
    [/^(\d+) মিনিটের ক্লাস সেভ হয়েছে!$/, (_, n) => `${n}-min class saved!`],
    [/^(.+)-এর ক্লাস টাইমার শুরু হয়েছে$/, (_, name) => `Class timer started for ${name}`],
    [/^সতর্কতা: একই সময়ে "(.+)"-এর ক্লাস আছে!$/, (_, name) => `Warning: Schedule clash with "${name}"!`],
    [/^(.+) সক্রিয় শিক্ষার্থী হিসেবে যুক্ত হয়েছে!$/, (_, name) => `${name} added as an active student!`],
    [/^(.+)-কে নিষ্ক্রিয় করা হয়েছে$/, (_, name) => `${name} marked inactive`],
    [/^(.+)-এ কোনো ফিক্সড বিল ছিল না$/, (_, m) => `No fixed bills found in ${m}`],
    [/^(.+)-এ জের টানবেন\?$/, (_, m) => `Carry balances forward to ${m}?`],
    [/^জমা সেভ হয়েছে \((.+)\)$/, (_, amt) => `Deposit saved (${amt})`],
    [/^স্বাগতম(.*)! হিসাব খাতা প্রস্তুত।$/, (_, name) => `Welcome${name}! Your ledger is ready.`],
    [/^বাজারের (.+) খরচ হিসেবে সেভ হয়েছে!$/, (_, amt) => `Shopping total ${amt} saved as expense!`],
    [/^(.+) খরচ হিসেবে সেভ হয়েছে!$/, (_, amt) => `${amt} saved as expense!`],
    [/^(\d+)টি হিসাব দেনা-পাওনা(?:য় যুক্ত| রেকর্ডে সেভ) হয়েছে!?$/, (_, n) => `${plural(n, "entry", "entries")} saved to Debts!`],
    [/^প্রতি মাসের (\d+) তারিখ থেকে নতুন হিসাব শুরু হবে$/, (_, d) => `Monthly cycle will start on Day ${d}`],
    [/^(\d+)টি রিপিট লেনদেন স্বয়ংক্রিয়ভাবে যুক্ত হয়েছে$/, (_, n) => `${plural(n, "recurring entry", "recurring entries")} auto-added`],
    [/^"(.+)" একাউন্ট চালু করা হয়েছে$/, (_, acc) => `Switched to "${acc}" account`],
    [/^"(.+)" \((.+)\) যুক্ত হয়েছে$/, (_, t, a) => `"${t}" (${a}) added`],
    [/^ব্যালেন্স (.+)-এ মিলানো হয়েছে$/, (_, a) => `Balance synced to ${a}`],
    [/^“(.+)” রঙ চালু হয়েছে$/, (_, c) => `"${c}" color applied`],
    [/^“(.+)” থিম লক করা হয়েছে$/, (_, c) => `"${c}" scene locked`],
    [/^“(.+)” টপ বার থিম চালু হয়েছে$/, (_, c) => `"${c}" top-bar scene applied`],
    [/^"(.+)" সফলভাবে ফেরত আনা হয়েছে!$/, (_, lbl) => `"${lbl}" restored successfully!`],
    [/^(\d+)টি রিসিট ছবি পরিষ্কার হয়েছে!$/, (_, n) => `${plural(n, "receipt photo", "receipt photos")} cleared!`],
    [/^(\d+) সাল আর্কাইভ করবেন\?$/, (_, yr) => `Archive year ${yr}?`],
    [/^(\d+) সাল আর্কাইভ হয়েছে — ব্যালেন্স 100% অক্ষত আছে!$/, (_, yr) => `Year ${yr} archived — balances 100% intact!`],
    [/^মুদ্রা "(.+)" সেট হয়েছে$/, (_, sym) => `Currency set to "${sym}"`],
    [/^SMS থেকে (.+) অটো বসানো হয়েছে!$/, (_, amt) => `Auto-filled ${amt} from SMS!`],
    [/^শোনা হয়েছে: "(.+)"$/, (_, txt) => `Heard: "${txt}"`],
    [/^কিস্তি #(\d+) পরিশোধ$/, (_, n) => `Installment #${n} paid`],
    [/^🔥 (\d+) দিন টানা হিসাব রাখার স্ট্রিক$/, (_, n) => `🔥 ${n}-day tracking streak`],
    [/^“([^”]+)” দিয়ে কিছু পাওয়া যায়নি।$/, (_, q) => `No results found for "${q}".`],
    [/^(\d+) তারিখ$/, (_, d) => `Day ${d}`],
    [/(\d+)\s*দিনের\s*ট্র্যাশ/g, (_, n) => `${n}-day Trash`],
    [/(\d+)\s*দিনের/g, (_, n) => `${n}-day`],
    [/টানা\s*(\d+)\s*দিন\s*হিসাব\s*রেখেছেন/g, (_, n) => `${n}-day tracking streak`],
    [/আর\s*(\d+)\s*দিন\s*বাকি/g, (_, n) => `${plural(n, "day", "days")} left`],
    [/(\d+)\s*দিনে(?=[^\u0980-\u09FF]|$)/g, (_, n) => `in ${plural(n, "day", "days")}`],
    [/(\d+)%\s*ব্যবহৃত/g, (_, n) => `${n}% used`],
    [/(\d+)\s*টি\s*লেনদেন/g, (_, n) => plural(n, "transaction", "transactions")],
    [/(\d+)\s*টি\s*ওয়ালেট/g, (_, n) => plural(n, "wallet", "wallets")],
    [/(\d+)\s*টি\s*ট্যুর\s*সক্রিয়/g, (_, n) => plural(n, "active tour", "active tours")],
    [/(\d+)\s*টি\s*স্কিম\s*চালু/g, (_, n) => plural(n, "active plan", "active plans")],
    [/(\d+)\s*টি\s*ওয়ারেন্টি\s*কার্ড/g, (_, n) => plural(n, "warranty card", "warranty cards")],
    [/(\d+)\s*টি\s*বাকি/g, (_, n) => `${n} remaining`],
    [/(\d+)\s*%\s*বেশি/g, (_, n) => `${n}% higher`],
    [/(\d+)\s*%\s*কম/g, (_, n) => `${n}% lower`],
    [/(\d+)\s*ক্লাসে\s*1\s*মাস/g, (_, n) => `${n} classes/month`],
    [/(\d+)\s*সাল(?=[^\u0980-\u09FF]|$)/g, (_, n) => `${n}`],
    [/(\d+)\s*বছর(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "yr", "yrs")],
    [/(\d+)\s*জনের\s*ভাগ/g, (_, n) => `Split of ${n}`],
    [/(\d+)\s*জন(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "member", "members")],
    [/(\d+)\s*দিন(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "day", "days")],
    [/(\d+)\s*মাস\s*বাকি/g, (_, n) => `${plural(n, "month", "months")} due`],
    [/(\d+)\s*মাসের/g, (_, n) => `${plural(n, "month", "months")}\'`],
    [/(\d+)\s*মাস(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "month", "months")],
    [/(\d+)\s*মিনিট(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "min", "mins")],
    [/(\d+)\s*ক্লাস(?=[^\u0980-\u09FF]|$)/g, (_, n) => plural(n, "class", "classes")],
    [/(\d+)\s*টি(?=[^\u0980-\u09FF]|$)/g, (_, n) => `${n}`],
    [/(^|[^\u0980-\u09FF])জানুয়ারি(?=[^\u0980-\u09FF]|$)/g, '$1Jan'],
    [/(^|[^\u0980-\u09FF])ফেব্রুয়ারি(?=[^\u0980-\u09FF]|$)/g, '$1Feb'],
    [/(^|[^\u0980-\u09FF])মার্চ(?=[^\u0980-\u09FF]|$)/g, '$1Mar'],
    [/(^|[^\u0980-\u09FF])এপ্রিল(?=[^\u0980-\u09FF]|$)/g, '$1Apr'],
    [/(^|[^\u0980-\u09FF])মে(?=[^\u0980-\u09FF]|$)/g, '$1May'],
    [/(^|[^\u0980-\u09FF])জুন(?=[^\u0980-\u09FF]|$)/g, '$1Jun'],
    [/(^|[^\u0980-\u09FF])জুলাই(?=[^\u0980-\u09FF]|$)/g, '$1Jul'],
    [/(^|[^\u0980-\u09FF])আগস্ট(?=[^\u0980-\u09FF]|$)/g, '$1Aug'],
    [/(^|[^\u0980-\u09FF])সেপ্টেম্বর(?=[^\u0980-\u09FF]|$)/g, '$1Sep'],
    [/(^|[^\u0980-\u09FF])অক্টোবর(?=[^\u0980-\u09FF]|$)/g, '$1Oct'],
    [/(^|[^\u0980-\u09FF])নভেম্বর(?=[^\u0980-\u09FF]|$)/g, '$1Nov'],
    [/(^|[^\u0980-\u09FF])ডিসেম্বর(?=[^\u0980-\u09FF]|$)/g, '$1Dec']
  ];

  /* =======================================================
     5. PROTECTED PROPER NAMES (USER, STUDENTS, MESS, DEBTS)
     ======================================================= */
  let protectedNameMap = new Map();

  async function refreshProtectedNames() {
    const map = new Map();
    const addName = (val) => {
      const s = normNFC(String(val || '').trim());
      if (s.length < 2 || !hasBangla(s)) return;
      if (GENERIC_NON_NAMES.has(s) || EXACT_DICT[s]) return;
      map.set(s, transliterateBnName(s));
    };

    if (S() && S().settings) addName(S().settings.profileName);
    if (S() && Array.isArray(S().debts)) S().debts.forEach((d) => addName(d.personName));

    if (DB() && typeof DB().getAll === 'function') {
      try {
        const [students, members, cfgRow] = await Promise.all([
          DB().getAll('tuitionStudents').catch(() => []),
          DB().getAll('messMembers').catch(() => []),
          DB().get('settings', 'messConfig').catch(() => null)
        ]);
        students.forEach((st) => addName(st.name));
        members.forEach((m) => addName(m.name));
        if (cfgRow && cfgRow.value) {
          addName(cfgRow.value.managerName);
          addName(cfgRow.value.messName);
        }
      } catch (_) {}
    }

    protectedNameMap = map;
    if (typeof TR_CACHE !== 'undefined') TR_CACHE.clear();
  }

  /* =======================================================
     6. CORE OFFLINE TRANSLATION ENGINE
     ======================================================= */
  const TR_CACHE = new Map();
  const TR_CACHE_MAX = 2500;

  function translateOffline(rawStr) {
    if (!hasBangla(rawStr)) return rawStr;
    const cached = TR_CACHE.get(rawStr);
    if (cached !== undefined) return cached;
    const res = _translateOfflineUncached(rawStr);
    if (TR_CACHE.size >= TR_CACHE_MAX) TR_CACHE.clear();
    TR_CACHE.set(rawStr, res);
    return res;
  }

  function _translateOfflineUncached(rawStr) {
    const str = normNFC(rawStr);
    const trimmed = str.trim();

    if (EXACT_DICT[trimmed]) return str.replace(trimmed, EXACT_DICT[trimmed]);
    if (protectedNameMap.has(trimmed)) return str.replace(trimmed, protectedNameMap.get(trimmed));

    let out = toEnDigits(str);
    const outTrimPre = out.trim();
    if (EXACT_DICT[outTrimPre]) return out.replace(outTrimPre, EXACT_DICT[outTrimPre]);

    /* 1. Full dynamic sentences & grammar-safe rules */
    for (const [regex, rep] of REGEX_RULES) {
      if (!hasBangla(out)) return out;
      out = out.replace(regex, rep);
    }

    /* 2. Protected real names (boundary-safe) */
    if (protectedNameMap.size && hasBangla(out)) {
      const sortedNames = Array.from(protectedNameMap.entries()).sort((a, b) => b[0].length - a[0].length);
      for (const [bnName, enName] of sortedNames) {
        if (out.includes(bnName)) {
          out = out.replace(new RegExp(`(^|[^\u0980-\u09FF])${escapeRegex(bnName)}(?=[^\u0980-\u09FF]|$)`, 'g'), `$1${enName}`);
        }
      }
    }

    /* 3. Boundary-safe phrase & label lookup */
    if (hasBangla(out)) {
      for (const [rx, en, rawBn] of COMPILED_PHRASES) {
        if (out.includes(rawBn)) {
          out = out.replace(rx, `$1${en}`);
          if (!hasBangla(out)) break;
        }
      }
    }

    const outTrimPost = out.trim();
    if (EXACT_DICT[outTrimPost]) return out.replace(outTrimPost, EXACT_DICT[outTrimPost]);
    return out;
  }

  /* =======================================================
     7. DOM WALKER + ATTRIBUTES + NATIVE HOOKS (DATE/DIALOG/CANVAS)
     ======================================================= */
  let isTranslating = false;

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA'].includes(parent.tagName)) return;
    if (parent.closest && parent.closest('#hisab-home-note-banner, .no-translate')) return;
    const orig = node.nodeValue;
    if (!hasBangla(orig)) return;
    const nextVal = translateOffline(orig);
    if (nextVal !== orig) node.nodeValue = nextVal;
  }

  function translateNodeTree(root) {
    if (isTranslating || !root || !S() || !S().settings || S().settings.appLang !== 'en') return;
    isTranslating = true;

    try {
      if (root.nodeType === 3) {
        translateTextNode(root);
        return;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        translateTextNode(node);
      }

      if (root.querySelectorAll) {
        root.querySelectorAll('input[placeholder], textarea[placeholder], [title], [aria-label]').forEach((el) => {
          ['placeholder', 'title', 'aria-label'].forEach((attr) => {
            const val = el.getAttribute(attr);
            if (!hasBangla(val)) return;
            const nextVal = translateOffline(val);
            if (nextVal !== val) el.setAttribute(attr, nextVal);
          });
        });
      }
    } finally {
      isTranslating = false;
    }
  }

  function isEnMode() {
    return Boolean(
      (S() && S().settings && S().settings.appLang === 'en')
      || (document.documentElement && document.documentElement.getAttribute('lang') === 'en')
    );
  }

  function installAllHooks() {
    /* 1. Native English Date & Month Formatters */
    if (U() && !U()._i18nDatePatched) {
      U()._i18nDatePatched = true;
      const origDate = U().formatDateBn.bind(U());
      U().formatDateBn = function (isoDate) {
        if (isEnMode() && isoDate) {
          const parts = String(isoDate).slice(0, 10).split('-');
          if (parts.length === 3) {
            const m = EN_MONTHS_SHORT[parseInt(parts[1], 10) - 1] || parts[1];
            return `${parseInt(parts[2], 10)} ${m}, ${parts[0]}`;
          }
        }
        return origDate(isoDate);
      };

      const origMonth = U().formatMonthBn.bind(U());
      U().formatMonthBn = function (ym) {
        if (isEnMode() && ym) {
          const [y, m] = String(ym).split('-');
          return `${EN_MONTHS_SHORT[parseInt(m, 10) - 1] || m} ${y}`;
        }
        return origMonth(ym);
      };

      const origRel = U().formatRelativeDayBn.bind(U());
      U().formatRelativeDayBn = function (isoDate) {
        if (isEnMode()) {
          if (isoDate === U().todayISO()) return 'Today';
          if (isoDate === U().offsetDateISO(-1)) return 'Yesterday';
          return U().formatDateBn(isoDate);
        }
        return origRel(isoDate);
      };
    }

    /* 2. Toast, Confirm & Modal Hooks */
    if (U() && typeof U().toast === 'function' && !U()._i18nToastPatched) {
      U()._i18nToastPatched = true;
      const origToast = U().toast.bind(U());
      U().toast = function (msg, undoCb = null) {
        if (isEnMode() && hasBangla(msg)) return origToast(translateOffline(msg), undoCb);
        return origToast(msg, undoCb);
      };
    }

    if (U() && typeof U().confirm === 'function' && !U()._i18nConfirmPatched) {
      U()._i18nConfirmPatched = true;
      const origConfirm = U().confirm.bind(U());
      U().confirm = function (title, message) {
        if (isEnMode()) return origConfirm(translateOffline(title), translateOffline(message));
        return origConfirm(title, message);
      };
    }

    if (U() && typeof U().openModal === 'function' && !U()._i18nModalPatched) {
      U()._i18nModalPatched = true;
      const origOpenModal = U().openModal.bind(U());
      U().openModal = function (title, html) {
        const finalTitle = (isEnMode() && hasBangla(title)) ? translateOffline(title) : title;
        const res = origOpenModal(finalTitle, html);
        if (isEnMode()) {
          const sheet = document.getElementById('modal-sheet');
          if (sheet) translateNodeTree(sheet);
        }
        return res;
      };
    }

    /* 3. Canvas PNG Export Hook (Summary Cards, Cash Memos, Guardian Reports, Recap Stories) */
    if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype._i18nPatched) {
      CanvasRenderingContext2D.prototype._i18nPatched = true;
      const origFillText = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        const out = (isEnMode() && typeof text === 'string' && hasBangla(text)) ? translateOffline(text) : text;
        return maxWidth !== undefined ? origFillText.call(this, out, x, y, maxWidth) : origFillText.call(this, out, x, y);
      };
      const origMeasure = CanvasRenderingContext2D.prototype.measureText;
      CanvasRenderingContext2D.prototype.measureText = function (text) {
        const out = (isEnMode() && typeof text === 'string' && hasBangla(text)) ? translateOffline(text) : text;
        return origMeasure.call(this, out);
      };
    }

    /* 4. Protected Name Auto-Refresh on DB Save */
    if (DB() && typeof DB().put === 'function' && !DB()._i18nPutPatched) {
      DB()._i18nPutPatched = true;
      const origPut = DB().put.bind(DB());
      DB().put = async function (storeName, item) {
        const res = await origPut(storeName, item);
        if (['tuitionStudents', 'messMembers', 'debts', 'settings'].includes(storeName)) {
          refreshProtectedNames();
        }
        return res;
      };
    }
  }

  async function setAppLanguage(lang) {
    if (!S()) return;
    const target = lang === 'en' ? 'en' : 'bn';
    await S().saveSetting('appLang', target);
    await S().saveSetting('bnDigits', false);
    localStorage.setItem('hisabpro_banner_lang_v2', target);
    document.documentElement.setAttribute('lang', target);
    document.title = target === 'en' ? 'Ortho Lipi — Personal Finance Manager' : 'অর্থলিপি — ব্যক্তিগত হিসাব ব্যবস্থাপক';

    await refreshProtectedNames();
    if (App.UI) App.UI.refreshAll();
    if (target === 'en') translateNodeTree(document.body);
    U().toast(target === 'en' ? 'Language switched to English (100% Offline)' : 'অ্যাপের ভাষা বাংলা করা হয়েছে');
  }

  function injectLanguageRowInSettings() {
    if (!App.Tools || typeof App.Tools.renderMore !== 'function') return;
    const origMore = App.Tools.renderMore.bind(App.Tools);

    App.Tools.renderMore = function () {
      origMore();
      const more = document.getElementById('view-more');
      if (!more || document.getElementById('settings-app-lang-row')) return;

      const curLang = (S().settings && S().settings.appLang) || 'bn';
      const cards = more.querySelectorAll('.card');
      const appearanceCard = Array.from(cards).find((c) => c.querySelector('#settings-dark-toggle')) || cards[1];
      if (!appearanceCard) return;

      const row = document.createElement('div');
      row.id = 'settings-app-lang-row';
      row.className = 'setting-row';
      row.style.cssText = 'flex-direction:column;align-items:stretch;';
      row.innerHTML = `
        <div style="margin-bottom:6px;">
          <div class="setting-title">${curLang === 'en' ? 'App Language' : 'অ্যাপের ভাষা'}</div>
        </div>
        <div class="segment" style="margin-bottom:0;">
          <button type="button" class="segment-btn ${curLang === 'bn' ? 'active' : ''}" onclick="App.I18n.setLang('bn')">বাংলা</button>
          <button type="button" class="segment-btn ${curLang === 'en' ? 'active' : ''}" onclick="App.I18n.setLang('en')">English</button>
        </div>
      `;
      appearanceCard.insertBefore(row, appearanceCard.children[1] || null);
      if (curLang === 'en') translateNodeTree(more);
    };
  }

  App.I18n = {
    setLang: setAppLanguage,
    refreshNames: refreshProtectedNames,
    transliterate: transliterateBnName,
    t: translateOffline
  };

  document.addEventListener('DOMContentLoaded', () => {
    installAllHooks();
    injectLanguageRowInSettings();

    const pendingNodes = new Set();
    let i18nRaf = 0;
    const flushPendingI18n = () => {
      i18nRaf = 0;
      if (isTranslating || !isEnMode() || !pendingNodes.size) {
        pendingNodes.clear();
        return;
      }
      const list = Array.from(pendingNodes);
      pendingNodes.clear();
      for (let i = 0; i < list.length; i += 1) {
        const node = list[i];
        if (!node || !node.isConnected) continue;
        translateNodeTree(node);
      }
    };
    const observer = new MutationObserver((mutations) => {
      if (isTranslating || !isEnMode()) return;
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i];
        if (m.type === 'characterData' && m.target) {
          const p = m.target.parentElement;
          if (!p || (p.closest && p.closest('.no-translate'))) continue;
          if (hasBangla(m.target.nodeValue)) pendingNodes.add(m.target);
          continue;
        }
        for (let j = 0; j < m.addedNodes.length; j += 1) {
          const n = m.addedNodes[j];
          if (n.nodeType === 1) {
            if (n.classList && n.classList.contains('no-translate')) continue;
            if (n.closest && n.closest('.no-translate')) continue;
            pendingNodes.add(n);
          } else if (n.nodeType === 3 && hasBangla(n.nodeValue)) {
            pendingNodes.add(n);
          }
        }
      }
      if (pendingNodes.size && !i18nRaf) {
        i18nRaf = requestAnimationFrame(flushPendingI18n);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    setTimeout(async () => {
      await refreshProtectedNames();
      if (isEnMode()) {
        document.documentElement.setAttribute('lang', 'en');
        document.title = 'Ortho Lipi — Personal Finance Manager';
        translateNodeTree(document.body);
      }
    }, 250);
  });
})();
