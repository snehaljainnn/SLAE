import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  UploadCloud,
  FileText,
  ShieldCheck,
  Sparkles,
  Leaf,
  Globe2,
  Search,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  RefreshCw,
  LockKeyhole,
  BookOpen,
  Info,
  Mail,
  TrendingDown,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import PolicyContextBar from "./components/PolicyContextBar";
import StylometryCard from "./components/StylometryCard";
import CountermeasurePanel from "./components/CountermeasurePanel";
import MeetSlaeSection from "./components/MeetSlaeSection";
import "./App.css";

/* ==========================================================
   API ENDPOINT RESOLUTION
========================================================== */

const RAW_API = process.env.REACT_APP_API_URL || "http://localhost:8080";
const API_BASE = RAW_API.replace(/\/api\/analyze\/?$/, "").replace(/\/+$/, "");

const ANALYZE_URL = `${API_BASE}/api/analyze`;
const SIMULATE_BUNDLE_URL = `${API_BASE}/api/simulate-bundle`;
const TRANSLATE_URL = `${API_BASE}/api/translate`;

const MAX_FILE_SIZE = 15 * 1024 * 1024;

/* ==========================================================
   PLAIN-ENGLISH & REGIONAL UI TRANSLATIONS
========================================================== */

const translations = {
  EN: {
    aboutNav: "About SLAE",
    howNav: "How it works",
    start: "Analyze a policy",
    eyebrow: "INSURANCE INTELLIGENCE, MADE HUMAN",
    hero1: "Understand the",
    hero2: "fine print.",
    heroDescription:
      "Insurance shouldn't feel like a guessing game. Uncover hidden deductions in your policy, see how much your claim is truly likely to pay, and test simple ways to protect yourself.",
    explore: "See how it works",
    howEyebrow: "A SIMPLER PROCESS",
    howTitle: "Three steps to a clearer policy.",
    step1: "Upload your PDF",
    step1Body: "Drop your insurance policy PDF and optional coverage details.",
    step2: "See hidden traps clearly",
    step2Body: "Read plain-English summaries with exact page quotes from your policy.",
    step3: "Test smart fixes",
    step3Body: "Click 'Try This Fix' on recommended steps to watch your safety score rise.",
    uploadEyebrow: "READY WHEN YOU ARE",
    uploadTitle: "Let's look at your policy.",
    uploadBody: "Upload your insurance document and let SLAE explain the rules that actually affect your claim.",
    drop: "Drop your PDF here",
    browse: "or click to choose a file",
    fileInfo: "PDF format · Maximum 15 MB",
    privacy: "Your document is processed securely by the SLAE analysis engine.",
    loadingEyebrow: "ANALYSIS IN PROGRESS",
    loadingTitle: "Reading through the fine print.",
    loadingBody: "SLAE is scanning every page of your policy, checking hidden limits, and finding the best fixes.",
    loadingFile: "Document being analyzed",
    dashboardHeading: "Policy Safety Dashboard",
    dashboardSubtitle: "Plain-English breakdown of your policy's hidden rules and how to protect your claim.",
    safety: "Policy Safety Score",
    findings: "The Traps We Found",
    plain: "What does it mean?",
    means: "What this means:",
    protect: "What you should do:",
    scoreMessage: "Your policy safety score:",
    scoreFollowup:
      "Click 'Try This Fix' on any suggestion on the right to see how much extra protection you gain and watch the green curve drop your risk below.",
    timeline: "Your Risk Over Time",
    timelineDesc: "See how likely your claim could face deductions each year — and how much safer it gets when you apply fixes (green).",
    riskValue: "Current Risk",
    mitigatedRiskValue: "Risk After Fixes",
    chartNote: "Estimated across 10,000 simulated claim scenarios based on the exact rules found in your PDF.",
    high: "High",
    medium: "Medium",
    low: "Low",
    risk: "Risk",
    noFindings: "No restrictive policy conditions were found.",
    another: "Analyze another policy",
    footerLine: "Making complex insurance language easier to understand.",
    developed: "Developed & Designed by",
    role: "MBA Tech · 3rd Year",
    footerDisclaimer:
      "SLAE provides AI-assisted policy analysis for consumer awareness. Verify important details against your original policy schedule.",
    errorPDF: "Please choose a valid PDF document.",
    errorSize: "Please select a PDF smaller than 15 MB.",
    errorData: "The analysis service returned incomplete data.",
    errorGeneral: "We couldn't complete the analysis.",
  },
  HI: {
    aboutNav: "SLAE के बारे में",
    howNav: "कैसे काम करता है",
    start: "पॉलिसी जाँचें",
    eyebrow: "बीमा की जानकारी, आसान भाषा में",
    hero1: "बीमा की शर्तें,",
    hero2: "अब आसान।",
    heroDescription: "अपनी बीमा पॉलिसी की छिपी शर्तों को पहचानें और सही उपाय चुनकर अपना क्लेम सुरक्षित करें।",
    explore: "कैसे काम करता है",
    howEyebrow: "एक आसान प्रक्रिया",
    howTitle: "तीन चरणों में पॉलिसी समझें।",
    step1: "दस्तावेज़ अपलोड करें",
    step1Body: "अपनी बीमा पॉलिसी PDF के रूप में चुनें।",
    step2: "महत्वपूर्ण शर्तें जानें",
    step2Body: "पॉलिसी की सीमाओं और कटौतियों को आसान भाषा में समझें।",
    step3: "सुरक्षा उपाय आज़माएँ",
    step3Body: "उपाय चुनें और वास्तविक लाभ देखें।",
    uploadEyebrow: "यहाँ से शुरू करें",
    uploadTitle: "अपनी पॉलिसी समझें।",
    uploadBody: "दस्तावेज़ अपलोड करें और उसकी महत्वपूर्ण शर्तें जानें।",
    drop: "अपनी PDF यहाँ डालें",
    browse: "या फ़ाइल चुनने के लिए क्लिक करें",
    fileInfo: "केवल PDF · अधिकतम 15 MB",
    privacy: "विश्लेषण के लिए दस्तावेज़ AI सेवा को भेजा जाएगा।",
    loadingEyebrow: "विश्लेषण जारी है",
    loadingTitle: "आपकी पॉलिसी पढ़ी जा रही है।",
    loadingBody: "SLAE आपकी पॉलिसी के सभी पन्नों और सुरक्षा उपायों की जाँच कर रहा है।",
    loadingFile: "दस्तावेज़ का विश्लेषण",
    dashboardHeading: "पॉलिसी सुरक्षा डैशबोर्ड",
    dashboardSubtitle: "बीमा की शर्तों को आसान भाषा में समझें और अपने क्लेम को सुरक्षित करें।",
    safety: "पॉलिसी सुरक्षा स्कोर",
    findings: "पहचानी गई महत्वपूर्ण शर्तें",
    plain: "इसका क्या मतलब है?",
    means: "इसका क्या मतलब है:",
    protect: "आपको क्या करना चाहिए:",
    scoreMessage: "आपकी पॉलिसी का सुरक्षा स्कोर:",
    scoreFollowup: "दाईं ओर किसी भी उपाय पर क्लिक करें और नीचे हरे ग्राफ़ में जोखिम कम होते देखें।",
    timeline: "समय के साथ आपका जोखिम",
    timelineDesc: "हर साल क्लेम कटौती का जोखिम और उपाय चुनने के बाद मिलने वाली सुरक्षा (हरा रंग) देखें।",
    riskValue: "वर्तमान जोखिम",
    mitigatedRiskValue: "उपाय के बाद जोखिम",
    chartNote: "आपकी PDF में मिले नियमों के आधार पर 10,000 क्लेम सिमुलेशन से अनुमानित।",
    high: "उच्च",
    medium: "मध्यम",
    low: "कम",
    risk: "जोखिम",
    noFindings: "कोई शर्त नहीं मिली।",
    another: "दूसरी पॉलिसी जाँचें",
    footerLine: "बीमा की जटिल भाषा को आसान बनाना।",
    developed: "विकसित और डिज़ाइन किया",
    role: "MBA Tech · तृतीय वर्ष",
    footerDisclaimer: "SLAE एक AI आधारित सूचना उपकरण है। महत्वपूर्ण निष्कर्ष मूल पॉलिसी से जाँचें।",
    errorPDF: "कृपया PDF फ़ाइल चुनें।",
    errorSize: "15 MB से छोटी फ़ाइल चुनें।",
    errorData: "अधूरा विश्लेषण प्राप्त हुआ।",
    errorGeneral: "विश्लेषण पूरा नहीं हो पाया।",
  },
  MR: {
    aboutNav: "SLAE बद्दल",
    howNav: "कसे काम करते",
    start: "पॉलिसी तपासा",
    eyebrow: "विम्याची माहिती, सोप्या भाषेत",
    hero1: "विम्याच्या अटी,",
    hero2: "आता स्पष्ट.",
    heroDescription: "तुमच्या विमा पॉलिसीतील महत्त्वाच्या अटी आणि संरक्षण उपाय सोप्या भाषेत समजून घ्या.",
    explore: "कसे काम करते",
    howEyebrow: "सोपी प्रक्रिया",
    howTitle: "तीन टप्प्यांत पॉलिसी समजून घ्या.",
    step1: "दस्तऐवज अपलोड करा",
    step1Body: "तुमची विमा पॉलिसी PDF निवडा.",
    step2: "महत्त्वाच्या अटी पाहा",
    step2Body: "अटी, अपवाद आणि मर्यादा सोप्या भाषेत तपासा.",
    step3: "उपाय तपासा",
    step3Body: "योग्य पर्याय निवडून जोखीम कमी करा.",
    uploadEyebrow: "सुरुवात करा",
    uploadTitle: "तुमची पॉलिसी समजून घ्या.",
    uploadBody: "दस्तऐवज अपलोड करून महत्त्वाच्या अटी जाणून घ्या.",
    drop: "PDF येथे टाका",
    browse: "किंवा फाइल निवडा",
    fileInfo: "फक्त PDF · कमाल 15 MB",
    privacy: "दस्तऐवज विश्लेषण सेवेकडे पाठवला जाईल.",
    loadingEyebrow: "विश्लेषण सुरू आहे",
    loadingTitle: "तुमची पॉलिसी वाचत आहोत.",
    loadingBody: "SLAE दस्तऐवजातील अटी आणि उपाय तपासत आहे.",
    loadingFile: "दस्तऐवज तपासणी",
    dashboardHeading: "पॉलिसी सुरक्षा डॅशबोर्ड",
    dashboardSubtitle: "विम्याच्या अटी सोप्या भाषेत समजून घ्या.",
    safety: "पॉलिसी सुरक्षा गुण",
    findings: "आढळलेल्या महत्त्वाच्या अटी",
    plain: "याचा अर्थ काय?",
    means: "याचा अर्थ:",
    protect: "तुम्ही काय करावे:",
    scoreMessage: "या पॉलिसीचा सुरक्षा गुण:",
    scoreFollowup: "उजवीकडील उपाय निवडा आणि खालील हिरव्या आलेखात जोखीम कमी होताना पाहा.",
    timeline: "कालानुसार तुमची जोखीम",
    timelineDesc: "मूळ जोखीम आणि उपाय केल्यानंतरची जोखीम तुलना पाहा.",
    riskValue: "सध्याची जोखीम",
    mitigatedRiskValue: "उपायानंतरची जोखीम",
    chartNote: "तुमच्या PDF मधील नियमांवर आधारित 10,000 सिमुलेशनवरून अनुमानित.",
    high: "उच्च",
    medium: "मध्यम",
    low: "कमी",
    risk: "जोखीम",
    noFindings: "कोणत्याही अटी मिळाल्या नाहीत.",
    another: "दुसरी पॉलिसी तपासा",
    footerLine: "विम्याची गुंतागुंतीची भाषा सोपी करणे.",
    developed: "विकसित व डिझाइन केले",
    role: "MBA Tech · तिसरे वर्ष",
    footerDisclaimer: "SLAE हे माहिती देणारे AI साधन आहे. महत्त्वाचे निष्कर्ष मूळ पॉलिसीशी तपासा.",
    errorPDF: "कृपया PDF निवडा.",
    errorSize: "15 MB पेक्षा लहान फाइल निवडा.",
    errorData: "अपूर्ण माहिती प्राप्त झाली.",
    errorGeneral: "विश्लेषण पूर्ण झाले नाही.",
  },
  GU: {
    aboutNav: "SLAE વિશે",
    howNav: "કેવી રીતે કામ કરે",
    start: "પોલિસી તપાસો",
    eyebrow: "વીમાની માહિતી, સરળ ભાષામાં",
    hero1: "વીમાની શરતો,",
    hero2: "હવે સ્પષ્ટ.",
    heroDescription: "તમારી વીમા પોલિસીની મહત્વપૂર્ણ શરતો અને સુરક્ષા ઉપાયો સરળ ભાષામાં સમજો.",
    explore: "કેવી રીતે કામ કરે",
    howEyebrow: "સરળ પ્રક્રિયા",
    howTitle: "ત્રણ પગલાંમાં પોલિસી સમજો.",
    step1: "દસ્તાવેજ અપલોડ કરો",
    step1Body: "તમારી વીમા પોલિસી PDF પસંદ કરો.",
    step2: "મહત્વપૂર્ણ શરતો જુઓ",
    step2Body: "શરતો, અપવાદો અને મર્યાદાઓ સરળ ભાષામાં સમજો.",
    step3: "ઉપાયો ચકાસો",
    step3Body: "યોગ્ય વિકલ્પ પસંદ કરીને જોખમ ઘટાડો.",
    uploadEyebrow: "અહીંથી શરૂ કરો",
    uploadTitle: "તમારી પોલિસી સમજો.",
    uploadBody: "દસ્તાવેજ અપલોડ કરીને તેની મહત્વપૂર્ણ શરતો સમજો.",
    drop: "PDF અહીં મૂકો",
    browse: "અથવા ફાઇલ પસંદ કરો",
    fileInfo: "માત્ર PDF · મહત્તમ 15 MB",
    privacy: "દસ્તાવેજ વિશ્લેષણ સેવા પર મોકલવામાં આવશે.",
    loadingEyebrow: "વિશ્લેષણ ચાલી રહ્યું છે",
    loadingTitle: "તમારી પોલિસી વાંચી રહ્યા છીએ.",
    loadingBody: "SLAE દસ્તાવેજ અને ઉપાયો તપાસી રહ્યું છે.",
    loadingFile: "દસ્તાવેજની તપાસ",
    dashboardHeading: "પોલિસી સુરક્ષા ડેશબોર્ડ",
    dashboardSubtitle: "વીમાની શરતો સરળ ભાષામાં સમજો.",
    safety: "પોલિસી સુરક્ષા સ્કોર",
    findings: "મહત્વપૂર્ણ શરતો",
    plain: "આનો અર્થ શું થાય?",
    means: "આનો અર્થ:",
    protect: "તમારે શું કરવું જોઈએ:",
    scoreMessage: "તમારી પોલિસીનો સુરક્ષા સ્કોર:",
    scoreFollowup: "જમણી બાજુના ઉપાયો પસંદ કરો અને નીચેના લીલા ગ્રાફમાં જોખમ ઘટતું જુઓ.",
    timeline: "સમય સાથે તમારું જોખમ",
    timelineDesc: "વર્તમાન જોખમ અને ઉપાય પછીના જોખમની તુલના જુઓ.",
    riskValue: "વર્તમાન જોખમ",
    mitigatedRiskValue: "ઉપાય પછીનું જોખમ",
    chartNote: "તમારી PDF ના નિયમો પર આધારિત 10,000 સિમ્યુલેશન પરથી અંદાજિત.",
    high: "ઉચ્ચ",
    medium: "મધ્યમ",
    low: "ઓછું",
    risk: "જોખમ",
    noFindings: "કોઈ શરતો મળી નથી.",
    another: "બીજી પોલિસી તપાસો",
    footerLine: "વીમાની જટિલ ભાષાને સરળ બનાવવી.",
    developed: "વિકસિત અને ડિઝાઇન કરેલું",
    role: "MBA Tech · ત્રીજું વર્ષ",
    footerDisclaimer: "SLAE માહિતી આપતું AI સાધન છે. મહત્વપૂર્ણ પરિણામો મૂળ પોલિસી સાથે તપાસો.",
    errorPDF: "કૃપા કરીને PDF પસંદ કરો.",
    errorSize: "15 MB કરતાં નાની ફાઇલ પસંદ કરો.",
    errorData: "અપૂર્ણ વિશ્લેષણ મળ્યું.",
    errorGeneral: "વિશ્લેષણ પૂર્ણ થયું નથી.",
  },
};

