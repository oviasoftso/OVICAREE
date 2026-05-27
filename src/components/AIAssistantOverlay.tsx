import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  FileCheck,
  Package,
  Heart,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  CornerDownRight,
  ClipboardList,
  Building,
  RefreshCcw,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Prescription, Patient, Product } from '../types';

export function AIAssistantOverlay() {
  const {
    prescriptions,
    prescriptionItems,
    patients,
    products,
    branches,
    inventory,
    addNotification,
    currentBranch
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'clinical' | 'logistics'>('chat');

  // Chatbot State
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: "Hello! I am your OviCare Clinical AI Advisor. I can check prescription safety for allergens, consult on generic drug active compounds, or provide cross-branch restocking recommendations. What medical context or logistics advice can I help you analyze today?"
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const msgEndRef = useRef<HTMLDivElement>(null);

  // Clinical Evaluator State
  const [selectedRxId, setSelectedRxId] = useState('');
  const [clinicalResult, setClinicalResult] = useState<any>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Logistics Optimizer State
  const [optimizationResult, setOptimizationResult] = useState<any>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Scroll chat to bottom
  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Load first pending prescription by default if available
  useEffect(() => {
    const pendingRx = prescriptions.find(r => r.status === 'Pending' || r.status === 'Verifying');
    if (pendingRx && !selectedRxId) {
      setSelectedRxId(pendingRx.id);
    }
  }, [prescriptions]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userMsg = inputVal.trim();
    setInputVal('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMsg }]
        })
      });
      const data = await resp.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
    } catch (err) {
      addNotification('AI Service Timeout', 'Failed reaching medical advisor gateway', 'warning');
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I apologies, but the remote clinical gateway took too long to reply. Hand-verify patients manually for allergy safety."
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleRunClinicalAssessment = async () => {
    if (!selectedRxId) return;
    setIsEvaluating(true);
    setClinicalResult(null);

    const rx = prescriptions.find(r => r.id === selectedRxId);
    if (!rx) {
      setIsEvaluating(false);
      return;
    }

    const patient = patients.find(p => p.id === rx.patient_id);
    const rxItems = prescriptionItems.filter(item => item.prescription_id === rx.id);
    const selectedProd = products.find(p => p.id === rxItems[0]?.product_id);

    try {
      const resp = await fetch('/api/ai/clinical-assess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          patient,
          prescription: {
            ...rx,
            selected_product: selectedProd,
            dosage: rxItems[0]?.dosage,
            frequency: rxItems[0]?.frequency,
            quantity: rxItems[0]?.quantity_prescribed,
            duration: rxItems[0]?.duration
          },
          products
        })
      });
      const result = await resp.json();
      setClinicalResult(result);
      addNotification(
        'EHR Assessment Compiled',
        `AI checks completed: safety evaluated as ${result.riskLevel || 'Checked'}`,
        'success'
      );
    } catch (err) {
      addNotification('EHR Check Failed', 'Failed running smart clinical evaluation.', 'warning');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRunInventoryAdvisory = async () => {
    setIsOptimizing(true);
    setOptimizationResult(null);

    try {
      const resp = await fetch('/api/ai/inventory-optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          branches,
          products,
          inventory
        })
      });
      const result = await resp.json();
      setOptimizationResult(result);
      addNotification('Logistics Advice Compiled', 'Interactive restocking advisory generated.', 'success');
    } catch (err) {
      addNotification('Optimizer Error', 'Unable to reach logistics diagnostics model.', 'warning');
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <>
      {/* Floating launcher badge */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 rounded-full bg-teal-850 hover:bg-teal-700 text-white shadow-2xl flex items-center justify-center cursor-pointer transition-transform hover:scale-110 z-50 group border border-teal-700/30"
        title="Open OviCare Clinical AI Suite"
      >
        <Sparkles size={20} className="animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold text-xs whitespace-nowrap ml-0 group-hover:ml-2 tracking-wide font-sans leading-none uppercase">
          Clinical AI Suite
        </span>
      </button>

      {/* Drawer Overlay Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex justify-end font-sans">
          
          {/* Drawer Canvas */}
          <section className="w-full max-w-lg bg-white h-screen shadow-2xl flex flex-col justify-between overflow-hidden relative border-l border-slate-200">
            
            {/* Drawer Header Panel */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-teal-850 text-white select-none">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight font-display">
                    OviCare intelligent AI Suite
                  </h3>
                  <span className="text-[10px] text-teal-200 block mt-0.5 leading-none">Powered by Gemini 3.5 &bull; Real-time Clinical Decision Support</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-teal-900/50 text-teal-100/80 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Inner Advisory Navigation Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 p-2 gap-1.5 select-none">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 px-3 rounded-lg text-center font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-teal-850 text-white shadow'
                    : 'text-slate-600 hover:bg-white hover:text-slate-800'
                }`}
              >
                <Zap size={13} />
                <span>Clinical Assistant</span>
              </button>
              
              <button
                onClick={() => setActiveTab('clinical')}
                className={`flex-1 py-2 px-3 rounded-lg text-center font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'clinical'
                    ? 'bg-teal-850 text-white shadow'
                    : 'text-slate-600 hover:bg-white hover:text-slate-800'
                }`}
              >
                <FileCheck size={13} />
                <span>EHR Safety Scan</span>
              </button>

              <button
                onClick={() => setActiveTab('logistics')}
                className={`flex-1 py-2 px-3 rounded-lg text-center font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'logistics'
                    ? 'bg-teal-850 text-white shadow'
                    : 'text-slate-600 hover:bg-white hover:text-slate-800'
                }`}
              >
                <Package size={13} />
                <span>Logistics Advisor</span>
              </button>
            </div>

            {/* Tab view area */}
            <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50">
              
              {/* TAB 1: Chat assistant */}
              {activeTab === 'chat' && (
                <div className="flex flex-col h-full gap-4">
                  <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 max-h-[calc(100vh-250px)]">
                    {messages.map((m, idx) => {
                      const isAssistant = m.role === 'assistant';
                      return (
                        <div
                          key={idx}
                          className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-sm leading-relaxed ${
                              isAssistant
                                ? 'bg-white border border-slate-200 text-slate-850 rounded-tl-none font-medium'
                                : 'bg-teal-850 text-white rounded-tr-none font-semibold'
                            }`}
                          >
                            {isAssistant && (
                              <div className="text-[9px] font-extrabold uppercase tracking-widest text-[#0CA5E9] mb-1 leading-none flex items-center gap-1">
                                <Sparkles size={8} />
                                ON-DUTY AI CLINICIAN
                              </div>
                            )}
                            <div className="whitespace-pre-wrap">{m.content}</div>
                          </div>
                        </div>
                      );
                    })}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-slate-200 text-slate-500 rounded-2xl rounded-tl-none p-3 shadow-sm text-xs flex items-center gap-2 font-medium">
                          <Loader2 size={14} className="animate-spin text-teal-850" />
                          <span>Gemini is compiling medical analysis...</span>
                        </div>
                      </div>
                    )}
                    <div ref={msgEndRef} />
                  </div>

                  {/* Chat Input Field footer */}
                  <form onSubmit={handleSendMessage} className="flex gap-2 bg-white p-2 border border-slate-200 rounded-xl shadow-inner mt-auto">
                    <input
                      type="text"
                      className="flex-1 bg-transparent px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                      placeholder="Ask about active ingredient interactions (OTC / Rx)..."
                      value={inputVal}
                      onChange={e => setInputVal(e.target.value)}
                      disabled={isTyping}
                    />
                    <button
                      type="submit"
                      className="p-1.5 rounded-lg bg-teal-850 hover:bg-teal-700 text-white transition flex items-center justify-center cursor-pointer"
                      disabled={isTyping}
                    >
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: Patient Clinical EHR Safety Scan */}
              {activeTab === 'clinical' && (
                <div className="flex flex-col gap-4 h-full">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="font-extrabold text-slate-850 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                      <ClipboardList size={14} className="text-teal-800" />
                      <span>Select active patient slip</span>
                    </h4>

                    <select
                      value={selectedRxId}
                      onChange={e => {
                        setSelectedRxId(e.target.value);
                        setClinicalResult(null);
                      }}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none cursor-pointer text-xs font-semibold"
                    >
                      <option value="">Choose doctor prescription...</option>
                      {prescriptions.map(rx => {
                        const pat = patients.find(p => p.id === rx.patient_id);
                        return (
                          <option key={rx.id} value={rx.id}>
                            {rx.prescription_number} - {pat ? pat.full_name : 'Patient'} ({rx.status})
                          </option>
                        );
                      })}
                    </select>

                    <button
                      onClick={handleRunClinicalAssessment}
                      disabled={!selectedRxId || isEvaluating}
                      className="w-full mt-4 py-2.5 bg-teal-850 hover:bg-teal-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition disabled:bg-slate-300 shadow"
                    >
                      {isEvaluating ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          Checking EHR Safety...
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          Analyze Clinical Prescription Safety
                        </>
                      )}
                    </button>
                  </div>

                  {clinicalResult && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4 animate-fade-in text-xs">
                      <div className="flex justify-between items-start gap-2 pb-3 border-b border-slate-100 select-none">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold tracking-wider block">Clinical Safety Grade</span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase mt-1 ${
                            clinicalResult.riskLevel === 'Severe Risk'
                              ? 'bg-rose-50 text-rose-800 border border-rose-200'
                              : clinicalResult.riskLevel === 'Caution'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-55 text-emerald-800 border border-emerald-200'
                          }`}>
                            {clinicalResult.riskLevel === 'Severe Risk' && <AlertCircle size={10} />}
                            {clinicalResult.riskLevel === 'Caution' && <AlertTriangle size={10} />}
                            {clinicalResult.riskLevel === 'Safe' && <CheckCircle size={10} />}
                            {clinicalResult.riskLevel || 'Safe'}
                          </span>
                        </div>
                        
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-bold tracking-wider block">Dose Status</span>
                          <span className="text-slate-800 font-mono font-bold">{clinicalResult.dosageRating || 'Normal'}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Assessment Summary</span>
                        <p className="text-slate-800 font-bold leading-relaxed">{clinicalResult.summary}</p>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Allergy Sensitivity Scan</span>
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl leading-relaxed text-slate-650">
                          {clinicalResult.allergiesAnalysis}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Precautions & Counseling Guidance</span>
                        <ul className="flex flex-col gap-1.5 pl-1.5">
                          {clinicalResult.precautions?.map((prec: string, index: number) => (
                            <li key={index} className="flex gap-1.5 font-medium text-slate-650 text-[11px] leading-relaxed">
                              <span className="text-teal-800 flex-shrink-0">&bull;</span>
                              <span>{prec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {clinicalResult.alternatives && (
                        <div className="p-3 bg-teal-500/5 border border-teal-50 text-teal-950 rounded-xl leading-relaxed">
                          <strong className="block text-[10px] uppercase font-bold text-teal-850 mb-0.5">Alternatives Advisor</strong>
                          {clinicalResult.alternatives}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Restocking Logistics Advisory */}
              {activeTab === 'logistics' && (
                <div className="flex flex-col gap-4 h-full">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm select-none">
                    <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Building size={14} className="text-teal-850" />
                      <span>HQ Regional Telemetry optimization</span>
                    </h4>
                    <p className="text-[11px] text-slate-450 leading-relaxed mb-4">
                      Let Gemini analyze current satellite store stocks (CBD, Avondale, Borrowdale) compared to local safety limits to propose real-time stock balancing logistics.
                    </p>

                    <button
                      onClick={handleRunInventoryAdvisory}
                      disabled={isOptimizing}
                      className="w-full py-2.5 bg-teal-850 hover:bg-teal-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-350 shadow"
                    >
                      {isOptimizing ? (
                        <>
                          <Loader2 size={14} className="animate-spin animate-pulse" />
                          Simulating Network Telemetry...
                        </>
                      ) : (
                        <>
                          <RefreshCcw size={14} />
                          Formulate Regional Rebalancing strategy
                        </>
                      )}
                    </button>
                  </div>

                  {optimizationResult && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4 animate-fade-in text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Corporate Strategy Summary</span>
                        <p className="font-bold text-slate-800 leading-relaxed">{optimizationResult.strategy}</p>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2 font-display">Targeted Inter-Branch Transfers</span>
                        <div className="flex flex-col gap-3">
                          {optimizationResult.recommendations?.map((rec: any, index: number) => (
                            <div key={index} className="p-3.5 border border-slate-100 hover:border-teal-700/20 bg-slate-50/50 rounded-xl shadow-sm flex flex-col gap-1.5">
                              <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wide text-teal-850">
                                <span className="flex items-center gap-1">
                                  {rec.fromBranch}
                                  <CornerDownRight size={10} className="text-[#0CA5E9]" />
                                  {rec.toBranch}
                                </span>
                                
                                <span className="bg-teal-50 px-2 py-0.5 rounded border border-teal-100 font-mono text-[11px]">
                                  {rec.qty} packs
                                </span>
                              </div>

                              <strong className="text-slate-800 text-xs mt-1 block font-sans">{rec.productName}</strong>
                              <p className="text-[11px] text-slate-450 leading-relaxed font-sans">{rec.reason}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Rebalancing Benefits Outlook</span>
                        <div className="p-3 bg-teal-500/5 text-teal-950 rounded-xl leading-relaxed">
                          {optimizationResult.outlookSummary}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          </section>

        </div>
      )}
    </>
  );
}
