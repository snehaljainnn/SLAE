import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, Scale, AlertTriangle, Sparkles, CheckCircle2 } from "lucide-react";

/* ==========================================================
   CUSTOM ANIMATED HUMAN ILLUSTRATIONS (SLAE EARTHY PALETTE)
========================================================== */

/**
 * Scene 1: Thoughtful policyholder reading fine print at desk
 * (Inspired by clean editorial flat-vector style in SLAE forest/ochre/terracotta tones)
 */
function SlaeDecoderIllustration() {
  return (
    <svg viewBox="0 0 380 290" width="100%" height="100%" role="img" aria-label="Person reviewing insurance fine print with SLAE">
      {/* Soft backdrop sun circle & organic sage accent */}
      <motion.circle
        cx="235"
        cy="122"
        r="86"
        fill="#E6D3A3"
        fillOpacity="0.62"
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <circle cx="96" cy="195" r="46" fill="#DCE4D5" fillOpacity="0.75" />

      {/* Subtle floating sparkles */}
      <motion.circle
        cx="118"
        cy="72"
        r="5"
        fill="#B97559"
        animate={{ y: [0, -7, 0], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.4, repeat: Infinity }}
      />
      <motion.circle
        cx="326"
        cy="86"
        r="4"
        fill="#477653"
        animate={{ y: [0, 6, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4.1, repeat: Infinity }}
      />

      {/* Character group with subtle breathing motion */}
      <motion.g
        animate={{ y: [0, -3.5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Back Hair */}
        <path
          d="M168 74 C156 80, 152 108, 162 126 C174 134, 214 134, 226 124 C236 112, 232 76, 216 68 C202 60, 180 64, 168 74 Z"
          fill="#1F2822"
        />

        {/* Tailored Forest Green Blazer / Shoulders */}
        <path
          d="M126 226 C128 172, 152 146, 184 144 L214 144 C248 146, 268 174, 272 226 Z"
          fill="#2D4234"
        />
        {/* Crisp Ivory Shirt V-neck */}
        <polygon points="182,144 212,144 198,196" fill="#FAF9F5" />
        {/* Warm Terracotta Scarf / Tie Accent */}
        <polygon points="193,154 202,154 205,192 197,202 190,192" fill="#B97559" />
        {/* Lapels */}
        <polygon points="182,144 166,158 189,195" fill="#233429" />
        <polygon points="212,144 228,158 205,195" fill="#233429" />

        {/* Neck */}
        <rect x="188" y="126" width="18" height="22" rx="8" fill="#E6B499" />

        {/* Face */}
        <rect x="171" y="74" width="50" height="58" rx="24" fill="#F2C6AE" />

        {/* Neat Swept Hair Bangs */}
        <path
          d="M169 92 C170 70, 198 64, 216 74 C224 79, 224 92, 222 98 C212 86, 194 82, 179 91 Z"
          fill="#1F2822"
        />

        {/* Expressive Minimalist Glasses */}
        <g stroke="#253128" strokeWidth="2.4" fill="#FFFFFF" fillOpacity="0.32">
          <circle cx="185" cy="100" r="8.5" />
          <circle cx="207" cy="100" r="8.5" />
          <line x1="193.5" y1="100" x2="198.5" y2="100" />
        </g>
        {/* Eyes & Thoughtful Smile */}
        <circle cx="185" cy="100" r="2.2" fill="#1F2822" />
        <circle cx="207" cy="100" r="2.2" fill="#1F2822" />
        <path d="M191 116 Q196 121 202 116" fill="none" stroke="#8C5947" strokeWidth="2.2" strokeLinecap="round" />

        {/* Raised Thoughtful Hand Resting Near Temple (matches reference pose) */}
        <path
          d="M126 226 C118 192, 126 164, 146 154 L158 124 C160 116, 170 118, 169 128 L163 158 C154 176, 148 198, 146 226 Z"
          fill="#354E3E"
        />
        <circle cx="163" cy="117" r="10" fill="#F2C6AE" />
        <path d="M158 112 L160 105 M163 111 L165 104 M168 113 L170 106" stroke="#D79E83" strokeWidth="2" strokeLinecap="round" />

        {/* Policy Document Held on Desk */}
        <g>
          <rect x="148" y="182" width="98" height="44" rx="6" fill="#FFFFFF" stroke="#CBD5C3" strokeWidth="1.5" />
          <rect x="160" y="192" width="44" height="5" rx="2.5" fill="#70866C" fillOpacity="0.6" />
          <rect x="160" y="202" width="72" height="5" rx="2.5" fill="#B97559" fillOpacity="0.7" />
          <rect x="160" y="212" width="54" height="5" rx="2.5" fill="#DCE4D5" />

          {/* Animated Scanning Line over Policy */}
          <motion.rect
            x="152"
            y="186"
            width="90"
            height="3"
            rx="1.5"
            fill="#477653"
            fillOpacity="0.8"
            animate={{ y: [0, 32, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </g>

        {/* Right Forearm & Hand Holding Paper */}
        <path
          d="M272 226 C272 195, 258 182, 236 188 L234 212 L254 226 Z"
          fill="#354E3E"
        />
        <ellipse cx="230" cy="204" rx="11" ry="8" fill="#F2C6AE" />
      </motion.g>

      {/* Warm Wood Desk */}
      <rect x="66" y="224" width="256" height="16" rx="8" fill="#9C8168" />
      <rect x="86" y="240" width="216" height="8" rx="4" fill="#7F6752" fillOpacity="0.45" />

      {/* Floating Plain-English Insight Pill */}
      <motion.g
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="242" y="148" width="122" height="42" rx="12" fill="#FFFFFF" stroke="#C8D9C3" strokeWidth="1.5" />
        <circle cx="261" cy="169" r="9" fill="#E8F2E6" />
        <path d="M257 169 L260 172 L266 166" fill="none" stroke="#477653" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="276" y="166" fontSize="9.5" fontWeight="700" fill="#2A382C">Fine Print Decoded</text>
        <text x="276" y="179" fontSize="8.5" fill="#5D6E60">10,000 claim checks</text>
      </motion.g>
    </svg>
  );
}

/**
 * Scene 2: Reassured policyholder protected by IRDAI Regulatory Shield
 */
function IrdaiShieldIllustration() {
  return (
    <svg viewBox="0 0 380 290" width="100%" height="100%" role="img" aria-label="Policyholder protected by IRDAI rules">
      {/* Backdrop */}
      <circle cx="170" cy="144" r="92" fill="#DCE4D5" fillOpacity="0.68" />
      <motion.circle
        cx="284"
        cy="98"
        r="40"
        fill="#E6D3A3"
        fillOpacity="0.6"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Confident Policyholder Character */}
      <motion.g
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Shoulders & Sage Tunic/Sweater */}
        <path
          d="M84 244 C88 184, 114 156, 146 154 L172 154 C202 156, 224 184, 228 244 Z"
          fill="#477653"
        />
        {/* Ivory Collar Accent */}
        <path d="M142 154 Q159 178 176 154" fill="#FAF9F5" />

        {/* Neck & Head */}
        <rect x="150" y="132" width="18" height="24" rx="8" fill="#E3AE91" />
        <rect x="133" y="82" width="52" height="58" rx="25" fill="#F2C6AE" />

        {/* Hair */}
        <path
          d="M132 102 C131 74, 160 66, 179 77 C189 83, 190 98, 185 108 C178 90, 152 86, 132 102 Z"
          fill="#1F2822"
        />
        {/* Smile & Eyes */}
        <circle cx="149" cy="108" r="2.5" fill="#1F2822" />
        <circle cx="169" cy="108" r="2.5" fill="#1F2822" />
        <path d="M153 122 Q159 128 166 122" fill="none" stroke="#8C5947" strokeWidth="2.3" strokeLinecap="round" />
      </motion.g>

      {/* Large Animated IRDAI Regulatory Shield */}
      <motion.g
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M258 92 L316 112 V158 C316 196, 288 220, 258 232 C228 220, 200 196, 200 158 V112 Z"
          fill="#2D4234"
          stroke="#FAF9F5"
          strokeWidth="4"
        />
        <path
          d="M258 106 L302 121 V157 C302 186, 281 205, 258 215 C235 205, 214 186, 214 157 V121 Z"
          fill="#3C5B46"
        />
        {/* Checkmark inside shield */}
        <path
          d="M240 160 L253 173 L278 145"
          fill="none"
          stroke="#E6D3A3"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="258" y="197" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FAF9F5" letterSpacing="1">
          IRDAI 2024
        </text>
      </motion.g>

      {/* Floating Statutory Right Pills */}
      <motion.g
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="40" y="64" width="114" height="30" rx="15" fill="#FFFFFF" stroke="#C8D9C3" strokeWidth="1.5" />
        <text x="97" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2F5237">
          30-Day Free-Look Exit
        </text>
      </motion.g>

      <motion.g
        animate={{ x: [0, -4, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        <rect x="218" y="42" width="128" height="30" rx="15" fill="#FFFFFF" stroke="#D5B576" strokeWidth="1.5" />
        <text x="282" y="61" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7D5D22">
          Max 36-Month PED Cap
        </text>
      </motion.g>

      {/* Ground line */}
      <rect x="64" y="242" width="252" height="10" rx="5" fill="#C8D4C2" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Scene 3: Catching Agent Pitch vs. Real Contract Traps
 */
function TrapProtectionIllustration() {
  return (
    <svg viewBox="0 0 380 290" width="100%" height="100%" role="img" aria-label="Comparing agent pitch against real policy fine print">
      {/* Warm terracotta soft circle behind sales pitch + sage circle behind clarity */}
      <circle cx="112" cy="116" r="68" fill="#F2DDD3" fillOpacity="0.85" />
      <circle cx="262" cy="158" r="82" fill="#DCE4D5" fillOpacity="0.72" />

      {/* Left: Misleading Agent Pitch Bubble */}
      <motion.g
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="36" y="56" width="154" height="66" rx="14" fill="#FFFFFF" stroke="#E0A08B" strokeWidth="1.8" />
        <polygon points="80,122 96,122 84,136" fill="#FFFFFF" stroke="#E0A08B" strokeWidth="1.5" />
        <text x="50" y="79" fontSize="10" fontWeight="700" fill="#A64F3C">WHAT AGENTS SAY:</text>
        <text x="50" y="96" fontSize="10.5" fill="#3A453B">“100% cashless cover!</text>
        <text x="50" y="111" fontSize="10.5" fill="#3A453B">Zero hidden worries!*”</text>
      </motion.g>

      {/* Right: Empowered Customer Checking SLAE Card */}
      <motion.g
        animate={{ y: [0, -3.5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Shoulders / Warm Olive Sweater */}
        <path
          d="M196 244 C200 188, 224 162, 254 160 L282 160 C310 162, 330 188, 334 244 Z"
          fill="#556B57"
        />
        {/* Neck & Head */}
        <rect x="260" y="138" width="16" height="24" rx="8" fill="#DBA68A" />
        <rect x="242" y="88" width="50" height="56" rx="24" fill="#F0C2A8" />
        {/* Hair Bun + Front */}
        <circle cx="293" cy="100" r="14" fill="#1F2822" />
        <path
          d="M241 108 C240 82, 266 74, 286 84 C293 88, 294 100, 291 110 C282 94, 258 92, 241 108 Z"
          fill="#1F2822"
        />
        {/* Eyes & Confident Smile */}
        <circle cx="258" cy="113" r="2.3" fill="#1F2822" />
        <circle cx="276" cy="113" r="2.3" fill="#1F2822" />
        <path d="M261 126 Q267 131 273 126" fill="none" stroke="#8C5947" strokeWidth="2.2" strokeLinecap="round" />
      </motion.g>

      {/* Center Foreground: SLAE Trap-Catcher Card */}
      <motion.g
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      >
        <rect x="82" y="150" width="162" height="90" rx="14" fill="#FAF9F5" stroke="#477653" strokeWidth="2" />
        <rect x="82" y="150" width="162" height="24" rx="12" fill="#2D4234" />
        <text x="96" y="166" fontSize="9.5" fontWeight="700" fill="#FAF9F5">SLAE FINE-PRINT CHECK</text>

        {/* Caught Trap 1 */}
        <rect x="94" y="182" width="138" height="22" rx="6" fill="#F7E6DF" />
        <text x="102" y="196" fontSize="9.5" fontWeight="700" fill="#A64F3C">! 20% Mandatory Co-Pay (p.6)</text>

        {/* Caught Trap 2 */}
        <rect x="94" y="209" width="138" height="22" rx="6" fill="#E8F2E6" />
        <text x="102" y="223" fontSize="9.5" fontWeight="700" fill="#2F5237">✓ Fix: Co-Pay Waiver (+₹40k)</text>
      </motion.g>

      {/* Base line */}
      <rect x="58" y="244" width="286" height="9" rx="4.5" fill="#C8D4C2" fillOpacity="0.65" />
    </svg>
  );
}

/* ==========================================================
   PLAIN-ENGLISH EDUCATIONAL CONTENT (EN / HI / MR / GU)
========================================================== */

const GUIDE_CONTENT = {
  EN: {
    eyebrow: "WHY SLAE EXISTS",
    heading: "Your shield against fine print.",
    subheading:
      "Most insurance shock happens at the hospital billing desk — not when buying the policy. Here is how SLAE puts clarity back in your hands.",
    tabs: [
      {
        id: "slae",
        label: "What SLAE Means",
        badge: "DECODING THE NAME",
        title: "What does S·L·A·E stand for?",
        intro:
          "Behind our technical name is one simple promise: closing the gap between what a policy brochure promises and what your family actually gets paid.",
        points: [
          {
            key: "S — Stochastic (Real-Life Testing)",
            desc: "Instead of guessing, SLAE tests your policy across 10,000 simulated hospital and claim scenarios to estimate your real payout.",
          },
          {
            key: "L — Linguistic (Jargon to Human)",
            desc: "Turns dense 30-page legal clauses into everyday language you can read in 2 minutes—with exact page proof.",
          },
          {
            key: "A — Arbitrage (Closing the Payout Gap)",
            desc: "Measures how much money hidden clauses silently deduct—and shows which exact fixes win that money back.",
          },
          {
            key: "E — Engine (Instant & Unbiased)",
            desc: "Zero commissions, zero insurer bias. Just transparent math on the exact PDF you upload.",
          },
        ],
      },
      {
        id: "irdai",
        label: "What is IRDAI?",
        badge: "YOUR LEGAL RIGHTS",
        title: "Meet IRDAI — India's insurance watchdog.",
        intro:
          "IRDAI (Insurance Regulatory and Development Authority of India) is the official government regulator that sets binding rules every insurer in India must obey.",
        points: [
          {
            key: "36-Month Maximum Pre-Existing Disease Wait",
            desc: "Under IRDAI's May 2024 Master Circular, insurers can no longer make you wait 4 years for pre-existing illnesses—3 years is the legal ceiling.",
          },
          {
            key: "5-Year Moratorium Protection",
            desc: "Once you renew continuously for 60 months, insurers cannot reject your claim citing old mistakes or non-disclosure (except proven fraud).",
          },
          {
            key: "30-Day Free-Look Exit Window",
            desc: "Bought a policy that feels locked-in or full of traps? IRDAI gives you 30 full days to cancel and get your premium refunded.",
          },
        ],
      },
      {
        id: "traps",
        label: "Agent & Policy Traps",
        badge: "HOW SLAE PROTECTS YOU",
        title: "Catching what sales pitches leave out.",
        intro:
          "Agents earn commissions on policy sales, so conversations focus on headline cover amounts—rarely on the 4 clauses that cut real claims in half.",
        points: [
          {
            key: "Room-Rent Capping (The Hidden Multiplier)",
            desc: "Choosing a room ₹1,000 above a 1% daily cap doesn't just cost ₹1,000—it can trigger proportionate deductions across your entire surgery bill.",
          },
          {
            key: "Silent Co-Pays & Non-Payable Lists",
            desc: "Mandatory 10%–20% co-pays and excluded hospital consumables quietly shift lakhs back onto your pocket.",
          },
          {
            key: "Verify Before You Sign or Renew",
            desc: "SLAE highlights exact quotes from your PDF and ranks zero-cost rights and affordable riders so you never buy blind.",
          },
        ],
      },
    ],
  },
  HI: {
    eyebrow: "SLAE क्यों ज़रूरी है",
    heading: "बारीक शर्तों से आपकी सुरक्षा।",
    subheading:
      "अधिकतर लोगों को पॉलिसी की छिपी शर्तों का पता अस्पताल के बिल के समय चलता है। SLAE आपको पहले ही हर सच सरल भाषा में दिखाता है।",
    tabs: [
      {
        id: "slae",
        label: "SLAE का अर्थ",
        badge: "नाम का आसान मतलब",
        title: "S·L·A·E क्या दर्शाता है?",
        intro:
          "हमारे तकनीकी नाम के पीछे एक सीधा उद्देश्य है: एजेंट के वादे और असल क्लेम भुगतान के बीच का अंतर खत्म करना।",
        points: [
          {
            key: "S — Stochastic (10,000 वास्तविक परीक्षण)",
            desc: "अंदाज़े के बजाय SLAE आपकी पॉलिसी को 10,000 संभावित क्लेम स्थितियों पर जाँचता है।",
          },
          {
            key: "L — Linguistic (सरल भाषा में अनुवाद)",
            desc: "30 पन्नों की कठिन कानूनी भाषा को 2 मिनट में समझने योग्य आसान शब्दों में बदलता है।",
          },
          {
            key: "A — Arbitrage (कटौती से बचाव)",
            desc: "दिखाता है कि छिपी शर्तें आपका कितना पैसा काट सकती हैं और कौन-सा उपाय उसे बचा सकता है।",
          },
          {
            key: "E — Engine (निष्पक्ष और तुरंत)",
            desc: "कोई कमीशन नहीं, किसी कंपनी का पक्ष नहीं—सिर्फ़ आपकी PDF पर सटीक गणना।",
          },
        ],
      },
      {
        id: "irdai",
        label: "IRDAI क्या है?",
        badge: "आपके कानूनी अधिकार",
        title: "IRDAI — भारत का आधिकारिक बीमा नियामक।",
        intro:
          "IRDAI (भारतीय बीमा विनियामक और विकास प्राधिकरण) भारत सरकार की संस्था है, जो हर बीमा कंपनी के लिए नियम तय करती है।",
        points: [
          {
            key: "पुरानी बीमारी पर अधिकतम 36 महीने की प्रतीक्षा",
            desc: "IRDAI 2024 नियमों के अनुसार पहले से मौजूद बीमारी (PED) का वेटिंग पीरियड 3 साल से अधिक नहीं हो सकता।",
          },
          {
            key: "5 साल बाद मोरेटोरियम सुरक्षा",
            desc: "लगातार 60 महीने पॉलिसी चलाने के बाद कंपनी पुरानी छोटी भूल के आधार पर क्लेम खारिज नहीं कर सकती।",
          },
          {
            key: "30 दिन की फ्री-लुक रद्द करने की छूट",
            desc: "यदि शर्तें सही न लगें, तो पॉलिसी मिलने के 30 दिनों के भीतर बिना बड़े नुकसान के रद्द कर सकते हैं।",
          },
        ],
      },
      {
        id: "traps",
        label: "एजेंट के जाल से बचाव",
        badge: "SLAE कैसे बचाता है",
        title: "बिक्री के वादों और असली शर्तों का फ़र्क़।",
        intro:
          "एजेंट अक्सर सिर्फ़ कुल कवर राशि बताते हैं, लेकिन क्लेम के समय कटौती करने वाली छिपी शर्तें नहीं बताते।",
        points: [
          {
            key: "रूम रेंट कैप का छिपा असर",
            desc: "तय सीमा से थोड़ा महंगा कमरा लेने पर सिर्फ़ कमरे का नहीं, पूरे ऑपरेशन बिल का हिस्सा कट सकता है।",
          },
          {
            key: "अनिवार्य को-पे और गैर-देय खर्च",
            desc: "10%–20% को-पे और अस्पताल की उपभोग्य वस्तुएँ चुपचाप लाखों रुपये आपकी जेब से खर्च करवाती हैं।",
          },
          {
            key: "साइन करने से पहले जाँचें",
            desc: "SLAE आपकी PDF से सटीक पृष्ठ प्रमाण निकालता है और सर्वोत्तम सुरक्षा उपाय सुझाता है।",
          },
        ],
      },
    ],
  },
  MR: {
    eyebrow: "SLAE का गरजेचे आहे",
    heading: "बारीक अटींपासून तुमचे संरक्षण.",
    subheading:
      "विम्यातील लपलेल्या अटी बऱ्याचदा रुग्णालयाच्या बिलाच्या वेळी समजतात. SLAE तुम्हाला आधीच स्पष्ट चित्र दाखवते.",
    tabs: [
      {
        id: "slae",
        label: "SLAE चा अर्थ",
        badge: "नावाचा सोपा अर्थ",
        title: "S·L·A·E म्हणजे काय?",
        intro:
          "पॉलिसी विकताना दिलेली आश्वासने आणि प्रत्यक्षात मिळणारा क्लेम यातील दरी दूर करणे हे आमचे ध्येय आहे.",
        points: [
          {
            key: "S — Stochastic (10,000 प्रत्यक्ष चाचण्या)",
            desc: "अंदाजाऐवजी SLAE तुमच्या पॉलिसीची 10,000 संभाव्य क्लेम परिस्थितींवर चाचणी करते.",
          },
          {
            key: "L — Linguistic (सोप्या भाषेत अर्थ)",
            desc: "कठीण कायदेशीर अटी सोप्या भाषेत आणि अचूक पृष्ठ क्रमांकासह समजावून सांगते.",
          },
          {
            key: "A — Arbitrage (कपातीपासून बचाव)",
            desc: "लपलेल्या अटींमुळे होणारे नुकसान मोजते आणि ते वाचवणारे अचूक उपाय सुचवते.",
          },
        ],
      },
      {
        id: "irdai",
        label: "IRDAI म्हणजे काय?",
        badge: "तुमचे कायदेशीर हक्क",
        title: "IRDAI — भारताची अधिकृत विमा नियामक संस्था.",
        intro:
          "IRDAI ही भारत सरकारची संस्था आहे जी सर्व विमा कंपन्यांवर नियंत्रण ठेवते आणि ग्राहकांच्या हक्कांचे रक्षण करते.",
        points: [
          {
            key: "कमाल 36 महिन्यांचा PED प्रतीक्षा कालावधी",
            desc: "IRDAI 2024 नियमांनुसार पूर्वीच्या आजारासाठी प्रतीक्षा कालावधी 3 वर्षांपेक्षा जास्त असू शकत नाही.",
          },
          {
            key: "5 वर्षांचे मोरेटोरियम संरक्षण",
            desc: "सलग 60 महिने पॉलिसी सुरू ठेवल्यास जुन्या किरकोळ कारणावरून क्लेम नाकारता येत नाही.",
          },
          {
            key: "30 दिवसांची फ्री-लुक सवलत",
            desc: "अटी न पटल्यास पॉलिसी मिळाल्यापासून 30 दिवसांत रद्द करून पैसे परत मिळवता येतात.",
          },
        ],
      },
      {
        id: "traps",
        label: "एजंटच्या सापळ्यांपासून बचाव",
        badge: "SLAE कसे वाचवते",
        title: "विक्रीची आश्वासने विरुद्ध खऱ्या अटी.",
        intro:
          "एजंट फक्त मोठी कव्हर रक्कम सांगतात, पण क्लेम कमी करणाऱ्या अटी लपून राहतात.",
        points: [
          {
            key: "रूम रेंट मर्यादेचा छुपा फटका",
            desc: "मर्यादेपेक्षा महाग खोली घेतल्यास संपूर्ण रुग्णालय बिलात प्रमाणबद्ध कपात होऊ शकते.",
          },
          {
            key: "अनिवार्य को-पे आणि न मिळणारे खर्च",
            desc: "10%–20% को-पे मुळे प्रत्येक बिलाचा मोठा हिस्सा तुम्हाला स्वतः भरावा लागतो.",
          },
          {
            key: "सही करण्यापूर्वी तपासा",
            desc: "SLAE अचूक पृष्ठ पुराव्यासह धोके दाखवते आणि योग्य उपाय सुचवते.",
          },
        ],
      },
    ],
  },
  GU: {
    eyebrow: "SLAE કેમ જરૂરી છે",
    heading: "નાના અક્ષરોની શરતોથી તમારું રક્ષણ.",
    subheading:
      "મોટાભાગના લોકોને પોલિસીની છુપાયેલી શરતોની ખબર હોસ્પિટલના બિલ સમયે પડે છે. SLAE તમને પહેલેથી જ સત્ય બતાવે છે.",
    tabs: [
      {
        id: "slae",
        label: "SLAE નો અર્થ",
        badge: "નામનો સરળ અર્થ",
        title: "S·L·A·E શું દર્શાવે છે?",
        intro:
          "વેચાણ વખતે અપાતા વચનો અને અસલ ક્લેમ ચૂકવણી વચ્ચેનો તફાવત દૂર કરવો એ જ અમારો ઉદ્દેશ છે.",
        points: [
          {
            key: "S — Stochastic (10,000 વાસ્તવિક પરીક્ષણો)",
            desc: "અંદાજને બદલે SLAE તમારી પોલિસીને 10,000 સંભવિત ક્લેમ પરિસ્થિતિઓમાં તપાસે છે.",
          },
          {
            key: "L — Linguistic (સરળ ભાષામાં સમજ)",
            desc: "અઘરી કાનૂની ભાષાને ચોક્કસ પેજ નંબર સાથે સરળ શબ્દોમાં સમજાવે છે.",
          },
          {
            key: "A — Arbitrage (કપાતથી બચાવ)",
            desc: "છુપાયેલી શરતો કેટલા પૈસા કાપી શકે છે અને કયા ઉપાયો તે બચાવી શકે છે તે બતાવે છે.",
          },
        ],
      },
      {
        id: "irdai",
        label: "IRDAI શું છે?",
        badge: "તમારા કાનૂની અધિકારો",
        title: "IRDAI — ભારતનું સત્તાવાર વીમા નિયમનકાર.",
        intro:
          "IRDAI ભારત સરકારની સંસ્થા છે જે દરેક વીમા કંપની માટે નિયમો બનાવે છે અને ગ્રાહકોના હિતોનું રક્ષણ કરે છે.",
        points: [
          {
            key: "મહત્તમ 36 મહિનાનો PED વેઇટિંગ પીરિયડ",
            desc: "IRDAI 2024 મુજબ પહેલેથી રહેલી બીમારી માટે 3 વર્ષથી વધુ રાહ જોવી પડતી નથી.",
          },
          {
            key: "5 વર્ષની મોરેટોરિયમ સુરક્ષા",
            desc: "સતત 60 મહિના પોલિસી ચાલુ રાખ્યા પછી જૂની નાની ભૂલ પર ક્લેમ નકારી શકાતો નથી.",
          },
          {
            key: "30 દિવસનો ફ્રી-લુક સમયગાળો",
            desc: "જો શરતો યોગ્ય ન લાગે તો પોલિસી મળ્યાના 30 દિવસમાં રદ કરીને પ્રીમિયમ પાછું મેળવી શકો છો.",
          },
        ],
      },
      {
        id: "traps",
        label: "એજન્ટની જાળથી બચાવ",
        badge: "SLAE કેવી રીતે બચાવે છે",
        title: "વેચાણના વચનો વિરુદ્ધ અસલ શરતો.",
        intro:
          "એજન્ટ ઘણીવાર માત્ર મોટા કવરની વાત કરે છે, પરંતુ ક્લેમ કાપતી શરતો છુપાયેલી રહે છે.",
        points: [
          {
            key: "રૂમ રેન્ટ લિમિટની છુપી અસર",
            desc: "મર્યાદાથી મોંઘો રૂમ લેવાથી આખા ઓપરેશન બિલમાં પ્રમાણસર કપાત થઈ શકે છે.",
          },
          {
            key: "ફરજિયાત કો-પે અને બિન-ચૂકવવાપાત્ર ખર્ચ",
            desc: "10%–20% કો-પે ચૂપચાપ મોટો ખર્ચ તમારા ખિસ્સા પર નાખે છે.",
          },
          {
            key: "સહી કરતા પહેલા તપાસો",
            desc: "SLAE તમારી PDF માંથી ચોક્કસ પુરાવા શોધીને શ્રેષ્ઠ રક્ષણ ઉપાયો બતાવે છે.",
          },
        ],
      },
    ],
  },
};

const TAB_ICONS = {
  slae: Sparkles,
  irdai: Scale,
  traps: AlertTriangle,
};

export default function MeetSlaeSection({ language = "EN" }) {
  const [activeTab, setActiveTab] = useState("slae");
  const content = GUIDE_CONTENT[language] || GUIDE_CONTENT.EN;
  const current = content.tabs.find((item) => item.id === activeTab) || content.tabs[0];

  const renderIllustration = () => {
    if (activeTab === "irdai") return <IrdaiShieldIllustration />;
    if (activeTab === "traps") return <TrapProtectionIllustration />;
    return <SlaeDecoderIllustration />;
  };

  return (
    <section
      id="about"
      style={{
        background: "#ECEFE8",
        padding: "88px 24px",
        borderTop: "1px solid #DCE3D5",
        borderBottom: "1px solid #DCE3D5",
      }}
    >
      <div style={{ maxWidth: "1120px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ maxWidth: "680px", marginBottom: "34px" }}>
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            {content.eyebrow}
          </span>
          <h2
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "clamp(2rem, 4vw, 3.1rem)",
              lineHeight: 1.12,
              color: "#253128",
              margin: "14px 0 12px",
              fontWeight: 500,
            }}
          >
            {content.heading}
          </h2>
          <p style={{ fontSize: "16px", lineHeight: 1.65, color: "#526255", margin: 0 }}>
            {content.subheading}
          </p>
        </div>

        {/* Interactive 3-Pillar Pill Switcher */}
        <div
          role="tablist"
          aria-label="Learn about SLAE, IRDAI, and policy traps"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "28px",
          }}
        >
          {content.tabs.map((tab) => {
            const Icon = TAB_ICONS[tab.id] || ShieldCheck;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  borderRadius: "999px",
                  border: isActive ? "1.5px solid #2D4234" : "1px solid #CBD5C3",
                  background: isActive ? "#2D4234" : "#FAF9F5",
                  color: isActive ? "#FAF9F5" : "#324335",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Editorial Storytelling Card */}
        <div
          style={{
            background: "#FAF9F5",
            border: "1px solid #D7E0D0",
            borderRadius: "24px",
            padding: "clamp(24px, 4vw, 44px)",
            boxShadow: "0 14px 36px rgba(42, 56, 44, 0.05)",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "36px",
                alignItems: "center",
              }}
            >
              {/* Left Column: Plain-English Breakdown */}
              <div>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#B97559",
                    background: "#F7E6DF",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    marginBottom: "14px",
                  }}
                >
                  {current.badge}
                </span>

                <h3
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: "clamp(1.5rem, 2.6vw, 2rem)",
                    color: "#253128",
                    margin: "0 0 12px",
                    fontWeight: 500,
                    lineHeight: 1.2,
                  }}
                >
                  {current.title}
                </h3>

                <p style={{ fontSize: "15px", color: "#526255", lineHeight: 1.6, margin: "0 0 22px" }}>
                  {current.intro}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {current.points.map((pt, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: "12px",
                        alignItems: "flex-start",
                        background: "#F3F6EF",
                        border: "1px solid #DDE6D7",
                        borderRadius: "14px",
                        padding: "12px 14px",
                      }}
                    >
                      <CheckCircle2
                        size={18}
                        color="#477653"
                        style={{ flexShrink: 0, marginTop: "2px" }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "14px", color: "#263629" }}>
                          {pt.key}
                        </div>
                        <div style={{ fontSize: "13px", color: "#536355", marginTop: "3px", lineHeight: 1.5 }}>
                          {pt.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Custom Animated Flat-Vector Human Scene */}
              <div
                style={{
                  background: "#F3F5EE",
                  border: "1px solid #DCE3D5",
                  borderRadius: "20px",
                  padding: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "300px",
                }}
              >
                {renderIllustration()}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}