/* ==========================================================
   UTILITIES
========================================================== */

function getSeverity(threat, localizedContent) {
  const allSeverities = [
    localizedContent?.severity,
    threat?.EN?.severity,
    threat?.severity,
  ]
    .filter(Boolean)
    .map((item) => String(item).toLowerCase());

  if (allSeverities.some((v) => v.includes("high") || v.includes("उच्च") || v.includes("ઉચ્ચ"))) {
    return "HIGH";
  }
  if (allSeverities.some((v) => v.includes("medium") || v.includes("मध्यम") || v.includes("મધ્યમ"))) {
    return "MEDIUM";
  }
  if (allSeverities.some((v) => v.includes("low") || v.includes("कम") || v.includes("कमी") || v.includes("ઓછું"))) {
    return "LOW";
  }
  return "OTHER";
}

function renderPayoutMeaning(language, enteredCover, displayScore, effectiveTenurePayout) {
  const coverStr = `₹${enteredCover.toLocaleString("en-IN")}`;
  const payoutStr = `₹${effectiveTenurePayout.toLocaleString("en-IN")}`;

  if (language === "HI") {
    return (
      <>
        आपकी चुनी गई पॉलिसी राशि <strong>{coverStr}</strong> और निकाले गए{" "}
        <strong>{displayScore}/100 TEV सुरक्षा स्कोर</strong> के आधार पर, पॉलिसी की अवधि पूरी होने
        तक वेटिंग पीरियड, को-पे और छिपी कटौतियों के बाद आपको लगभग{" "}
        <strong>{payoutStr}</strong> का वास्तविक भुगतान मूल्य मिलने की संभावना है।
      </>
    );
  }
  if (language === "MR") {
    return (
      <>
        तुम्ही निवडलेल्या <strong>{coverStr}</strong> विमा रकमेनुसार आणि{" "}
        <strong>{displayScore}/100 TEV सुरक्षा गुणांनुसार</strong>, प्रतीक्षा कालावधी, को-पे आणि
        इतर कपातीनंतर पॉलिसीच्या कालावधीअखेर तुम्हाला सुमारे <strong>{payoutStr}</strong> इतके
        प्रत्यक्ष क्लेम मूल्य मिळण्याची शक्यता आहे.
      </>
    );
  }
  if (language === "GU") {
    return (
      <>
        તમારી પસંદ કરેલી <strong>{coverStr}</strong> પોલિસી રકમ અને{" "}
        <strong>{displayScore}/100 TEV સુરક્ષા સ્કોર</strong> મુજબ, વેઇટિંગ પીરિયડ, કો-પે અને
        છુપાયેલી કપાત પછી પોલિસીની મુદત પૂર્ણ થતાં તમને અંદાજે <strong>{payoutStr}</strong> ની
        વાસ્તવિક ચુકવણી કિંમત મળવાની શક્યતા છે.
      </>
    );
  }

  return (
    <>
      Based on your entered policy cover of <strong>{coverStr}</strong> and your calculated TEV
      safety score of <strong>{displayScore}/100</strong>, you can realistically expect an effective
      payout value of <strong>{payoutStr}</strong> by the end of your policy tenure — after
      accounting for waiting periods, co-pays, and fine-print deductions.
    </>
  );
}

