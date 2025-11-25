import React, { useState } from 'react';
import { analyzeTone } from './services/geminiService';
import { AnalysisResult, INITIAL_ANALYSIS, KeywordMatch } from './types';
import ReferenceGuide from './components/ReferenceGuide';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

// Sentence templates for generating 13,500+ combinations (15x15x15 x 4 categories)
const SAMPLE_TEMPLATES = {
  Aggressive: {
    openers: [
      "ฟังนะ", "นี่มันแย่มาก", "บอกกี่ครั้งแล้ว", "ไร้สาระสิ้นดี", "คุณใช้อะไรคิด", 
      "หยุดพูดเดี๋ยวนี้", "น่าผิดหวังจริงๆ", "เสียเวลาเปล่าๆ", "นี่คุณกล้าดียังไง", "ผมไม่เข้าใจเลยจริงๆ",
      "นี่งานภาษาอะไร", "คิดได้แค่นี้เหรอ", "ผมหมดความอดทนแล้ว", "อย่าให้ผมต้องโมโห", "ใครรับผิดชอบเรื่องนี้"
    ],
    middles: [
      "งานที่ส่งมาใช้ไม่ได้เลย", "ตัวเลขพวกนี้มันผิดหมด", "คุณไม่ฟังคำสั่งผมเลย", "ปัญหาแค่นี้ก็แก้ไม่ได้", "ลูกค้าโกรธมากรู้ไหม", 
      "ทำไมถึงทำงานชุ่ยแบบนี้", "ผลงานห่วยแตกมาก", "ไม่มีความรับผิดชอบเลย", "ใครสั่งให้ทำแบบนี้", "มันเสียหายแค่ไหนรู้ไหม",
      "คุณทำงานประสาอะไร", "มันไม่ได้เรื่องเลยสักนิด", "ทำไมเข้าใจยากจัง", "สมองมีปัญหาหรือเปล่า", "ไม่คุ้มเงินเดือนเลย"
    ],
    closers: [
      "ไปทำมาใหม่เดี๋ยวนี้", "ไม่งั้นผมไล่ออกแน่", "รับผิดชอบด้วย", "อย่าให้เกิดขึ้นอีก", "ออกไปได้แล้ว", 
      "ผมต้องการคำตอบเดี๋ยวนี้", "อย่ามาแก้ตัว", "จบนะ", "ไปให้พ้นหน้าผม", "ถ้าทำไม่ได้ก็ลาออกไป",
      "อย่าให้ผมเห็นหน้าอีก", "ไปเคลียร์ตัวเองมา", "ผมให้โอกาสสุดท้าย", "อย่าหาว่าผมไม่เตือน", "รีบไปจัดการซะ"
    ]
  },
  Hesitant: {
    openers: [
      "เอ่อ...", "คือว่า...", "ขอโทษนะครับ...", "ไม่แน่ใจว่า...", "อาจจะฟังดูแปลกๆ แต่...", 
      "รบกวนหน่อยครับ...", "ถ้าไม่เป็นการรบกวน...", "คือผมคิดว่า...", "แบบว่า...", "เกรงใจจังเลยครับ...",
      "คือ... ผมไม่แน่ใจ", "ขออภัยที่ขัดจังหวะครับ", "ไม่ทราบว่าพอจะว่างไหม", "คือเรื่องมันเป็นแบบนี้...", "ผมอาจจะคิดไปเองแต่..."
    ],
    middles: [
      "ผมไม่แน่ใจว่าทำถูกไหม", "ข้อมูลตรงนี้อาจจะคลาดเคลื่อน", "ผมอาจจะเข้าใจผิดเอง", "มันดูเหมือนจะมีปัญหาเล็กน้อย", "ผมยังไม่ได้ตัดสินใจ", 
      "ขอเวลาอีกหน่อยได้ไหม", "ไม่รู้ว่าคุณจะโอเคไหม", "ผมกลัวว่าจะทำพลาด", "มันอาจจะไม่ดีพอ", "ผมไม่กล้ารับปาก",
      "ผมยังไม่ค่อยมั่นใจเท่าไหร่", "มันอาจจะดูวุ่นวายหน่อย", "ผมเกรงว่าจะทำไม่ได้", "ผมกลัวว่าจะกระทบงานอื่น", "ไม่รู้ว่าผมคิดมากไปไหม"
    ],
    closers: [
      "ช่วยดูให้หน่อยได้ไหมครับ", "ถ้าคุณสะดวกนะครับ", "ขอโทษที่ทำให้วุ่นวาย", "แล้วแต่คุณจะพิจารณา", "ผมจะลองพยายามดูครับ", 
      "อย่าโกรธผมนะ", "แนะนำด้วยครับ", "หวังว่าจะเข้าใจนะครับ", "รบกวนด้วยนะครับ", "ขอบคุณมากครับที่รับฟัง",
      "ผิดถูกยังไงขออภัยด้วย", "รบกวนช่วยชี้แนะด้วยครับ", "ถ้าไม่ดีบอกได้เลยนะครับ", "ขอบคุณที่สละเวลาครับ", "จะลองดูอีกทีครับ"
    ]
  },
  PassiveAggressive: {
    openers: [
      "ก็ดีนะ...", "ถ้าคุณคิดว่าดีแล้ว...", "อ๋อ เหรอครับ...", "ก็ตามใจ...", "ไม่เป็นไรครับ...", 
      "ขอบคุณที่บอกนะครับ...", "เก่งจังเลยนะ...", "หวังดีนะเนี่ย...", "เอาที่สบายใจ...", "น่าสนใจดีนิ...",
      "ก็แล้วแต่นะ...", "อืม ก็คงงั้นมั้ง...", "แหม ขยันจังนะ...", "ก็ไม่ได้ว่าอะไร...", "ตามสบายเลยครับ..."
    ],
    middles: [
      "แต่คนอื่นเขาไม่ทำกันแบบนี้", "ถ้าเป็นผมคงไม่ทำแบบนั้น", "หวังว่าผลลัพธ์จะออกมาดีนะ", "คงภูมิใจมากสินะ", "งานยุ่งมากเหรอครับถึงทำมาแค่นี้", 
      "คิดได้แค่นี้ก็ดีแล้ว", "ผมคงไม่กล้าแนะนำอะไรหรอก", "คุณคงรู้ดีที่สุดอยู่แล้ว", "เห็นว่ามั่นใจมากก็เลยไม่อยากขัด", "นึกว่าจะทำได้ดีกว่านี้",
      "คงยากไปสำหรับคุณ", "ก็เห็นพยายามแล้วนี่", "คงทำเต็มที่แล้วสินะ", "ไม่อยากจะเชื่อว่าจะเลือกทางนี้", "ปกติเขาไม่ทำกันหรอก"
    ],
    closers: [
      "แล้วแต่บุญแต่กรรมละกัน", "ขอให้โชคดีก็แล้วกัน", "เชิญตามสบาย", "ผมคงพูดอะไรไม่ได้", "ก็แล้วแต่จะโปรด", 
      "เดี๋ยวผลงานก็ฟ้องเอง", "ไม่ต้องห่วงผมหรอก", "ตามนั้นละกัน", "ไม่อยากจะยุ่ง", "ช่างมันเถอะ",
      "เดี๋ยวก็รู้เอง", "ตามใจชอบเลย", "ผมไม่เกี่ยวด้วยนะ", "ขอให้โชคเข้าข้างละกัน", "ยินดีด้วยล่วงหน้าเลย"
    ]
  },
  Professional: {
    openers: [
      "จากที่ได้ตรวจสอบ...", "ผมขออนุญาตเรียนแจ้งว่า...", "ในมุมมองของผม...", "ขอบคุณสำหรับข้อมูลครับ...", "เพื่อให้งานเดินหน้าต่อไปได้...", 
      "ผมเข้าใจประเด็นของคุณ...", "เป้าหมายของเราคือ...", "ขอเสนอความคิดเห็นนะครับ...", "จากการวิเคราะห์เบื้องต้น...", "เรามาหาทางออกร่วมกัน...",
      "ขออนุญาตนำเสนอ...", "ตามที่ได้ตกลงกัน...", "ผมขอแชร์มุมมอง...", "จากข้อมูลที่มีอยู่...", "เพื่อความชัดเจน..."
    ],
    middles: [
      "เราควรปรับแผนงานเล็กน้อยเพื่อให้ตรงเป้า", "ข้อมูลส่วนนี้ยังต้องการการยืนยันเพิ่มเติม", "ผมคิดว่าเรามีทางเลือกที่ดีกว่านี้", "เราจำเป็นต้องกำหนดขอบเขตให้ชัดเจน", "ผมมั่นใจว่าเราสามารถแก้ไขได้", 
      "เราควรพิจารณาผลกระทบในระยะยาว", "ผมอยากให้เราโฟกัสที่ทางแก้ปัญหา", "ทีมของเราพร้อมสนับสนุนเต็มที่", "เรามีข้อจำกัดเรื่องเวลาเล็กน้อย", "แผนนี้ดูเป็นไปได้จริงและสมเหตุสมผล",
      "เราสามารถปรับปรุงกระบวนการได้", "ผลลัพธ์น่าจะเป็นที่น่าพอใจ", "เราควรหารือรายละเอียดเพิ่มเติม", "แนวทางนี้มีศักยภาพสูง", "เราต้องร่วมมือกันแก้จุดนี้"
    ],
    closers: [
      "รบกวนพิจารณาด้วยครับ", "เรามาสรุปแผนกันเลยไหมครับ", "แจ้งผลให้ทราบภายในวันนี้นะครับ", "ขอบคุณที่ให้ความร่วมมือครับ", "เราจะเริ่มดำเนินการทันที", 
      "หวังว่าจะได้ร่วมงานกันครับ", "ยินดีรับฟังข้อเสนอแนะเพิ่มเติมครับ", "เราจะทำให้ดีที่สุดครับ", "ขอทราบความเห็นของคุณด้วยครับ", "สะดวกนัดคุยรายละเอียดไหมครับ",
      "ขอบคุณสำหรับความเข้าใจครับ", "เราจะติดตามผลอย่างใกล้ชิด", "รบกวนยืนยันกลับด้วยครับ", "หวังว่าจะเป็นประโยชน์ครับ", "ขอบคุณครับ"
    ]
  }
};

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const data = await analyzeTone(inputText);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePasteSample = () => {
    // Randomly select a category
    const categories = ['Aggressive', 'Hesitant', 'PassiveAggressive', 'Professional'];
    const selectedCategory = categories[Math.floor(Math.random() * categories.length)];
    const templates = SAMPLE_TEMPLATES[selectedCategory as keyof typeof SAMPLE_TEMPLATES];

    // Randomly select parts to form a unique sentence
    const opener = templates.openers[Math.floor(Math.random() * templates.openers.length)];
    const middle = templates.middles[Math.floor(Math.random() * templates.middles.length)];
    const closer = templates.closers[Math.floor(Math.random() * templates.closers.length)];

    setInputText(`${opener} ${middle} ${closer}`);
  };

  const renderRadarChart = (data: AnalysisResult) => {
    const chartData = [
      { subject: 'ความก้าวร้าว', A: data.metrics.aggressionScore, fullMark: 100 },
      { subject: 'ความมั่นใจ', A: data.metrics.confidenceScore, fullMark: 100 },
      { subject: 'ความเข้าใจ', A: data.metrics.empathyScore, fullMark: 100 },
      { subject: 'ความลังเล', A: data.metrics.hesitationScore, fullMark: 100 },
    ];

    return (
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="#475569" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'Sarabun' }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Tone"
              dataKey="A"
              stroke="#06b6d4"
              strokeWidth={3}
              fill="#06b6d4"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const getScoreColor = (score: number, type: 'danger' | 'warning' | 'success') => {
    if (type === 'danger') return score > 50 ? 'text-red-500' : 'text-gray-400';
    if (type === 'warning') return score > 50 ? 'text-yellow-500' : 'text-gray-400';
    return score > 50 ? 'text-emerald-500' : 'text-gray-400';
  };

  // Helper to translate categories for display
  const getCategoryLabel = (category: string) => {
    switch(category) {
      case 'Aggressive': return 'ก้าวร้าว';
      case 'Hesitant': return 'ลังเล/ไม่มั่นใจ';
      case 'Neutral': return 'เป็นกลาง';
      case 'Positive': return 'เชิงบวก';
      default: return category;
    }
  };

  return (
    <div className="min-h-screen bg-nexus-900 text-gray-200 p-4 md:p-8 font-sans selection:bg-nexus-accent selection:text-nexus-900">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center border-b border-nexus-700 pb-6">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
              คือลือเบิ้มๆ
            </h1>
            <p className="text-nexus-accent/80 text-sm tracking-widest uppercase">ระบบวิเคราะห์น้ำเสียงและภาษา (Tone & Language Analyzer)</p>
          </div>
          <div className="mt-4 md:mt-0 px-4 py-2 bg-nexus-800 rounded-full border border-nexus-700 text-xs text-gray-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            ระบบพร้อมใช้งาน (System Online)
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-nexus-800 rounded-xl p-6 border border-nexus-700 shadow-lg h-full flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-white">บทสนทนา (Input Script)</h2>
                <button 
                  onClick={handlePasteSample}
                  className="text-xs text-nexus-accent hover:text-cyan-300 transition-colors bg-nexus-900 px-3 py-1 rounded border border-nexus-700 flex items-center gap-1 group"
                >
                  <span>สุ่มข้อความใหม่ (13,000+ แบบ)</span>
                  <svg className="w-3 h-3 group-hover:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                </button>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="วางบทสนทนา หรือพิมพ์ข้อความที่ต้องการตรวจสอบความก้าวร้าวหรือความลังเลที่นี่..."
                className="w-full flex-grow h-64 lg:h-96 bg-nexus-900 border border-nexus-700 rounded-lg p-4 text-white focus:outline-none focus:ring-2 focus:ring-nexus-accent resize-none placeholder-gray-600"
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !inputText}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2
                    ${isAnalyzing || !inputText 
                      ? 'bg-nexus-700 text-gray-500 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-900/20'
                    }`}
                >
                  {isAnalyzing ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      กำลังวิเคราะห์...
                    </>
                  ) : (
                    'วิเคราะห์น้ำเสียง (Analyze)'
                  )}
                </button>
              </div>
              {error && (
                <div className="mt-4 p-3 bg-red-900/30 border border-red-800 text-red-300 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 space-y-6">
            {!result ? (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-nexus-800/50 rounded-xl border border-nexus-700 border-dashed text-gray-500">
                <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p>รอรับข้อความเพื่อวิเคราะห์... (Waiting for analysis)</p>
              </div>
            ) : (
              <>
                {/* Top Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-nexus-800 p-4 rounded-xl border border-nexus-700">
                    <p className="text-gray-400 text-xs uppercase mb-1">ความก้าวร้าว (Aggression)</p>
                    <div className={`text-2xl font-bold ${getScoreColor(result.metrics.aggressionScore, 'danger')}`}>
                      {result.metrics.aggressionScore}%
                    </div>
                  </div>
                  <div className="bg-nexus-800 p-4 rounded-xl border border-nexus-700">
                    <p className="text-gray-400 text-xs uppercase mb-1">ความลังเล (Hesitation)</p>
                    <div className={`text-2xl font-bold ${getScoreColor(result.metrics.hesitationScore, 'warning')}`}>
                      {result.metrics.hesitationScore}%
                    </div>
                  </div>
                  <div className="bg-nexus-800 p-4 rounded-xl border border-nexus-700">
                    <p className="text-gray-400 text-xs uppercase mb-1">ความมั่นใจ (Confidence)</p>
                    <div className="text-2xl font-bold text-white">
                      {result.metrics.confidenceScore}%
                    </div>
                  </div>
                  <div className="bg-nexus-800 p-4 rounded-xl border border-nexus-700">
                    <p className="text-gray-400 text-xs uppercase mb-1">ความเห็นอกเห็นใจ (Empathy)</p>
                    <div className="text-2xl font-bold text-white">
                      {result.metrics.empathyScore}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Chart */}
                  <div className="bg-nexus-800 p-4 rounded-xl border border-nexus-700 flex flex-col items-center justify-center">
                    <h3 className="text-sm font-semibold text-gray-300 w-full mb-2">สมดุลของน้ำเสียง (Tone Balance)</h3>
                    {renderRadarChart(result)}
                  </div>

                  {/* Overall Feedback */}
                  <div className="bg-nexus-800 p-6 rounded-xl border border-nexus-700">
                    <h3 className="text-sm font-semibold text-nexus-accent mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      ผลการวิเคราะห์เชิงกลยุทธ์ (Strategic Analysis)
                    </h3>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {result.overallFeedback}
                    </p>
                  </div>
                </div>

                {/* Detected Keywords Table */}
                <div className="bg-nexus-800 rounded-xl border border-nexus-700 overflow-hidden">
                  <div className="p-4 border-b border-nexus-700 bg-nexus-900/50">
                    <h3 className="font-semibold text-white">คำ/วลีที่มีความเสี่ยง (Detected Risk Keywords)</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-gray-400 uppercase bg-nexus-900/30">
                        <tr>
                          <th className="px-4 py-3">คำ/วลี (Phrase)</th>
                          <th className="px-4 py-3">หมวดหมู่ (Category)</th>
                          <th className="px-4 py-3">ความเสี่ยง (Risk)</th>
                          <th className="px-4 py-3">คำแนะนำ (Recommendation)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-nexus-700">
                        {result.keywords.length > 0 ? (
                          result.keywords.map((k, idx) => (
                            <tr key={idx} className="hover:bg-nexus-700/50">
                              <td className="px-4 py-3 font-medium text-white">"{k.phrase}"</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs border ${
                                  k.category === 'Aggressive' ? 'bg-red-900/30 text-red-400 border-red-900' :
                                  k.category === 'Hesitant' ? 'bg-yellow-900/30 text-yellow-400 border-yellow-900' :
                                  'bg-gray-800 text-gray-300 border-gray-700'
                                }`}>
                                  {getCategoryLabel(k.category)}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full rounded-full ${k.score >= 7 ? 'bg-red-500' : k.score >= 4 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                                      style={{ width: `${k.score * 10}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-400">{k.score}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-gray-300">{k.suggestion}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                              ไม่พบคำที่มีความเสี่ยงสูง (No significant risk keywords detected)
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Improved Version */}
                <div className="bg-gradient-to-br from-nexus-800 to-nexus-900 rounded-xl border border-nexus-700 p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                      <svg className="w-24 h-24 text-nexus-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 16h2v2h-2zm0-6h2v4h-2z"/></svg>
                   </div>
                   <h3 className="font-semibold text-nexus-accent mb-3 relative z-10">ตัวอย่างประโยคที่ปรับปรุงแล้ว (Suggested Improvement)</h3>
                   <div className="bg-black/30 p-4 rounded-lg border border-nexus-700/50 text-gray-200 relative z-10 italic">
                      "{result.improvedVersion}"
                   </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Reference Guide Section (The static table requested by user) */}
        <ReferenceGuide />

      </div>
    </div>
  );
};

export default App;