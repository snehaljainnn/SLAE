import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { UploadCloud, AlertTriangle, ShieldCheck, Info, BookOpen } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('upload');
  const [loadingText, setLoadingText] = useState('');
  const [analysisData, setAnalysisData] = useState(null);
  const [language, setLanguage] = useState('EN');

  const handleUpload = () => {
    setView('loading');
    setLoadingText(language === 'EN' ? 'Decompiling Legal Syntax...' : 'कानूनी वाक्यविन्यास को डिकंपाइल किया जा रहा है...');
    setTimeout(() => {
      setLoadingText(language === 'EN' ? 'Running Monte Carlo Stochastic Simulations (10,000 iterations)...' : 'मोंटे कार्लो स्टोकेस्टिक सिमुलेशन चल रहा है (10,000 पुनरावृत्ति)...');
      fetch('http://localhost:8080/api/analyze')
        .then(res => res.json())
        .then(data => {
          setAnalysisData(data);
          setView('dashboard');
        });
    }, 3000);
  };

  // The Reusable Language Toggle Component
  const LanguageToggle = () => (
    <div className="flex items-center gap-3 bg-gray-800 p-2 rounded-lg border border-gray-700 shadow-lg">
      <span className={`text-sm font-bold ${language === 'EN' ? 'text-blue-400' : 'text-gray-500'}`}>EN</span>
      <button 
        onClick={() => setLanguage(language === 'EN' ? 'HI' : 'EN')}
        className="w-12 h-6 bg-gray-700 rounded-full relative flex items-center px-1 cursor-pointer transition-colors"
      >
        <div className={`w-4 h-4 bg-blue-500 rounded-full transition-transform ${language === 'HI' ? 'translate-x-6' : ''}`}></div>
      </button>
      <span className={`text-sm font-bold ${language === 'HI' ? 'text-blue-400' : 'text-gray-500'}`}>हिंदी</span>
    </div>
  );

  if (view === 'upload') {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white relative">
        <div className="absolute top-8 right-8"><LanguageToggle /></div>
        <div onClick={handleUpload} className="border-2 border-dashed border-gray-500 p-20 rounded-xl cursor-pointer hover:border-blue-400 transition-colors flex flex-col items-center">
          <UploadCloud size={64} className="text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {language === 'EN' ? 'Upload Insurance Policy PDF' : 'बीमा पॉलिसी पीडीएफ अपलोड करें'}
          </h2>
          <p className="text-gray-500">
            {language === 'EN' ? 'Click to simulate Axis Max Life document processing' : 'एक्सिस मैक्स लाइफ दस्तावेज़ विश्लेषण शुरू करने के लिए क्लिक करें'}
          </p>
        </div>
      </div>
    );
  }

  if (view === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-mono text-blue-400">{loadingText}</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-8 border-b border-gray-700 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-blue-400">
            {language === 'EN' ? 'SLAE Arbitration Dashboard' : 'SLAE मध्यस्थता डैशबोर्ड'}
          </h1>
          <p className="text-gray-400">
            {language === 'EN' ? 'True Expected Value (TEV) & Threat Matrix' : 'सही अपेक्षित मूल्य (TEV) और खतरा मैट्रिक्स'}
          </p>
        </div>
        <LanguageToggle />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* TEV Score Module */}
        <div className="bg-gray-800 p-6 rounded-xl col-span-1 flex flex-col items-center border border-gray-700 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 w-full text-left">
            {language === 'EN' ? 'TEV Score' : 'TEV स्कोर'}
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[{ value: analysisData.tevScore }, { value: 100 - analysisData.tevScore }]} 
                     innerRadius={60} outerRadius={80} dataKey="value" startAngle={90} endAngle={-270}>
                  <Cell fill="#3b82f6" />
                  <Cell fill="#1f2937" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-[-6rem] mb-8">
            <span className="text-4xl font-bold">{analysisData.tevScore}%</span>
          </div>
          
          <div className="mt-6 bg-gray-900 p-4 rounded-lg border border-gray-700">
            <p className="text-red-400 font-medium text-sm mb-2 text-center border-b border-gray-700 pb-2">
              {language === 'EN' 
                ? 'Your marketed coverage is reduced by 16% due to conditional clauses.' 
                : 'सशर्त खंडों के कारण आपका विपणन कवरेज 16% तक कम हो गया है।'}
            </p>
            <p className="text-gray-400 text-xs text-justify">
              <span className="font-bold text-gray-300">
                {language === 'EN' ? 'What does this mean? ' : 'इसका क्या मतलब है? '}
              </span> 
              {language === 'EN' 
                ? 'For example, if your policy advertises a ₹1,00,00,000 payout, our 10,000 Monte Carlo simulations indicate that hidden clauses statistically reduce your actual expected payout to just ₹84,00,000.'
                : 'उदाहरण के लिए, यदि आपकी पॉलिसी ₹1,00,00,000 के भुगतान का विज्ञापन करती है, तो हमारे 10,000 मोंटे कार्लो सिमुलेशन संकेत देते हैं कि छिपे हुए खंड सांख्यिकीय रूप से आपके वास्तविक अपेक्षित भुगतान को केवल ₹84,00,000 तक कम कर देते हैं।'}
            </p>
          </div>
        </div>

        {/* Vulnerabilities Module */}
        <div className="bg-gray-800 p-6 rounded-xl col-span-1 lg:col-span-2 border border-gray-700 shadow-lg">
          <h3 className="text-xl font-semibold mb-6 border-b border-gray-700 pb-2">
            {language === 'EN' ? 'Identified Vulnerabilities' : 'पहचानी गई कमजोरियां'}
          </h3>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {analysisData.threats.map((threat) => {
              const content = threat[language]; // Dynamically pull EN or HI data
              
              return (
                <div key={threat.id} className="bg-gray-900 p-5 rounded-lg border border-gray-700 shadow-md">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-3 gap-2">
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertTriangle size={20} className="flex-shrink-0" />
                      <span className="font-bold text-lg">{content.name} <span className="text-gray-500 text-sm font-normal">({threat.clause})</span></span>
                    </div>
                    <div className="group relative">
                      <span className="text-xs font-mono bg-red-900/50 text-red-300 px-3 py-1.5 rounded border border-red-800 flex items-center gap-1 cursor-help">
                        {content.severity} <Info size={12}/>
                      </span>
                      <div className="absolute hidden group-hover:block z-10 w-56 bg-gray-800 text-xs text-gray-200 p-3 rounded shadow-xl border border-gray-500 right-0 top-8">
                        {content.tagExplanation}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 bg-gray-800/80 p-3 rounded border border-gray-700 flex items-start gap-3">
                    <BookOpen size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-300 leading-relaxed">
                      <span className="font-semibold text-blue-400">
                        {language === 'EN' ? 'Layman Translation: ' : 'आम आदमी के लिए अनुवाद: '}
                      </span> 
                      {content.laymanTranslation}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center gap-3 text-yellow-400 bg-yellow-900/10 p-3 rounded-md border border-yellow-700/30">
                    <ShieldCheck size={20} className="flex-shrink-0" />
                    <span className="font-medium text-sm">
                      {language === 'EN' ? 'Action Plan: ' : 'कार्य योजना: '} 
                      {content.action}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Temporal Decay Graph */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg mt-8">
        <div className="mb-6 border-b border-gray-700 pb-2">
          <h3 className="text-xl font-semibold">
            {language === 'EN' ? 'Temporal Clause Decay Analysis' : 'अस्थायी खंड क्षय विश्लेषण'}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            {language === 'EN' 
              ? 'Visualizing how clause risk diminishes over the policy tenure (e.g., Section 45 Incontestability protection activating after Year 3).'
              : 'यह कल्पना करना कि पॉलिसी अवधि के दौरान क्लॉज जोखिम कैसे कम हो जाता है (उदा., वर्ष 3 के बाद धारा 45 निर्विवाद सुरक्षा सक्रिय होना)।'}
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analysisData.riskCurve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="year" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" label={{ value: language === 'EN' ? 'Risk Probability (%)' : 'जोखिम संभावना (%)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
              <Area type="monotone" dataKey="risk" stroke="#ef4444" fillOpacity={1} fill="url(#colorRisk)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Academic Footer */}
      <footer className="mt-12 pt-6 border-t border-gray-700 text-center text-gray-500 text-sm flex flex-col gap-1">
        <p>©Stochastic Linguistic Arbitrage Engine (SLAE). All Rights Reserved.</p>
        <p>Developed by: <strong>Snehal Jain</strong> | MBA Tech (MBA in Computer Engineering and Technology Management) | SVKM's NMIMS Indore</p>
        
        <p>Contact: snehal.jain149@nmims.in</p>
      </footer>

    </div>
  );
}