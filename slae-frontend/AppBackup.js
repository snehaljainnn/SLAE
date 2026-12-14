import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { UploadCloud, AlertTriangle, ShieldCheck, Info, BookOpen } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('upload');
  const [loadingTextKey, setLoadingTextKey] = useState('');
  const [analysisData, setAnalysisData] = useState(null);
  
  const { t } = useTranslation();
  const language = i18n.language || 'EN';

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setView('loading');
    setLoadingTextKey('dashboard.loadingDecompile');

    const formData = new FormData();
    formData.append('policyDocument', file);

    setLoadingTextKey('dashboard.loadingMonteCarlo');
    
    fetch('http://localhost:8080/api/analyze', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.error || !data.threats) {
          console.error("AI Error Payload:", data);
          setView('upload');
          alert(`Analysis Failed: ${data.error || "The AI generated an invalid JSON structure. Check the backend terminal."}`);
        } else {
          setAnalysisData(data);
          setView('dashboard');
        }
      })
      .catch(error => {
        console.error("Upload failed:", error);
        setView('upload');
        alert("Failed to connect to the AI backend. Check your terminal.");
      });
  };

  const LanguageToggle = () => (
    <div className="flex items-center gap-3 bg-gray-800 p-2 rounded-lg border border-gray-700 shadow-lg">
      <span className={`text-sm font-bold ${language === 'EN' ? 'text-blue-400' : 'text-gray-500'}`}>EN</span>
      <button 
        onClick={() => {
          const newLang = language === 'EN' ? 'HI' : 'EN';
          i18n.changeLanguage(newLang);
        }}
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
        
        <label className="border-2 border-dashed border-gray-500 p-20 rounded-xl cursor-pointer hover:border-blue-400 transition-colors flex flex-col items-center">
          <UploadCloud size={64} className="text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {t('dashboard.uploadTitle')}
          </h2>
          <p className="text-gray-500">
            {t('dashboard.uploadSubtitle')}
          </p>
          <input 
            type="file" 
            className="hidden" 
            accept="application/pdf" 
            onChange={handleFileUpload} 
          />
        </label>
      </div>
    );
  }

  if (view === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-mono text-blue-400">{t(loadingTextKey)}</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-8 border-b border-gray-700 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-blue-400">{t('dashboard.title')}</h1>
          <p className="text-gray-400">{t('dashboard.subtitle')}</p>
        </div>
        <LanguageToggle />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="bg-gray-800 p-6 rounded-xl col-span-1 flex flex-col items-center border border-gray-700 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 w-full text-left">
            {t('dashboard.tevTitle')}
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
                ? `Your expected coverage is reduced by ${100 - analysisData.tevScore}% due to conditional clauses.`
                : `सशर्त खंडों के कारण आपके अपेक्षित कवरेज में ${100 - analysisData.tevScore}% की कमी आई है।`}
            </p>
            <p className="text-gray-400 text-xs text-justify">
              <span className="font-bold text-gray-300">
                {language === 'EN' ? 'What does this mean? ' : 'इसका क्या मतलब है? '}
              </span> 
              {language === 'EN'
                ? `For example, if you are paying premiums for a ₹100,00,000 payout, our ${100 - analysisData.tevScore}% hidden risk penalty deduction reduces your actual expected benefit to just ₹${analysisData.tevScore},00,000.`
                : `उदाहरण के लिए, यदि आप ₹100,00,000 के भुगतान के लिए प्रीमियम दे रहे हैं, तो हमारी ${100 - analysisData.tevScore}% छिपी हुई जोखिम कटौती आपके वास्तविक अपेक्षित लाभ को घटाकर केवल ₹${analysisData.tevScore},00,000 कर देती है।`}
            </p>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl col-span-1 lg:col-span-2 border border-gray-700 shadow-lg">
          <h3 className="text-xl font-semibold mb-6 border-b border-gray-700 pb-2">
            {t('dashboard.vulnTitle')}
          </h3>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {analysisData.threats.map((threat) => {
              const content = threat[language] || threat['EN'];
              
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
                        {t('dashboard.laymanTranslation')}
                      </span> 
                      {content.laymanTranslation}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center gap-3 text-yellow-400 bg-yellow-900/10 p-3 rounded-md border border-yellow-700/30">
                    <ShieldCheck size={20} className="flex-shrink-0" />
                    <span className="font-medium text-sm">
                      {t('dashboard.actionPlan')}
                      {content.action}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg mt-8">
        <div className="mb-6 border-b border-gray-700 pb-2">
          <h3 className="text-xl font-semibold">
            {t('dashboard.graphTitle')}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            {t('dashboard.graphSubtitle')}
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
              <YAxis stroke="#9ca3af" label={{ value: t('dashboard.yAxis'), angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
              <Area type="monotone" dataKey="risk" stroke="#ef4444" fillOpacity={1} fill="url(#colorRisk)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}