const severityStyles = {
  HIGH: { background: "#F7E6DF", text: "#A64F3C", border: "#E0A08B" },
  MEDIUM: { background: "#F9EFD9", text: "#946E2F", border: "#D5B576" },
  LOW: { background: "#E9F2E6", text: "#477653", border: "#A3C0A0" },
  OTHER: { background: "#EFF1EA", text: "#647464", border: "#CCD4C7" },
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: "easeOut" },
};

/* ==========================================================
   REUSABLE COMPONENTS
========================================================== */

function Label({ children }) {
  return (
    <span className="eyebrow">
      <span className="eyebrow-dot" />
      {children}
    </span>
  );
}

function Logo({ onClick }) {
  return (
    <button type="button" className="brand" onClick={onClick} aria-label="SLAE home">
      <span className="brand-mark">
        <Leaf size={20} />
      </span>
      <span>
        SLAE<span className="brand-dot">.</span>
      </span>
    </button>
  );
}

function Header({ t, language, onLanguageChange, translatingLang, page, onHome, onUpload }) {
  return (
    <header className="header">
      <div className="header-inner">
        <Logo onClick={onHome} />

        <nav className="header-links">
          {page === "home" && (
            <>
              <a href="#about">{t.aboutNav}</a>
              <a href="#how">{t.howNav}</a>
            </>
          )}
        </nav>

        <div className="header-actions">
          {translatingLang && (
            <span style={{ fontSize: "12px", color: "#477653", fontWeight: 600 }}>
              Translating...
            </span>
          )}

          <div className="language-picker">
            <Globe2 size={17} />
            <select
              aria-label="Choose language"
              value={language}
              onChange={(event) => onLanguageChange(event.target.value)}
            >
              <option value="EN">English</option>
              <option value="HI">हिंदी</option>
              <option value="MR">मराठी</option>
              <option value="GU">ગુજરાતી</option>
            </select>
            <ChevronDown size={14} />
          </div>

          <button
            className="header-button"
            type="button"
            onClick={page === "home" ? onUpload : onHome}
          >
            <span>{page === "home" ? t.start : t.another}</span>
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}

function HeroIllustration() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-orbit orbit-outer" />
      <div className="art-orbit orbit-inner" />
      <motion.div
        className="art-paper paper-back"
        animate={{ rotate: [-10, -7, -10] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        className="art-paper paper-main"
        animate={{ y: [0, -10, 0], rotate: [-3, -1, -3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="paper-top">
          <div className="paper-icon">
            <ShieldCheck size={23} />
          </div>
          <div className="paper-top-lines">
            <span />
            <span />
          </div>
        </div>
        <div className="paper-title-line" />
        <div className="paper-title-line short" />
        <div className="paper-body-lines">
          {[84, 96, 68, 90, 74].map((width, index) => (
            <span key={index} style={{ width: `${width}%` }} />
          ))}
        </div>
        <div className="paper-highlight">
          <span />
          <span />
          <span />
        </div>
        <div className="paper-body-lines lower">
          <span style={{ width: "90%" }} />
          <span style={{ width: "65%" }} />
        </div>
      </motion.div>
      <motion.div
        className="art-mini-card mini-card-top"
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <Search size={19} />
        <span>Spotting hidden clauses</span>
      </motion.div>
      <motion.div
        className="art-mini-card mini-card-bottom"
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 5, repeat: Infinity, delay: 0.6 }}
      >
        <CheckCircle2 size={19} />
        <span>Testing smart fixes</span>
      </motion.div>
    </div>
  );
}

function UploadBox({ t, error, setError, onFile, policyContext, setPolicyContext }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const openFilePicker = () => inputRef.current?.click();

  return (
    <div className="upload-box-wrapper">
      <PolicyContextBar policyContext={policyContext} setPolicyContext={setPolicyContext} />

      <motion.div
        className={`dropzone ${dragging ? "dragging" : ""}`}
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFilePicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <input
          type="file"
          accept=".pdf,application/pdf"
          hidden
          ref={inputRef}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFile(file);
            event.target.value = "";
          }}
        />

        <div className="dropzone-icon">
          <UploadCloud size={37} strokeWidth={1.5} />
        </div>

        <h3>{t.drop}</h3>
        <p>{t.browse}</p>
        <span className="upload-file-info">{t.fileInfo}</span>

        <div className="browse-button">
          {t.start}
          <ArrowUpRight size={18} />
        </div>
      </motion.div>

      {error && (
        <div className="upload-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button type="button" aria-label="Dismiss error" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      <p className="upload-privacy">
        <LockKeyhole size={17} />
        {t.privacy}
      </p>
    </div>
  );
}

function LoadingPage({ t, file }) {
  return (
    <motion.main className="loading-page" {...fadeUp}>
      <div className="loading-inner">
        <div className="loading-visual">
          <motion.div
            className="loading-document"
            animate={{ y: [0, -9, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <FileText size={48} strokeWidth={1.2} />
            <span />
            <span />
            <span />
            <span />
            <motion.div
              className="scan-line"
              animate={{ top: ["12%", "86%", "12%"] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
          <div className="loading-orbit" />
        </div>

        <div className="loading-text">
          <Label>{t.loadingEyebrow}</Label>
          <h1>{t.loadingTitle}</h1>
          <p>{t.loadingBody}</p>
          <div className="loading-file">
            <FileText size={19} />
            <div>
              <strong>{t.loadingFile}</strong>
              <span>{file?.name || "document.pdf"}</span>
            </div>
            <span className="loading-dot" />
          </div>
        </div>
      </div>
    </motion.main>
  );
}

/* ==========================================================
   PLAIN-ENGLISH POLICY SAFETY DASHBOARD
========================================================== */

function ClassicDashboard({
  analysisData,
  language,
  translatedLangData,
  t,
  onReset,
  selectedIds,
  onToggleCountermeasure,
  bundleState,
  simulating,
}) {
  const baseScore = Math.max(0, Math.min(100, Number(analysisData.tevScore) || 0));
  const displayScore =
    selectedIds.length > 0 && bundleState ? bundleState.mitigatedTevScore : baseScore;

  const enteredCover = Number(
    analysisData.baselineMetrics?.sumInsured ||
      analysisData.policyContext?.sumInsured ||
      500000
  );
  const effectiveTenurePayout = Math.round((displayScore / 100) * enteredCover);

  const threats = Array.isArray(analysisData.threats) ? analysisData.threats : [];
  const countermeasures = Array.isArray(analysisData.countermeasures)
    ? analysisData.countermeasures
    : [];

  const radius = 79;
  const circumference = 2 * Math.PI * radius;

  const baseCurve = Array.isArray(analysisData.riskCurve) ? analysisData.riskCurve : [];
  const mitigatedCurve = Array.isArray(bundleState?.mitigatedRiskCurve)
    ? bundleState.mitigatedRiskCurve
    : [];

  const chartData = baseCurve
    .map((item, idx) => ({
      year: item.year,
      risk: Number(item.risk),
      mitigatedRisk:
        selectedIds.length > 0 && mitigatedCurve[idx] !== undefined
          ? Number(mitigatedCurve[idx].risk)
          : null,
    }))
    .filter((item) => typeof item.year === "string" && Number.isFinite(item.risk));

  return (
    <motion.main
      className="classic-dashboard"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="classic-dashboard-inner">
        <div className="classic-dashboard-header">
          <div>
            <span className="classic-eyebrow">
              SLAE · {analysisData.insurerName || "POLICY INTELLIGENCE"}
              {analysisData.numPages ? ` · ${analysisData.numPages} PAGES` : ""}
            </span>
            <h1>{t.dashboardHeading}</h1>
            <p>{t.dashboardSubtitle}</p>
          </div>

          <button className="classic-reset" type="button" onClick={onReset}>
            <RefreshCw size={17} />
            {t.another}
          </button>
        </div>

        <div className="classic-dashboard-grid">
          {/* LEFT PANEL: SAFETY GAUGE + TEV PAYOUT & READABILITY SUMMARY */}
          <motion.section
            className="classic-score-panel"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="classic-panel-title">
              <h2>{t.safety}</h2>
              <ShieldCheck size={22} />
            </div>

            <div className="classic-gauge">
              <svg viewBox="0 0 220 220" role="img" aria-label={`${displayScore} out of 100`}>
                <circle
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke="#E2E7DC"
                  strokeWidth="16"
                />
                <motion.circle
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke={selectedIds.length > 0 ? "#477653" : "#70866C"}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: circumference * (1 - displayScore / 100) }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  transform="rotate(-90 110 110)"
                />
              </svg>

              <div className="classic-gauge-value">
                <strong>{displayScore}</strong>
                <span>/100</span>
              </div>
            </div>

            <div className="classic-score-explanation">
              <h3>
                {t.scoreMessage} {baseScore}/100
                {selectedIds.length > 0 && bundleState
                  ? ` → ${bundleState.mitigatedTevScore}/100`
                  : "."}
              </h3>

              <StylometryCard
                stylometry={analysisData.stylometry}
                baselineMetrics={analysisData.baselineMetrics}
                bundleState={bundleState}
                selectedCount={selectedIds.length}
                baseScore={baseScore}
              />

              <div className="classic-divider" />

              <p>
                <strong>{t.plain}</strong>{" "}
                {renderPayoutMeaning(language, enteredCover, displayScore, effectiveTenurePayout)}
              </p>
              <p>{t.scoreFollowup}</p>
            </div>
          </motion.section>

          {/* RIGHT PANEL: PLAIN-ENGLISH CLAUSE CARDS + SMART FIXES */}
          <motion.section
            className="classic-findings-panel"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <div className="classic-panel-title">
              <h2>{t.findings}</h2>
              <span className="classic-count">{threats.length}</span>
            </div>

            <div className="classic-findings-list">
              {threats.length === 0 && <p className="classic-empty">{t.noFindings}</p>}

              {threats.map((threat, index) => {
                const localizedThreat =
                  language !== "EN" && translatedLangData?.threatsMap?.[threat.id]
                    ? translatedLangData.threatsMap[threat.id]
                    : threat[language] || threat.EN || {};

                const severity = getSeverity(threat, localizedThreat);
                const color = severityStyles[severity] || severityStyles.OTHER;

                const matchedCountermeasures = countermeasures.filter(
                  (cm) =>
                    Array.isArray(cm.targetThreatIds) && cm.targetThreatIds.includes(threat.id)
                );

                return (
                  <motion.article
                    className="classic-threat-card"
                    key={threat.id ?? `${threat.clause}-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.12, 0.6) }}
                  >
                    <div className="classic-threat-top">
                      <AlertTriangle size={22} color={color.text} strokeWidth={1.8} />
                      <div className="classic-threat-title">
                        <h3>{localizedThreat.name || "Policy condition"}</h3>
                        <span>
                          {threat.clause || ""}
                          {threat.pageNumber ? ` · Page ${threat.pageNumber}` : ""}
                        </span>
                      </div>

                      <div
                        className="classic-severity"
                        style={{
                          background: color.background,
                          color: color.text,
                          borderColor: color.border,
                        }}
                      >
                        {localizedThreat.severity || severity} {t.risk}
                        <Info size={13} />
                      </div>
                    </div>

                    <div className="classic-meaning">
                      <BookOpen size={20} />
                      <p>
                        <strong>{t.means}</strong> {localizedThreat.laymanTranslation || "—"}
                      </p>
                    </div>

                    <div className="classic-advice">
                      <ShieldCheck size={21} />
                      <p>
                        <strong>{t.protect}</strong> {localizedThreat.action || "—"}
                      </p>
                    </div>

                    <CountermeasurePanel
                      threat={threat}
                      technicalReason={localizedThreat.tagExplanation || ""}
                      matchedCountermeasures={matchedCountermeasures}
                      translatedCountermeasuresMap={
                        language !== "EN" ? translatedLangData?.countermeasuresMap || {} : {}
                      }
                      selectedIds={selectedIds}
                      onToggleCountermeasure={onToggleCountermeasure}
                      simulating={simulating}
                    />
                  </motion.article>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* DUAL-SERIES RISK TIMELINE */}
        <motion.section
          className="classic-chart-panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
        >
          <div className="classic-panel-title">
            <div>
              <h2>{t.timeline}</h2>
              <p>{t.timelineDesc}</p>
            </div>
            <TrendingDown size={24} />
          </div>

          <div className="classic-chart-wrap">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 20, right: 18, left: -13, bottom: 8 }}>
                  <defs>
                    <linearGradient id="classicRiskGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B97559" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#B97559" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="mitigatedRiskGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#477653" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#477653" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="4 5" stroke="#E2E4DB" vertical={false} />

                  <XAxis
                    dataKey="year"
                    stroke="#758073"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 14, fill: "#687568" }}
                    dy={12}
                  />

                  <YAxis
                    domain={[0, 100]}
                    stroke="#758073"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 14, fill: "#687568" }}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#FFFEFB",
                      border: "1px solid #D6DFD0",
                      borderRadius: 10,
                      color: "#303D32",
                      fontSize: 14,
                    }}
                    formatter={(value, name) => [
                      `${value} / 100`,
                      name === "mitigatedRisk" ? t.mitigatedRiskValue : t.riskValue,
                    ]}
                  />

                  <Legend
                    formatter={(value) =>
                      value === "mitigatedRisk" ? t.mitigatedRiskValue : t.riskValue
                    }
                  />

                  <Area
                    type="monotone"
                    dataKey="risk"
                    stroke="#B97559"
                    strokeWidth={3}
                    fill="url(#classicRiskGradient)"
                    animationDuration={1100}
                    activeDot={{ r: 6, fill: "#B97559" }}
                  />

                  {selectedIds.length > 0 && (
                    <Area
                      type="monotone"
                      dataKey="mitigatedRisk"
                      stroke="#477653"
                      strokeWidth={3}
                      fill="url(#mitigatedRiskGradient)"
                      animationDuration={800}
                      activeDot={{ r: 6, fill: "#477653" }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p>Timeline unavailable.</p>
            )}
          </div>

          <p className="classic-chart-note">{t.chartNote}</p>
        </motion.section>
      </div>
    </motion.main>
  );
}

/* ==========================================================
   FOOTER
========================================================== */

function Footer({ t }) {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <h2>SLAE.</h2>
            <strong>Stochastic Linguistic Arbitrage Engine</strong>
            <p>{t.footerLine}</p>
          </div>

          <div className="footer-credit">
            <span>{t.developed}</span>
            <h3>Snehal Jain</h3>
            <p>{t.role}</p>
            <a href="mailto:snehal.jain149@nmims.in">
              <Mail size={19} />
              snehal.jain149@nmims.in
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="footer-bottom">
          <span>© 2026 SLAE</span>
          <p>{t.footerDisclaimer}</p>
          <span>BUILT WITH PURPOSE</span>
        </div>
      </div>
    </footer>
  );
}

/* ==========================================================
   MAIN APP
========================================================== */

export default function App() {
  const [language, setLanguage] = useState("EN");
  const [page, setPage] = useState("home");
  const [analysisData, setAnalysisData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  // Optional coverage inputs
  const [policyContext, setPolicyContext] = useState({
    sumInsured: 500000,
    policyTenureYears: 5,
    policyAgeYears: 35,
    hasPed: false,
  });

  // Countermeasure simulation state
  const [selectedCountermeasureIds, setSelectedCountermeasureIds] = useState([]);
  const [bundleState, setBundleState] = useState(null);
  const [simulating, setSimulating] = useState(false);

  // Lazy regional translation cache
  const [translatedCache, setTranslatedCache] = useState({});
  const [translatingLang, setTranslatingLang] = useState(false);

  const uploadRef = useRef(null);
  const t = translations[language] || translations.EN;

  const resetApp = () => {
    setPage("home");
    setAnalysisData(null);
    setSelectedFile(null);
    setSelectedCountermeasureIds([]);
    setBundleState(null);
    setTranslatedCache({});
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToUpload = () => {
    setPage("home");
    setTimeout(() => {
      uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  /* ON-DEMAND REGIONAL LANGUAGE SWITCHER */
  const handleLanguageChange = async (newLang) => {
    setLanguage(newLang);
    if (
      newLang === "EN" ||
      page !== "results" ||
      !analysisData ||
      translatedCache[newLang]
    ) {
      return;
    }

    try {
      setTranslatingLang(true);
      const res = await fetch(TRANSLATE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetLang: newLang,
          threats: analysisData.threats || [],
          countermeasures: analysisData.countermeasures || [],
        }),
      });

      if (!res.ok) return;
      const data = await res.json();

      const threatsMap = {};
      (data.threats || []).forEach((item) => {
        threatsMap[item.id] = item;
      });

      const countermeasuresMap = {};
      (data.countermeasures || []).forEach((item) => {
        countermeasuresMap[item.id] = item;
      });

      setTranslatedCache((prev) => ({
        ...prev,
        [newLang]: { threatsMap, countermeasuresMap },
      }));
    } catch (err) {
      console.warn("Translation request failed:", err);
    } finally {
      setTranslatingLang(false);
    }
  };

  /* INTERACTIVE COUNTERMEASURE TOGGLE */
  const handleToggleCountermeasure = async (countermeasureId) => {
    if (!analysisData) return;

    const nextIds = selectedCountermeasureIds.includes(countermeasureId)
      ? selectedCountermeasureIds.filter((id) => id !== countermeasureId)
      : [...selectedCountermeasureIds, countermeasureId];

    setSelectedCountermeasureIds(nextIds);

    if (nextIds.length === 0) {
      setBundleState(null);
      return;
    }

    try {
      setSimulating(true);
      const res = await fetch(SIMULATE_BUNDLE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threats: analysisData.threats,
          selectedIds: nextIds,
          policyType: analysisData.policyType,
          obfuscationIndex: analysisData.stylometry?.obfuscationIndex,
          policyContext: analysisData.policyContext || policyContext,
        }),
      });

      if (res.ok) {
        const simResult = await res.json();
        setBundleState(simResult);
      }
    } catch (err) {
      console.warn("Bundle simulation error:", err);
    } finally {
      setSimulating(false);
    }
  };

  /* PDF UPLOAD AND FULL ANALYSIS */
  const handleUpload = async (file) => {
    const validPDF =
      file &&
      (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));

    if (!validPDF) {
      setError(t.errorPDF);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(t.errorSize);
      return;
    }

    setError("");
    setSelectedFile(file);
    setSelectedCountermeasureIds([]);
    setBundleState(null);
    setTranslatedCache({});
    setPage("loading");
    window.scrollTo(0, 0);

    const formData = new FormData();
    formData.append("policyDocument", file);
    formData.append("sumInsured", String(policyContext.sumInsured));
    formData.append("policyAgeYears", String(policyContext.policyAgeYears));
    formData.append("hasPed", String(policyContext.hasPed));
    formData.append("policyTenureYears", String(policyContext.policyTenureYears || 5));

    try {
      const response = await fetch(ANALYZE_URL, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        throw new Error(result.error || `Server error ${response.status}`);
      }

      if (!Array.isArray(result.threats) || !Number.isFinite(Number(result.tevScore))) {
        throw new Error(t.errorData);
      }

      setAnalysisData(result);
      setPage("results");
      window.scrollTo(0, 0);

      if (language !== "EN") {
        handleLanguageChange(language);
      }
    } catch (err) {
      console.error("SLAE upload error:", err);
      setError(err.message || t.errorGeneral);
      setPage("home");
      setTimeout(() => {
        uploadRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  };

  return (
    <div className="slae-app">
      <Header
        t={t}
        language={language}
        onLanguageChange={handleLanguageChange}
        translatingLang={translatingLang}
        page={page}
        onHome={resetApp}
        onUpload={goToUpload}
      />

      <AnimatePresence mode="wait">
        {page === "home" && (
          <motion.main key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <section className="hero">
              <div className="hero-inner">
                <motion.div className="hero-copy" {...fadeUp}>
                  <Label>{t.eyebrow}</Label>
                  <h1>
                    {t.hero1}
                    <em>{t.hero2}</em>
                  </h1>
                  <p>{t.heroDescription}</p>

                  <div className="hero-buttons">
                    <button type="button" className="button-primary" onClick={goToUpload}>
                      {t.start}
                      <ArrowUpRight size={20} />
                    </button>
                    <a className="button-text" href="#how">
                      {t.explore}
                      <ArrowRight size={19} />
                    </a>
                  </div>
                </motion.div>

                <motion.div
                  className="hero-graphic"
                  initial={{ opacity: 0, scale: 0.93 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                >
                  <HeroIllustration />
                </motion.div>
              </div>
            </section>

            <MeetSlaeSection language={language} />

            <section className="how-section" id="how">
              <div className="section-wrap">
                <Label>{t.howEyebrow}</Label>
                <h2 className="section-title">{t.howTitle}</h2>
                <div className="steps">
                  {[
                    { number: "01", icon: FileText, title: t.step1, body: t.step1Body },
                    { number: "02", icon: Search, title: t.step2, body: t.step2Body },
                    { number: "03", icon: ShieldCheck, title: t.step3, body: t.step3Body },
                  ].map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <motion.article
                        key={step.number}
                        className="process-card"
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <div className="process-top">
                          <span>{step.number}</span>
                          <Icon size={27} strokeWidth={1.5} />
                        </div>
                        <h3>{step.title}</h3>
                        <p>{step.body}</p>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="upload-section" id="upload" ref={uploadRef}>
              <div className="section-wrap upload-grid">
                <div className="upload-copy">
                  <Label>{t.uploadEyebrow}</Label>
                  <h2>{t.uploadTitle}</h2>
                  <p>{t.uploadBody}</p>
                  <div className="upload-decoration">
                    <Sparkles size={27} />
                    <span>INSURANCE, MADE CLEARER</span>
                  </div>
                </div>

                <UploadBox
                  t={t}
                  error={error}
                  setError={setError}
                  onFile={handleUpload}
                  policyContext={policyContext}
                  setPolicyContext={setPolicyContext}
                />
              </div>
            </section>
          </motion.main>
        )}

        {page === "loading" && <LoadingPage key="loading" t={t} file={selectedFile} />}

        {page === "results" && analysisData && (
          <ClassicDashboard
            key="classic-dashboard"
            analysisData={analysisData}
            language={language}
            translatedLangData={translatedCache[language]}
            t={t}
            onReset={resetApp}
            selectedIds={selectedCountermeasureIds}
            onToggleCountermeasure={handleToggleCountermeasure}
            bundleState={bundleState}
            simulating={simulating}
          />
        )}
      </AnimatePresence>

      {page !== "loading" && <Footer t={t} />}
    </div>
  );
}