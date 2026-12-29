/* =========================================================
   হিসাব প্রো — আনলিমিটেড লাইভ + ১,২০০+ অফলাইন নোট ব্যানার
   (টিউশন/মেস ও ওয়ালেট সেকশনের মাঝে চিকন প্রিমিয়াম ব্যানার)
   কোনো Next বাটন নেই — হোমে ফিরলেই অটো নতুন নোট, রিপিট হবে না
   ========================================================= */
window.App = window.App || {};

(function () {
  /* ১. ৫০টি বাছাইকৃত মূল অফলাইন নোট (বাংলা ও ইংরেজি) */
  const CORE_NOTES = [
    { id: 'c1', bn: 'ছোট ছোট সঞ্চয়ই একদিন বড় স্বপ্নের ভিত্তি গড়ে দেয়।', en: 'Small daily savings quietly build the foundation of big dreams.', author: 'ওয়ারেন বাফেট' },
    { id: 'c2', bn: 'কল্পনা জ্ঞানের চেয়েও গুরুত্বপূর্ণ।', en: 'Imagination is more important than knowledge.', author: 'আলবার্ট আইনস্টাইন' },
    { id: 'c3', bn: 'যে ব্যক্তি কখনো ভুল করেনি, সে কখনো নতুন কিছু করার চেষ্টা করেনি।', en: 'Anyone who has never made a mistake has never tried anything new.', author: 'আলবার্ট আইনস্টাইন' },
    { id: 'c4', bn: 'জীবনটা সাইকেল চালানোর মতো; ভারসাম্য রাখতে হলে চলতে থাকতে হবে।', en: 'Life is like riding a bicycle; to keep your balance, you must keep moving.', author: 'আলবার্ট আইনস্টাইন' },
    { id: 'c5', bn: 'পায়ের নিচে নয়, আকাশের তারার দিকে তাকাও।', en: 'Look up at the stars and not down at your feet.', author: 'স্টিফেন হকিং' },
    { id: 'c6', bn: 'বুদ্ধিমত্তা হলো পরিবর্তনের সাথে খাপ খাইয়ে নেওয়ার ক্ষমতা।', en: 'Intelligence is the ability to adapt to change.', author: 'স্টিফেন হকিং' },
    { id: 'c7', bn: 'জীবনে কোনো কিছুকেই ভয় পাওয়ার দরকার নেই, শুধু তা বুঝতে হবে।', en: 'Nothing in life is to be feared, it is only to be understood.', author: 'মেরি কুরি' },
    { id: 'c8', bn: 'স্বপ্ন সেটা নয় যা তুমি ঘুমিয়ে দেখো, স্বপ্ন সেটাই যা তোমাকে ঘুমাতে দেয় না।', en: 'Dream is not what you see in sleep; it is the thing that does not let you sleep.', author: 'এ. পি. জে. আব্দুল কালাম' },
    { id: 'c9', bn: 'সূর্যের মতো দীপ্তিমান হতে হলে প্রথমে সূর্যের মতো পুড়তে হবে।', en: 'If you want to shine like a sun, first burn like a sun.', author: 'এ. পি. জে. আব্দুল কালাম' },
    { id: 'c10', bn: 'অভ্যাস বদলাও, অভ্যাসই তোমার ভবিষ্যৎ বদলে দেবে।', en: 'Change your habits, and your habits will change your future.', author: 'এ. পি. জে. আব্দুল কালাম' },
    { id: 'c11', bn: 'আমরা যা জানি তা এক ফোঁটা, আর যা জানি না তা এক মহাসাগর।', en: 'What we know is a drop, what we do not know is an ocean.', author: 'আইজ্যাক নিউটন' },
    { id: 'c12', bn: 'প্রতিভা হলো ১% অনুপ্রেরণা এবং ৯৯% কঠোর পরিশ্রম।', en: 'Genius is one percent inspiration and ninety-nine percent perspiration.', author: 'টমাস এডিসন' },
    { id: 'c13', bn: 'সৌভাগ্য কেবল প্রস্তুত মনকেই সহায়তা করে।', en: 'Fortune favors the prepared mind.', author: 'লুই পাস্তুর' },
    { id: 'c14', bn: 'কেবল তীরে দাঁড়িয়ে জল দেখলে তুমি কখনো সাগর পাড়ি দিতে পারবে না।', en: 'You cannot cross the sea merely by standing and staring at the water.', author: 'রবীন্দ্রনাথ ঠাকুর' },
    { id: 'c15', bn: 'যদি তোর ডাক শুনে কেউ না আসে, তবে একলা চলো রে।', en: 'If no one responds to your call, walk alone.', author: 'রবীন্দ্রনাথ ঠাকুর' },
    { id: 'c16', bn: 'সংকল্পবদ্ধ মানুষের কাছে অসম্ভব বলে কোনো শব্দ নেই।', en: 'For the determined mind, the word impossible does not exist.', author: 'কাজী নজরুল ইসলাম' },
    { id: 'c17', bn: 'ভালো মানুষ হওয়া সহজ, কিন্তু ভালো মানুষ হয়ে থাকাটাই সবচেয়ে কঠিন।', en: 'Becoming good is easy; staying good is the hardest part.', author: 'হুমায়ূন আহমেদ' },
    { id: 'c18', bn: 'জাগো, ওঠো এবং লক্ষ্যে না পৌঁছানো পর্যন্ত থেমো না।', en: 'Arise, awake, and stop not till the goal is reached.', author: 'স্বামী বিবেকানন্দ' },
    { id: 'c19', bn: 'নিজেকে দুর্বল ভাবাটাই সবচেয়ে বড় পাপ।', en: 'Thinking of yourself as weak is the greatest sin.', author: 'স্বামী বিবেকানন্দ' },
    { id: 'c20', bn: 'খরচ করার পর যা বাকি থাকে তা নয়, সঞ্চয় করার পর যা বাকি থাকে তা খরচ করো।', en: 'Do not save what is left after spending; spend what is left after saving.', author: 'ওয়ারেন বাফেট' },
    { id: 'c21', bn: 'নিজের ওপর বিনিয়োগ করাই পৃথিবীর সেরা বিনিয়োগ।', en: 'The best investment you can make is in yourself.', author: 'ওয়ারেন বাফেট' },
    { id: 'c22', bn: 'ছোট্ট একটি ফুটোই বিশাল জাহাজ ডুবিয়ে দেয়; ছোট খরচের দিকেও নজর দাও।', en: 'Beware of little expenses; a small leak will sink a great ship.', author: 'বেঞ্জামিন ফ্রাঙ্কলিন' },
    { id: 'c23', bn: 'জ্ঞানের পেছনে বিনিয়োগই সবচেয়ে বেশি লভ্যাংশ দেয়।', en: 'An investment in knowledge pays the best interest.', author: 'বেঞ্জামিন ফ্রাঙ্কলিন' },
    { id: 'c24', bn: 'আজকের কাজ কালকের জন্য ফেলে রেখো না।', en: 'Never leave that till tomorrow which you can do today.', author: 'বেঞ্জামিন ফ্রাঙ্কলিন' },
    { id: 'c25', bn: 'টাকার জন্য কাজ কোরো না, টাকাকে তোমার জন্য কাজ করতে শেখাও।', en: 'Do not work for money; make money work for you.', author: 'রবার্ট কিয়োসাকি' },
    { id: 'c26', bn: 'অর্থ ভালো ভৃত্য, কিন্তু খুব খারাপ প্রভু।', en: 'Money is a great servant but a bad master.', author: 'ফ্রান্সিস বেকন' },
    { id: 'c27', bn: 'আমরা বারবার যা করি তা-ই আমাদের পরিচয়।', en: 'We are what we repeatedly do.', author: 'অ্যারিস্টটল' },
    { id: 'c28', bn: 'ধৈর্য তেতো, কিন্তু এর ফল অত্যন্ত মিষ্টি।', en: 'Patience is bitter, but its fruit is sweet.', author: 'অ্যারিস্টটল' },
    { id: 'c29', bn: 'তুমি কত ধীরে যাচ্ছো তা ব্যাপার নয়, যতক্ষণ না তুমি থেমে যাচ্ছো।', en: 'It does not matter how slowly you go as long as you do not stop.', author: 'কনফুসিয়াস' },
    { id: 'c30', bn: 'হাজার মাইলের যাত্রা শুরু হয় একটি মাত্র পদক্ষেপ দিয়ে।', en: 'A journey of a thousand miles begins with a single step.', author: 'লাও জু' },
    { id: 'c31', bn: 'তোমার জীবনের সুখ নির্ভর করে তোমার চিন্তার গুণগত মানের ওপর।', en: 'The happiness of your life depends upon the quality of your thoughts.', author: 'মার্কাস অরেলিয়াস' },
    { id: 'c32', bn: 'সৌভাগ্য হলো প্রস্তুতি ও সুযোগের মিলনস্থল।', en: 'Luck is what happens when preparation meets opportunity.', author: 'সেনেকা' },
    { id: 'c33', bn: 'তোমার ক্ষতস্থান দিয়েই আলো ভেতরে প্রবেশ করে।', en: 'The wound is the place where the light enters you.', author: 'জালালউদ্দিন রুমি' },
    { id: 'c34', bn: 'অন্ধকার রাতও একদিন শেষ হবে এবং সূর্য আবার উঠবে।', en: 'Even the darkest night will end and the sun will rise.', author: 'ভিক্টর হুগো' },
    { id: 'c35', bn: 'এগিয়ে যাওয়ার রহস্য হলো কাজটি শুরু করে দেওয়া।', en: 'The secret of getting ahead is getting started.', author: 'মার্ক টোয়েন' },
    { id: 'c36', bn: 'কাজটি সম্পন্ন না হওয়া পর্যন্ত সবসময়ই তা অসম্ভব মনে হয়।', en: 'It always seems impossible until it is done.', author: 'নেলসন ম্যান্ডেলা' },
    { id: 'c37', bn: 'আমি কখনো হারি না—হয় আমি জিতি, নয়তো আমি শিখি।', en: 'I never lose. I either win or learn.', author: 'নেলসন ম্যান্ডেলা' },
    { id: 'c38', bn: 'ভবিষ্যৎ অনুমান করার সবচেয়ে ভালো উপায় হলো তা নিজে তৈরি করা।', en: 'The best way to predict the future is to create it.', author: 'আব্রাহাম লিংকন' },
    { id: 'c39', bn: 'মহান কাজ করার একমাত্র উপায় হলো তুমি যা করছো তা ভালোবাসা।', en: 'The only way to do great work is to love what you do.', author: 'স্টিভ জবস' },
    { id: 'c40', bn: 'সরলতাই হলো চূড়ান্ত পরিশীলন।', en: 'Simplicity is the ultimate sophistication.', author: 'লিওনার্দো দা ভিঞ্চি' },
    { id: 'c41', bn: 'কিছু মানুষ জীবনে এসে সব ক্লান্তি নিঃশব্দে মুছে দেয়।', en: 'Some people walk into your life and quietly erase every exhaustion.', author: 'রোমান্টিক' },
    { id: 'c42', bn: 'ভালোবাসা মানে বড় প্রতিশ্রুতি নয়, প্রতিদিন পাশে থাকার নীরব আশ্বাস।', en: 'Love is not a grand promise; it is the quiet comfort of staying every day.', author: 'রোমান্টিক' },
    { id: 'c43', bn: 'হাজারো ব্যস্ততার মাঝেও প্রিয় মানুষের একটি হাসিই দিনের সেরা উপহার।', en: 'Even in the busiest day, one smile from someone dear is the finest gift.', author: 'রোমান্টিক' },
    { id: 'c44', bn: 'এক কাপ চা আর প্রিয় মানুষের সাথে নীরব গল্প—সুখ আসলে এতটাই সহজ।', en: 'A warm cup of tea and quiet talks with someone you love—happiness is that simple.', author: 'রোমান্টিক' },
    { id: 'c45', bn: 'যে তোমাকে না বলা কথাও বুঝে নেয়, তাকে কখনো হারিয়ে যেও না।', en: 'Never lose the one who understands even your unspoken words.', author: 'রোমান্টিক' },
    { id: 'c46', bn: 'দূরত্ব কখনো সম্পর্ক কমায় না, যদি দুই হৃদয়ে বিশ্বাস অটুট থাকে।', en: 'Distance never weakens a bond when trust remains unbroken.', author: 'রোমান্টিক' },
    { id: 'c47', bn: 'শৃঙ্খলা হলো লক্ষ্য এবং অর্জনের মধ্যকার সেতু।', en: 'Discipline is the bridge between goals and accomplishment.', author: 'জিম রন' },
    { id: 'c48', bn: 'ছোট ছোট অভ্যাসের নিয়মিত অনুশীলনই একদিন বিশাল পরিবর্তন আনে।', en: 'Small habits practiced daily eventually create remarkable results.', author: 'জেমস ক্লিয়ার' },
    { id: 'c49', bn: 'শান্তি আসে ভেতর থেকে; বাইরে তা খুঁজো না।', en: 'Peace comes from within; do not seek it without.', author: 'গৌতম বুদ্ধ' },
    { id: 'c50', bn: 'সৎ পথে অল্প আয়ও অসৎ পথের বিশাল সম্পদের চেয়ে বহুগুণ শান্তিদায়ক।', en: 'A modest honest earning brings far greater peace than vast dishonest wealth.', author: 'হজরত আলী (রা.)' }
  ];

  /* ২. ১,২০০+ অফলাইন নোট জেনারেটর (৪টি ক্যাটাগরি × ১৫ শুরু × ২০ মূল ভাবনা = ১,২০০ ইউনিক নোট) */
  const OFFLINE_TEMPLATES = [
    {
      key: 'adv',
      authorBn: 'দৈনিক উপদেশ',
      authorEn: 'Daily Advice',
      startsBn: [
        'মনে রেখো,', 'প্রতিদিন মনে রাখবে,', 'একটি ছোট্ট উপদেশ—', 'বুদ্ধিমানের কাজ হলো,', 'সাফল্যের প্রথম নিয়ম:',
        'জীবনের সহজ সূত্র—', 'শান্ত মনে ভাবো,', 'নিজের ভালোর জন্য,', 'সফল মানুষেরা জানেন,', 'প্রতিটি সকালে ভাবো,',
        'সময়ের সেরা শিক্ষা—', 'কখনো ভুলে যেও না,', 'অভিজ্ঞতা বলে,', 'সঠিক পথে থাকতে হলে,', 'ভবিষ্যৎ গড়তে চাইলে,'
      ],
      startsEn: [
        'Remember,', 'Keep in mind daily:', 'A small piece of advice —', 'The wise choice is simple:', 'First rule of success:',
        'A simple rule of life —', 'Think calmly:', 'For your own peace,', 'Successful people know:', 'Reflect every morning:',
        'Time’s best lesson —', 'Never forget:', 'Experience teaches us:', 'To stay on the right path,', 'To build your future,'
      ],
      coresBn: [
        'প্রয়োজন আর শখের পার্থক্য বুঝতে পারাই প্রকৃত সঞ্চয়।',
        'আয় বাড়ানোর আগে অপ্রয়োজনীয় খরচ কমানো শেখো।',
        'রাগের মাথায় কোনো সিদ্ধান্ত নিও না, আবেগে কোনো খরচ কোরো না।',
        'প্রতিদিন নতুন কিছু শেখার অভ্যাস তোমাকে সবার থেকে এগিয়ে রাখবে।',
        'ছোট ছোট সঞ্চয়ই বিপদের দিনে সবচেয়ে বড় ভরসা হয়ে দাঁড়ায়।',
        'অন্যের সাথে তুলনা না করে গতকালের নিজের সাথে তুলনা করো।',
        'সময়ের সঠিক মূল্য দিলে সময় তোমাকে সেরা পুরস্কার দেবে।',
        'বাজেট মেনে চললে মাস শেষে কখনোই চিন্তায় পড়তে হয় না।',
        'কথা কম বলে কাজে মনোযোগ দিলে ফলাফল নিজেই কথা বলবে।',
        'সৎ পরিশ্রম কখনোই বৃথা যায় না, শুধু একটু ধৈর্য ধরতে হয়।',
        'ভালো বই আর ভালো মানুষের সঙ্গ তোমাকে কখনো ঠকাবে না।',
        'সুযোগের অপেক্ষায় না থেকে নিজেকে সুযোগের যোগ্য করে তোলো।',
        'ভুল হলে ভেঙে না পড়ে সেখান থেকে শিক্ষা নিয়ে সামনে এগোও।',
        'নিজের স্বাস্থ্য, সময় আর হিসাব—এই তিনটিতে কখনো অবহেলা কোরো না।',
        'কৃতজ্ঞতা মনকে শান্ত রাখে এবং জীবনে আরও বরকত নিয়ে আসে।',
        'বড় লক্ষ্য অর্জনের জন্য প্রতিদিন অন্তত একটি ছোট পদক্ষেপ নাও।',
        'অতিরিক্ত চিন্তা সমাধান আনে না, বরং সঠিক পরিকল্পনাই সমাধান আনে।',
        'মানুষকে সম্মান দিলে নিজের মর্যাদা কখনো কমে না, বরং বাড়ে।',
        'ধীরে শুরু করা কোনো দোষ নয়, কিন্তু মাঝপথে হাল ছাড়াটাই ভুল।',
        'আজকের ছোট্ট শৃঙ্খলাই আগামীকালের বড় স্বাধীনতার চাবিকাঠি।'
      ],
      coresEn: [
        'knowing the difference between need and luxury is true saving.',
        'master trimming waste before chasing higher income.',
        'never decide in anger and never spend purely on impulse.',
        'learning something new every day keeps you ahead of the crowd.',
        'small savings become your strongest shield on hard days.',
        'compare yourself only to who you were yesterday, not to others.',
        'respect your time, and time will reward you generously.',
        'following a simple budget removes end-of-month stress.',
        'speak less and focus more; let your results do the talking.',
        'honest hard work never goes to waste—it only asks for patience.',
        'good books and good company will never betray you.',
        'instead of waiting for luck, prepare yourself for opportunity.',
        'do not break over mistakes; learn from them and move forward.',
        'never neglect your health, your time, or your daily accounts.',
        'gratitude calms the heart and multiplies everyday joy.',
        'take at least one small step every day toward your big goal.',
        'overthinking solves nothing; clear planning solves everything.',
        'respecting others never lowers your worth—it elevates it.',
        'starting slow is fine; quitting halfway is the only real loss.',
        'today’s small discipline is the key to tomorrow’s freedom.'
      ]
    },
    {
      key: 'rom',
      authorBn: 'অনুভূতি ও ভালোবাসা',
      authorEn: 'Love & Warmth',
      startsBn: [
        'সত্যি বলতে,', 'হৃদয়ের কথা—', 'ভালোবাসার সৌন্দর্য হলো,', 'সম্পর্কের আসল রূপ—', 'মনে রেখো,',
        'নীরব অনুভূতি:', 'প্রিয় মানুষের জন্য,', 'ভালোবাসা শেখায়,', 'জীবনের মিষ্টি সত্য—', 'একটি সুন্দর ভাবনা:',
        'হৃদয় থেকে বলছি,', 'গভীর সম্পর্কের চিহ্ন—', 'সুখের ছোট্ট রহস্য:', 'মন ছুঁয়ে যাওয়া কথা—', 'প্রতিদিন অনুভব করো,'
      ],
      startsEn: [
        'Honestly,', 'From the heart —', 'The beauty of love is this:', 'True connection means:', 'Always remember,',
        'A quiet feeling:', 'For someone dear,', 'Love gently teaches us:', 'A sweet truth of life —', 'A warm thought:',
        'Speaking from the heart,', 'The sign of a deep bond —', 'A little secret of joy:', 'A gentle reminder —', 'Feel this every day:'
      ],
      coresBn: [
        'সঠিক মানুষ কখনো তোমার ডানা কাটে না, বরং উড়তে সাহস জোগায়।',
        'পাশে থাকার জন্য হাজারটা কারণ লাগে না, শুধু একটু আন্তরিকতাই যথেষ্ট।',
        'ছোট ছোট যত্নই একটি সম্পর্ককে সারাজীবন সুন্দর করে রাখে।',
        'ক্লান্ত দিনের শেষে প্রিয় মানুষের একটু খোঁজই মন ভালো করে দেয়।',
        'ভালোবাসা মানে দখল করা নয়, বরং একজন আরেকজনের শান্তির আশ্রয় হওয়া।',
        'বিশ্বাস আর সম্মান থাকলে দূরত্ব কখনো ভালোবাসা কমাতে পারে না।',
        'একসাথে নীরবে বসে থাকাটাও কখনো কখনো সেরা গল্প হয়ে ওঠে।',
        'প্রিয় মানুষের হাসির চেয়ে সুন্দর দৃশ্য পৃথিবীতে আর কিছু নেই।',
        'যে তোমার নীরবতা বোঝে, সে-ই তোমার সবচেয়ে আপন মানুষ।',
        'ভালোবাসা বড় উপহারে নয়, বরং প্রতিদিনের ছোট্ট খেয়ালে বেঁচে থাকে।',
        'সত্যিকারের আপনজনেরা ব্যস্ততার মাঝেও সময় বের করে নেয়।',
        'কঠিন সময়ে হাত ধরে থাকা মানুষটিই জীবনের সবচেয়ে বড় সম্পদ।',
        'কোমল ব্যবহার আর একটু ধৈর্য যেকোনো সম্পর্ককে অটুট করে তোলে।',
        'ভালোবাসার মানুষ পাশে থাকলে পৃথিবীর সব পথই সহজ মনে হয়।',
        'মনের মিল থাকলে সাধারণ দিনগুলোও উৎসবের মতো সুন্দর লাগে।',
        'একটি আন্তরিক “ভালো থেকো” অনেক সময় হাজার কথার চেয়েও দামি।',
        'ভুল বোঝাবুঝি নয়, বরং খোলামেলা কথাই সম্পর্ককে বাঁচিয়ে রাখে।',
        'যে তোমাকে বদলাতে চায় না, বরং যেমন আছো তেমনই ভালোবাসে, তাকে আগলে রেখো।',
        'সুখ খুঁজতে দূরে যেতে হয় না, প্রিয়জনদের হাসিতেই তা লুকিয়ে থাকে।',
        'হৃদয়ে ভালোবাসা থাকলে জীবনের প্রতিটি সকাল নতুন আলো নিয়ে আসে।'
      ],
      coresEn: [
        'the right person never clips your wings; they give you courage to fly.',
        'staying close needs no grand reason—just genuine care is enough.',
        'small acts of kindness keep a relationship bright for a lifetime.',
        'after a tiring day, one caring message from someone dear heals everything.',
        'love is not about control; it is about becoming each other’s safe harbor.',
        'where trust and respect live, distance can never weaken love.',
        'sitting together in comfortable silence can be the best conversation.',
        'nothing in this world shines brighter than a loved one’s smile.',
        'the one who understands your silence is truly closest to your heart.',
        'love lives not in expensive gifts, but in everyday thoughtfulness.',
        'people who truly care always find a moment, even on busy days.',
        'the hand that holds yours during hard times is life’s greatest treasure.',
        'gentle words and a little patience make any bond unbreakable.',
        'with the right person beside you, even rough roads feel easy.',
        'when two hearts align, ordinary days feel like celebrations.',
        'a sincere “take care” often weighs more than a thousand speeches.',
        'honest conversation, not assumptions, keeps love alive.',
        'cherish the one who loves you as you are without trying to reshape you.',
        'you never have to travel far for joy; it hides in the smiles of loved ones.',
        'when the heart carries love, every morning arrives with fresh light.'
      ]
    },
    {
      key: 'dis',
      authorBn: 'শৃঙ্খলা ও আদেশ',
      authorEn: 'Discipline',
      startsBn: [
        'নিজেকে বলো:', 'আজকের সংকল্প—', 'শৃঙ্খলার নিয়ম:', 'এখনই শুরু করো—', 'অজুহাত নয়,',
        'লক্ষ্য স্থির রাখো:', 'প্রতিদিনের শপথ—', 'কাজের মানুষ হও:', 'নিজের প্রতি আদেশ—', 'সফল হতে চাইলে,',
        'মনোযোগ দাও:', 'সময় নষ্ট কোরো না—', 'শক্ত হও:', 'দৃঢ় প্রতিজ্ঞা—', 'নিয়ম মানো:'
      ],
      startsEn: [
        'Tell yourself:', 'Today’s resolve —', 'Rule of discipline:', 'Start right now —', 'No excuses:',
        'Keep your focus sharp:', 'Daily promise —', 'Be a person of action:', 'Command to yourself —', 'If you want to win,',
        'Stay focused:', 'Do not waste time —', 'Stand strong:', 'Firm commitment —', 'Follow the rule:'
      ],
      coresBn: [
        'সকালটা গুছিয়ে শুরু করো, পুরো দিনটাই তোমার নিয়ন্ত্রণে থাকবে।',
        'আজকের কাজ আজই শেষ করো—কালকের জন্য শুধু নতুন লক্ষ্য রাখো।',
        'আলস্য ত্যাগ করে প্রতিদিন অন্তত এক ঘণ্টা নিজের দক্ষতা বাড়াও।',
        'কঠিন কাজটি আগে শেষ করো, বাকি দিনটা অনেক হালকা লাগবে।',
        'প্রতিদিন রাতের আগে সারাদিনের হিসাব ও কাজ একবার মিলিয়ে নাও।',
        'অপ্রয়োজনীয় স্ক্রলিং কমিয়ে সেই সময়টা নিজের উন্নতিতে লাগাও।',
        'নিজের দেওয়া প্রতিশ্রুতি আগে নিজেই রক্ষা করতে শেখো।',
        'বাধা এলে থেমে যেও না, বরং নতুন পথ খুঁজে বের করো।',
        'ধৈর্য হারিও না—প্রতিটি বড় সাফল্য সময় ও শ্রম দাবি করে।',
        'অভিযোগ বন্ধ করে সমাধানের দিকে পুরো মনোযোগ দাও।',
        'প্রতিদিন নির্দিষ্ট সময়ে ঘুমাও এবং ভোরে ওঠার অভ্যাস গড়ো।',
        'নিজের দুর্বলতাকে ভয় না পেয়ে প্রতিদিন একটু একটু করে তা জয় করো।',
        'কাজের সময় শুধু কাজেই মন দাও, বিভ্রান্তি দূরে সরিয়ে রাখো।',
        'ছোট কাজকেও নিখুঁতভাবে করার অভ্যাসই তোমাকে আলাদা করে তুলবে।',
        'নিজের লক্ষ্যকে প্রতিদিন চোখের সামনে রাখো এবং সেই অনুযায়ী চলো।',
        'ক্লান্ত লাগলে একটু বিশ্রাম নাও, কিন্তু কখনোই হাল ছেড়ো না।',
        'আয়ের প্রতিটি টাকা কোথায় যাচ্ছে তার স্পষ্ট হিসাব রাখো।',
        'আজকের পরিশ্রমই আগামী পাঁচ বছর পরের জীবনকে সুন্দর করবে।',
        'নিজের মনকে নিয়ন্ত্রণ করো, নইলে মন তোমাকে নিয়ন্ত্রণ করবে।',
        'প্রতিদিন গতকালের চেয়ে অন্তত এক শতাংশ ভালো হওয়ার চেষ্টা করো।'
      ],
      coresEn: [
        'win the morning with order, and the whole day stays in your control.',
        'finish today’s tasks today; save tomorrow only for new goals.',
        'drop laziness and invest at least one hour daily in your skills.',
        'tackle the hardest task first, and the rest of the day feels light.',
        'review your accounts and tasks every night before going to sleep.',
        'cut mindless scrolling and invest that time in your own growth.',
        'learn to keep the promises you make to yourself first.',
        'when obstacles appear, never stop—find a smarter path around them.',
        'stay patient; every meaningful achievement demands time and sweat.',
        'stop complaining and direct all your energy toward solutions.',
        'sleep on time and build the habit of waking up early.',
        'do not fear your weaknesses; conquer them bit by bit every day.',
        'when it is time to work, work with full focus and zero distractions.',
        'doing small things with excellence sets you apart from everyone else.',
        'keep your goal visible every day and align your actions with it.',
        'rest when you feel tired, but never consider quitting.',
        'track every single taka so your money always obeys your plan.',
        'today’s effort quietly builds the comfort of your next five years.',
        'master your own mind, or your impulses will master you.',
        'aim to be at least one percent better than you were yesterday.'
      ]
    },
    {
      key: 'lif',
      authorBn: 'জীবনদর্শন',
      authorEn: 'Life Philosophy',
      startsBn: [
        'জীবন শেখায়,', 'গভীর সত্য হলো,', 'শান্তির পথ—', 'সময়ের দর্শন:', 'একটি সুন্দর সত্য—',
        'মনে শান্তি রাখতে,', 'জীবনের অর্থ হলো,', 'অভিজ্ঞতার আলোকে,', 'মানুষের আসল শক্তি—', 'ভেবে দেখো,',
        'সত্যিকারের সুখ—', 'জীবনের প্রতিটি বাঁকে,', 'আত্মার প্রশান্তি:', 'সময়ের সাথে বুঝবে,', 'সহজ জীবনদর্শন—'
      ],
      startsEn: [
        'Life teaches us:', 'A deep truth is this:', 'The path to peace —', 'Wisdom of time:', 'A quiet truth —',
        'To keep your mind peaceful,', 'The meaning of life is:', 'In the light of experience,', 'True human strength —', 'Pause and reflect:',
        'Real happiness —', 'At every turn of life,', 'Peace of the soul:', 'With time you will see:', 'Simple philosophy —'
      ],
      coresBn: [
        'কঠিন সময় মানুষকে ভাঙে না, বরং ভেতরের আসল শক্তি চিনিয়ে দেয়।',
        'অল্পতে সন্তুষ্ট থাকা মানে স্বপ্ন ছোট করা নয়, বরং মনকে শান্ত রাখা।',
        'অন্ধকার যত গভীর হয়, ভোরের আলো তত দ্রুত কাছে চলে আসে।',
        'নিজের সাথে সৎ থাকলে পৃথিবীর কোনো ঝড়ই তোমাকে টলাতে পারবে না।',
        'সবকিছু তোমার নিয়ন্ত্রণে থাকবে না, কিন্তু তোমার প্রতিক্রিয়া তোমার হাতেই।',
        'অতীত বদলানো যায় না, তবে আজকের সিদ্ধান্ত দিয়ে ভবিষ্যৎ সাজানো যায়।',
        'নীরবতা অনেক সময় সবচেয়ে বুদ্ধিমান ও শক্তিশালী উত্তর।',
        'মানুষের প্রকৃত পরিচয় তার সম্পদে নয়, বরং তার ব্যবহারে প্রকাশ পায়।',
        'প্রতিটি দিনই নতুন করে শুরু করার আরেকটি সুন্দর সুযোগ।',
        'যত বেশি সরলভাবে বাঁচবে, জীবন তত বেশি আনন্দময় হয়ে উঠবে।',
        'অন্যের উপকার করলে যে প্রশান্তি মেলে, তা কোনো অর্থ দিয়ে কেনা যায় না।',
        'ঝড় চিরকাল থাকে না; ধৈর্য ধরলে আকাশ আবার পরিষ্কার হবেই।',
        'বড় হওয়ার চেয়ে ভালো মানুষ হওয়াটাই জীবনের সবচেয়ে বড় সার্থকতা।',
        'হারিয়ে যাওয়া জিনিসের শোকে বর্তমানের সুন্দর মুহূর্তগুলো নষ্ট কোরো না।',
        'নিজেকে ভালোবাসা এবং নিজের যত্ন নেওয়া কোনো স্বার্থপরতা নয়।',
        'জীবনের সেরা অধ্যায়গুলো অনেক সময় সবচেয়ে কঠিন পরীক্ষার পরই শুরু হয়।',
        'হাসিমুখে দিন শুরু করলে অর্ধেক দুশ্চিন্তা এমনিতেই দূরে সরে যায়।',
        'যা তোমার জন্য কল্যাণকর, তা সঠিক সময়ে তোমার কাছেই ফিরে আসবে।',
        'মনের উদারতা মানুষকে কখনো গরিব করে না, বরং আরও সমৃদ্ধ করে।',
        'শান্ত মন নিয়ে নেওয়া প্রতিটি সিদ্ধান্তই জীবনকে সঠিক দিকে নিয়ে যায়।'
      ],
      coresEn: [
        'hard times do not break you; they reveal the strength hidden inside.',
        'being content with little never shrinks your dreams; it calms your mind.',
        'the deeper the night grows, the closer the morning light arrives.',
        'stay honest with yourself, and no storm can ever shake you.',
        'you cannot control everything, but your response is always in your hands.',
        'the past cannot be rewritten, yet today’s choices shape tomorrow.',
        'silence is often the wisest and strongest answer you can give.',
        'a person’s true worth shows in their character, not their possessions.',
        'every single morning is a fresh invitation to begin again.',
        'the simpler you live, the lighter and happier life becomes.',
        'the peace of helping someone genuinely cannot be bought with money.',
        'no storm lasts forever; hold steady and the sky will clear again.',
        'becoming a kind human is far greater than merely becoming famous.',
        'do not lose today’s beauty mourning what has already passed.',
        'caring for your own peace and health is never selfish.',
        'life’s finest chapters often begin right after its hardest tests.',
        'starting the day with a calm smile clears away half your worries.',
        'what is truly meant for your good will find its way to you in time.',
        'a generous heart never makes you poor; it makes your life richer.',
        'every decision made with a calm mind leads life in the right direction.'
      ]
    }
  ];

  const QUEUE_KEY = 'hisabpro_live_notes_queue_v4';
  const SEEN_KEY = 'hisabpro_live_notes_seen_v4';
  const LANG_KEY = 'hisabpro_banner_lang_v2';

  let currentNote = null;
  let isFetching = false;

  function getNoteLang() {
    const appLang = (App.State && App.State.settings && App.State.settings.appLang) || '';
    return localStorage.getItem(LANG_KEY) || appLang || 'bn';
  }

  function loadJSON(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '');
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  /* ১,২৫০+ অফলাইন নোট থেকে কখনো না দেখা একটি ইউনিক নোট বের করা */
  function pickOfflineUniqueNote(seenSet) {
    /* আগে ৫০টি মূল উক্তি থেকে না দেখা থাকলে সেটি নেবে */
    const unseenCore = CORE_NOTES.filter((n) => !seenSet.has(n.id));
    if (unseenCore.length > 0 && Math.random() < 0.45) {
      return unseenCore[Math.floor(Math.random() * unseenCore.length)];
    }

    /* এরপর ১,২০০টি অফলাইন কম্বিনেশন থেকে ইউনিক নোট */
    for (let tries = 0; tries < 40; tries++) {
      const t = OFFLINE_TEMPLATES[Math.floor(Math.random() * OFFLINE_TEMPLATES.length)];
      const sIdx = Math.floor(Math.random() * t.startsBn.length);
      const cIdx = Math.floor(Math.random() * t.coresBn.length);
      const id = `off_${t.key}_${sIdx}_${cIdx}`;
      if (!seenSet.has(id)) {
        return {
          id,
          bn: `${t.startsBn[sIdx]} ${t.coresBn[cIdx]}`,
          en: `${t.startsEn[sIdx]} ${t.coresEn[cIdx]}`,
          author: t.authorBn,
          authorEn: t.authorEn
        };
      }
    }

    return unseenCore[0] || CORE_NOTES[Math.floor(Math.random() * CORE_NOTES.length)];
  }

  /* গুগল ট্রান্সলেট (ফ্রি পাবলিক এন্ডপয়েন্ট) দিয়ে ইংরেজি ➔ বাংলা */
  async function translateToBangla(text) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      if (!res.ok) return '';
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        return data[0].map((part) => part[0]).join('').trim();
      }
    } catch (_) {}
    return '';
  }

  /* ব্যাকগ্রাউন্ডে ইন্টারনেট থেকে আনলিমিটেড নতুন নোট এনে কিউ-তে জমা করা */
  async function refillOnlineQueue() {
    if (isFetching || !navigator.onLine) return;
    let queue = loadJSON(QUEUE_KEY, []);
    if (queue.length >= 10) return;

    isFetching = true;
    const seenSet = new Set(loadJSON(SEEN_KEY, []));
    const queuedIds = new Set(queue.map((q) => q.id));

    try {
      const res = await fetch('https://dummyjson.com/quotes/random/8');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          for (const item of list) {
            const id = `dj_${item.id}`;
            if (!item.quote || seenSet.has(id) || queuedIds.has(id)) continue;
            const bn = await translateToBangla(item.quote);
            queue.push({
              id,
              en: item.quote,
              bn: bn || item.quote,
              author: item.author || 'বিখ্যাত উক্তি',
              authorEn: item.author || 'Famous Quote'
            });
            queuedIds.add(id);
            if (queue.length >= 14) break;
          }
        }
      }
    } catch (_) {}

    if (queue.length < 6) {
      try {
        const res2 = await fetch(`https://api.adviceslip.com/advice?t=${Date.now()}`);
        if (res2.ok) {
          const data2 = await res2.json();
          const slip = data2 && data2.slip;
          if (slip && slip.advice) {
            const id = `as_${slip.id}`;
            if (!seenSet.has(id) && !queuedIds.has(id)) {
              const bn = await translateToBangla(slip.advice);
              queue.push({
                id,
                en: slip.advice,
                bn: bn || slip.advice,
                author: 'দৈনিক উপদেশ',
                authorEn: 'Daily Advice'
              });
            }
          }
        }
      } catch (_) {}
    }

    saveJSON(QUEUE_KEY, queue);
    isFetching = false;
  }

  function pickNextNote() {
    const queue = loadJSON(QUEUE_KEY, []);
    const seenList = loadJSON(SEEN_KEY, []);
    const seenSet = new Set(seenList);

    let chosen = null;

    if (queue.length > 0) {
      chosen = queue.shift();
      saveJSON(QUEUE_KEY, queue);
    } else {
      chosen = pickOfflineUniqueNote(seenSet);
    }

    if (chosen && chosen.id && !seenSet.has(chosen.id)) {
      seenList.push(chosen.id);
      if (seenList.length > 3500) seenList.splice(0, seenList.length - 3500);
      saveJSON(SEEN_KEY, seenList);
    }

    if (queue.length < 6) refillOnlineQueue();
    return chosen || CORE_NOTES[0];
  }

  function injectStyles() {
    if (document.getElementById('hisab-note-banner-style')) return;
    const style = document.createElement('style');
    style.id = 'hisab-note-banner-style';
    style.textContent = `
      .hn-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: linear-gradient(135deg, var(--surface) 0%, var(--primary-soft) 100%);
        border: 1px solid var(--border);
        border-left: 3.5px solid var(--primary);
        border-radius: 14px;
        padding: 9px 12px;
        margin: 0 0 12px 0;
        box-shadow: var(--shadow-sm);
        animation: hnFade 0.28s ease;
      }
      .hn-body { flex: 1; min-width: 0; }
      .hn-text {
        font-size: 0.84rem;
        font-weight: 600;
        color: var(--text);
        line-height: 1.42;
      }
      .hn-author {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--primary);
        margin-top: 3px;
      }
      .hn-lang-btn {
        flex-shrink: 0;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--primary);
        border-radius: 999px;
        padding: 3px 9px;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
      }
      @keyframes hnFade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(style);
  }

  function renderBannerOnHome(forceRotate = false) {
    injectStyles();
    const home = document.getElementById('view-home');
    if (!home) return;

    if (!currentNote || forceRotate) {
      currentNote = pickNextNote();
    }

    const old = document.getElementById('hisab-home-note-banner');
    if (old) old.remove();

    const lang = getNoteLang();
    const esc = (v) => (App.Utils && App.Utils.escapeHtml ? App.Utils.escapeHtml(v) : String(v));
    const noteText = lang === 'en' ? currentNote.en : (currentNote.bn || currentNote.en);
    const authorText = lang === 'en' ? (currentNote.authorEn || currentNote.author) : currentNote.author;

    const banner = document.createElement('div');
    banner.id = 'hisab-home-note-banner';
    banner.className = 'hn-banner';
    banner.innerHTML = `
      <div class="hn-body">
        <div class="hn-text">“${esc(noteText)}”</div>
        ${authorText ? `<div class="hn-author">— ${esc(authorText)}</div>` : ''}
      </div>
      <button type="button" class="hn-lang-btn" title="ভাষা পরিবর্তন">
        ${lang === 'en' ? 'বাংলা' : 'EN'}
      </button>
    `;

    banner.querySelector('.hn-lang-btn').onclick = () => {
      const nextLang = getNoteLang() === 'en' ? 'bn' : 'en';
      localStorage.setItem(LANG_KEY, nextLang);
      if (App.Utils && App.Utils.haptic) App.Utils.haptic(8);
      renderBannerOnHome(false);
    };

    const studentHub = document.getElementById('student-hub-home-bar');
    if (studentHub && studentHub.parentNode === home) {
      studentHub.insertAdjacentElement('afterend', banner);
    } else {
      const hero = home.querySelector('.hero-card');
      if (hero) hero.insertAdjacentElement('afterend', banner);
      else home.prepend(banner);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    refillOnlineQueue();
    window.addEventListener('online', refillOnlineQueue);

    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        origHome();
        renderBannerOnHome(false);
      };
    }

    if (App.UI && typeof App.UI.switchTab === 'function') {
      const origSwitch = App.UI.switchTab.bind(App.UI);
      let prevTab = 'home';
      App.UI.switchTab = function (tabName) {
        const returningToHome = tabName === 'home' && prevTab !== 'home';
        prevTab = tabName;
        if (returningToHome) currentNote = pickNextNote();
        origSwitch(tabName);
      };
    }

    if (App.Utils && typeof App.Utils.closeModal === 'function') {
      const origClose = App.Utils.closeModal.bind(App.Utils);
      App.Utils.closeModal = function () {
        origClose();
        if (App.State && App.State.activeTab === 'home') {
          renderBannerOnHome(true);
        }
      };
    }

    setTimeout(() => renderBannerOnHome(true), 450);
  });

  App.Quotes = { refresh: () => renderBannerOnHome(true) };
})();