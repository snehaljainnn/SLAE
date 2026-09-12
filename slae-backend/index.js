import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

app.get('/api/analyze', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  
  res.json({
    tevScore: 84,
    threats: [
      { 
        id: 1, 
        clause: "Section 3.3", 
        EN: {
          name: "Surrender Value Haircut", 
          severity: "Severe Financial Penalty", 
          tagExplanation: "You lose a massive chunk of your own money if you cancel early.",
          laymanTranslation: "A 'haircut' means the insurance company keeps a large percentage of the money you paid them. If you cancel this policy early, they apply a 70% baseline multiplier, meaning you instantly forfeit 30% of your total paid premiums.",
          action: "Switch to term policy if loan < 3 yrs" 
        },
        HI: {
          name: "सरेंडर वैल्यू कटौती", 
          severity: "भारी वित्तीय दंड", 
          tagExplanation: "यदि आप जल्दी रद्द करते हैं तो आप अपना बहुत सारा पैसा खो देते हैं।",
          laymanTranslation: "इसका मतलब है कि बीमा कंपनी आपके द्वारा दिए गए पैसे का एक बड़ा हिस्सा रख लेती है। यदि आप इसे जल्दी रद्द करते हैं, तो वे 70% कटौती लागू करते हैं, जिसका अर्थ है कि आप तुरंत अपने कुल भुगतान किए गए प्रीमियम का 30% खो देते हैं।",
          action: "यदि ऋण 3 वर्ष से कम है तो टर्म पॉलिसी में बदलें" 
        }
      },
      { 
        id: 2, 
        clause: "Section 9.3", 
        EN: {
          name: "Coverage Blackout Period", 
          severity: "Conditional Claim Denial", 
          tagExplanation: "The insurer has legal grounds to refuse your claim entirely.",
          laymanTranslation: "This is a trapdoor. For the first year of your policy, the insurance company will completely deny coverage for specific circumstances (like suicide or specific illnesses). You are paying for coverage you cannot fully use right now.",
          action: "Execute Free Look cancellation (15–30 day window)" 
        },
        HI: {
          name: "कवरेज ब्लैकआउट अवधि", 
          severity: "सशर्त दावा अस्वीकृति", 
          tagExplanation: "बीमाकर्ता के पास आपके दावे को पूरी तरह से अस्वीकार करने का कानूनी अधिकार है।",
          laymanTranslation: "यह एक जाल है। आपकी पॉलिसी के पहले वर्ष के लिए, बीमा कंपनी विशिष्ट परिस्थितियों (जैसे आत्महत्या या विशिष्ट बीमारियों) के लिए कवरेज से पूरी तरह इनकार कर देगी। आप उस कवरेज के लिए भुगतान कर रहे हैं जिसका आप अभी पूरी तरह से उपयोग नहीं कर सकते।",
          action: "फ्री लुक रद्दीकरण निष्पादित करें (15-30 दिन की विंडो)" 
        }
      },
      { 
        id: 3, 
        clause: "Section 9.6", 
        EN: {
          name: "Utmost Good Faith Trap", 
          severity: "High Incontestability Risk", 
          tagExplanation: "Past medical history can be used against you to cancel the policy.",
          laymanTranslation: "'Incontestability' means the period where the insurer can investigate your past. If they find even a tiny, accidental mistake in your medical history during the first 3 years, they have the legal right to cancel your policy completely and keep all your money.",
          action: "Verify all medical declarations are accurate" 
        },
        HI: {
          name: "परम सद्भाव जाल", 
          severity: "उच्च निर्विवाद जोखिम", 
          tagExplanation: "पॉलिसी को रद्द करने के लिए आपके पिछले मेडिकल इतिहास का उपयोग आपके खिलाफ किया जा सकता है।",
          laymanTranslation: "'निर्विवाद' का अर्थ वह अवधि है जहां बीमाकर्ता आपके अतीत की जांच कर सकता है। यदि उन्हें पहले 3 वर्षों के दौरान आपके चिकित्सा इतिहास में एक छोटी सी, आकस्मिक गलती भी मिलती है, तो उन्हें आपकी पॉलिसी को पूरी तरह से रद्द करने और आपके सारे पैसे रखने का कानूनी अधिकार है।",
          action: "सत्यापित करें कि सभी चिकित्सा घोषणाएं 100% सटीक हैं" 
        }
      }
    ],
    riskCurve: [
      { year: "Year 1", risk: 95 },
      { year: "Year 2", risk: 80 },
      { year: "Year 3", risk: 75 },
      { year: "Year 4", risk: 15 }, 
      { year: "Year 10", risk: 12 },
      { year: "Year 20", risk: 5 },
    ]
  });
});

const PORT = 8080;
app.listen(PORT, () => console.log(`SLAE Backend running on port ${PORT}`));