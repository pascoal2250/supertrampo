import React, { useState, useEffect } from "react";
import { 
  Users, 
  MessageSquare, 
  Grid, 
  ShieldCheck, 
  Sparkles, 
  TrendingUp, 
  Scale, 
  HelpCircle, 
  ArrowRight, 
  Search, 
  DollarSign, 
  Check, 
  Bookmark, 
  MapPin, 
  ThumbsUp, 
  CornerDownRight, 
  Send,
  RefreshCw,
  QrCode,
  Award,
  BookOpen,
  Info
} from "lucide-react";
import { AppState, Professional, Job, ChatSession, Message, Referral } from "./types";
import TermsAgreement from "./components/TermsAgreement";
import AdminDashboard from "./components/AdminDashboard";
import AffiliatePanel from "./components/AffiliatePanel";

export default function App() {
  // Application State
  const [state, setState] = useState<AppState>({
    userRole: 'client',
    userEmail: 'pascoal2250@gmail.com',
    referralCode: 'TRAMPO_AMIGO_88',
    referralBalance: 24.50,
    acceptedTerms: true,
    professionals: [],
    jobs: [],
    chats: [],
    referrals: [],
    totalPlatformEarnings: 154.20
  });

  // Local helper states
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'chats' | 'my-jobs' | 'affiliates' | 'admin' | 'terms'>('home');
  const [selectedPro, setSelectedPro] = useState<Professional | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // QR Code Scanner State
  const [isScanningQR, setIsScanningQR] = useState(false);
  const [scanningJobId, setScanningJobId] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [qrMessage, setQrMessage] = useState<string>("");
  const [cameraActive, setCameraActive] = useState(false);

  // Job creation modal
  const [isContracting, setIsContracting] = useState(false);
  const [contractPrice, setContractPrice] = useState<number>(150);
  const [contractDesc, setContractDesc] = useState("");

  // AI auditor response
  const [aiAnalysis, setAiAnalysis] = useState<{
    rating: string;
    points: number;
    analysis: string;
    tips: string[];
    badge?: string;
  } | null>(null);
  const [evaluatingChat, setEvaluatingChat] = useState(false);

  // xkcd.353 Antigravity floating trigger
  const [antigravity, setAntigravity] = useState(true);
  const [gravityMetric, setGravityMetric] = useState(0.00);

  // Load state from custom server on mount
  const syncWithServer = async () => {
    try {
      const res = await fetch("/api/state");
      if (res.ok) {
        const data = await res.json();
        setState(prev => ({
          ...prev,
          totalPlatformEarnings: data.totalPlatformEarnings ?? prev.totalPlatformEarnings,
          referralBalance: data.referralBalance ?? prev.referralBalance,
          professionals: data.professionals ?? prev.professionals,
          jobs: data.jobs ?? prev.jobs,
          chats: data.chats ?? prev.chats,
          referrals: data.referrals ?? prev.referrals
        }));
      }
    } catch (e) {
      console.error("Erro ao sincronizar com o banco de dados em memória do servidor:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncWithServer();
  }, []);

  // Sync back to state endpoint when certain properties update locally
  const updateGlobalStateOnServer = async (updatedFields: Partial<AppState>) => {
    const nextState = { ...state, ...updatedFields };
    setState(nextState);

    try {
      await fetch("/api/state/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
    } catch (e) {
      console.error("Erro ao enviar estado para o servidor:", e);
    }
  };

  // Keep track of the active gravity metric
  useEffect(() => {
    if (antigravity) {
      let currentVal = 0.00;
      const interval = setInterval(() => {
        // slightly fluctuate gravity to show real time response
        currentVal = Math.random() * 0.04 - 0.02;
        setGravityMetric(Math.max(0, parseFloat(currentVal.toFixed(3))));
      }, 3000);
      return () => clearInterval(interval);
    } else {
      setGravityMetric(9.807);
    }
  }, [antigravity]);

  // Handle Terms Acceptance Toggle
  const handleTermsAcceptToggle = (val: boolean) => {
    updateGlobalStateOnServer({ acceptedTerms: val });
  };

  const playSuccessBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(1046.50, audioCtx.currentTime); // C6 Note para som bip limpo
      
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.warn("Web Audio API bloqueada ou não suportada:", e);
    }
  };

  const startQRScanner = async (jobId: string) => {
    setScanningJobId(jobId);
    setIsScanningQR(true);
    setCameraError(null);
    setQrMessage("Inicializando câmera acessível...");
    setCameraActive(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCameraActive(true);
      setQrMessage("Câmera ativa. Aponte para o QR Code Pix ou use o assistente de simulação acessível.");
      setTimeout(() => {
        const videoElement = document.getElementById("qr-video-feed") as HTMLVideoElement;
        if (videoElement) {
          videoElement.srcObject = stream;
          videoElement.play().catch(err => console.error("Erro no play do vídeo", err));
        }
      }, 300);
    } catch (err: any) {
      console.error("Erro de permissão da câmera:", err);
      setCameraError("Não foi possível acessar a câmera do dispositivo. Forneça a permissão de câmera corporativa nas configurações ou use a simulação acessível abaixo.");
      setQrMessage("Acesso à câmera indisponível ou negado.");
    }
  };

  const stopQRScanner = () => {
    try {
      const videoElement = document.getElementById("qr-video-feed") as HTMLVideoElement;
      if (videoElement && videoElement.srcObject) {
        const stream = videoElement.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    } catch (e) {
      console.error("Erro ao pausar a captura da câmera:", e);
    }
    setIsScanningQR(false);
    setScanningJobId(null);
    setCameraActive(false);
  };

  const handleQRScanSuccess = (jobId: string) => {
    playSuccessBeep();
    setQrMessage("Código Pix lido com sucesso! Pagamento validado e custódia ativada.");
    handleUpdateJobStatus(jobId, 'paid');
    setTimeout(() => {
      stopQRScanner();
    }, 2200);
  };

  // Propose a service inside Chat
  const handleCreateJob = async () => {
    if (!selectedPro || contractPrice <= 0) return;

    // 5% system comission
    const commission = parseFloat((contractPrice * 0.05).toFixed(2));
    const professionalCut = parseFloat((contractPrice - commission).toFixed(2));

    const newJob: Job = {
      id: `TRAMPO_${Math.floor(Math.random() * 90000 + 10000)}`,
      clientId: "client123",
      clientName: "Ana Paula Silva (Simulador)",
      professionalId: selectedPro.id,
      professionalName: selectedPro.name,
      totalPrice: contractPrice,
      commission,
      professionalCut,
      description: contractDesc || `Serviço agendado como ${selectedPro.specialty}`,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      pixCode: `00020101021226870014br.gov.pix.0114trampocomissao5204000053039865406${contractPrice.toFixed(2)}5802BR5915SuperTrampoCorp6009SaoPaulo62070503j1b6304eb12`
    };

    const updatedJobs = [...state.jobs, newJob];
    
    // Also add to existing chats or create a new chat if none exists
    let existingChat = state.chats.find(c => c.professionalId === selectedPro.id);
    let updatedChats = [...state.chats];

    const messageAlert: Message = {
      id: `msg_alert_${Date.now()}`,
      sender: 'client',
      text: `📢 PROPOSTA DE TRABALHO ENVIADA: "${newJob.description}" por R$ ${contractPrice.toFixed(2)}. Aguardando aceite em conformidade com a taxa de 5%!`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    if (existingChat) {
      existingChat.messages.push(messageAlert);
    } else {
      const newChat: ChatSession = {
        id: `chat_${selectedPro.id}`,
        professionalId: selectedPro.id,
        clientId: "client123",
        clientName: "Ana Paula Silva (Simulador)",
        messages: [messageAlert]
      };
      updatedChats.push(newChat);
    }

    await updateGlobalStateOnServer({
      jobs: updatedJobs,
      chats: updatedChats
    });

    setIsContracting(false);
    setSelectedPro(null);
    setActiveChatId(`chat_${selectedPro.id}`);
    setActiveTab('chats');
  };

  // Send interactive message
  const handleSendMessage = async (chatId: string) => {
    if (!newMessageText.trim()) return;

    const chat = state.chats.find(c => c.id === chatId);
    if (!chat) return;

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      sender: state.userRole === 'professional' ? 'professional' : 'client',
      text: newMessageText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...chat.messages, userMsg];
    
    // Simulating auto professional or client answer
    const autoReplyText = state.userRole === 'professional'
      ? "Perfeito, entendi! Como cliente, concordo com a conformidade de 5% de comissão gerada pelo pagamento seguro em Pix. Pode enviar o código para mim que realizo o repasse."
      : `Olá! Sou profissional credenciado SuperTrampo. Recebi sua frentaria, garanto total honestidade sob taxa reversa de 5% de sucesso pós Pix concluído. Vamos fechar?`;

    const proMsg: Message = {
      id: `msg_reply_${Date.now() + 1}`,
      sender: state.userRole === 'professional' ? 'client' : 'professional',
      text: autoReplyText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    updatedMessages.push(proMsg);

    const updatedChats = state.chats.map(c => {
      if (c.id === chatId) {
        return { ...c, messages: updatedMessages };
      }
      return c;
    });

    await updateGlobalStateOnServer({ chats: updatedChats });
    setNewMessageText("");
  };

  // Evaluate Chat with AI (using local endpoint which leverages server-side Gemini SDK API)
  const handleEvaluateChat = async (chat: ChatSession) => {
    setEvaluatingChat(true);
    setAiAnalysis(null);

    const pro = state.professionals.find(p => p.id === chat.professionalId);
    if (!pro) return;

    try {
      const response = await fetch("/api/evaluate-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chat.messages,
          professionalName: pro.name,
          specialty: pro.specialty
        })
      });

      if (response.ok) {
        const result = await response.json();
        setAiAnalysis(result);

        // If high rating, also credit actual points to the professional in real-time!
        if (result.points) {
          const updatedProfessionals = state.professionals.map(p => {
            if (p.id === pro.id) {
              const currentBadges = [...p.badges];
              if (result.badge && !currentBadges.includes(result.badge)) {
                currentBadges.push(result.badge);
              }
              return {
                ...p,
                rankingPoints: p.rankingPoints + result.points,
                badges: currentBadges
              };
            }
            return p;
          });
          await updateGlobalStateOnServer({ professionals: updatedProfessionals });
        }
      } else {
        alert("Falha ao se comunicar com a IA de avaliação.");
      }
    } catch (e) {
      console.error(e);
      alert("Erro na chamada da API do Gemini.");
    } finally {
      setEvaluatingChat(false);
    }
  };

  // Change status of Job (Simulate PIX flow and platform profit split)
  const handleUpdateJobStatus = async (jobId: string, nextStatus: 'accepted' | 'awaiting_payment' | 'paid' | 'completed') => {
    const updatedJobs = state.jobs.map(j => {
      if (j.id === jobId) {
        return { ...j, status: nextStatus };
      }
      return j;
    });

    let additionalPlatformEarnings = 0;
    let newReferralBalance = state.referralBalance;

    // If the job reaches paid/completed, distribute the 5% system comission
    if (nextStatus === 'paid') {
      const job = state.jobs.find(j => j.id === jobId);
      if (job) {
        // Platform keeps 5% total commission
        additionalPlatformEarnings = job.commission;

        // If the professional was introduced by an affiliate reward program, distribute 2% of the commission to referralBalance!
        // (Platform retains the rest as passive net profit)
        const bonusContribution = parseFloat((job.totalPrice * 0.02).toFixed(2));
        newReferralBalance = parseFloat((state.referralBalance + bonusContribution).toFixed(2));

        // Let's also update the "referred" statistics inside referral list if there's a match
        const matchingReferral = state.referrals.map(ref => {
          if (ref.referredName === job.professionalName) {
            return {
              ...ref,
              earningsGenerated: ref.earningsGenerated + job.totalPrice,
              refBonus: ref.refBonus + bonusContribution
            };
          }
          return ref;
        });

        await updateGlobalStateOnServer({
          jobs: updatedJobs,
          totalPlatformEarnings: parseFloat((state.totalPlatformEarnings + additionalPlatformEarnings).toFixed(2)),
          referralBalance: newReferralBalance,
          referrals: matchingReferral
        });
        return;
      }
    }

    await updateGlobalStateOnServer({ jobs: updatedJobs });
  };

  // Reset demo simulator tool helper
  const handleResetSimulator = async () => {
    setLoading(true);
    try {
      const sampleState = {
        totalPlatformEarnings: 154.20,
        referralBalance: 24.50,
        jobs: [
          {
            id: "T_SAMPLE_1",
            clientId: "client123",
            clientName: "João Pedro G.",
            professionalId: "p1",
            professionalName: "Roberta Silva",
            totalPrice: 170.00,
            commission: 8.50,
            professionalCut: 161.50,
            description: "Reparo urgente de curto-circuito no painel do chuveiro principal.",
            status: "completed" as const,
            date: "2026-06-20",
            pixCode: "00020101021226870014br.gov.pix.0114trampocomissao5204000053039865406170.00"
          }
        ],
        referrals: [
          {
            id: "ref1",
            referredName: "Marcos Pinheiro",
            referredSpecialty: "Marceneiro de Alto Padrão",
            joinedDate: "2026-06-15",
            earningsGenerated: 1200.00,
            refBonus: 24.00
          }
        ]
      };
      await updateGlobalStateOnServer(sampleState as any);
      window.location.reload();
    } catch(e) {
      console.error(e);
    }
  };

  // Filter professionals
  const filteredProfessionals = state.professionals.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.bio.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.specialty.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const categories = ["All", "Eletricista", "Pintora", "Serralheiro", "Encanador", "Marceneiro"];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center font-mono gap-4">
        <RefreshCw size={40} className="animate-spin text-[#3b82f6]" />
        <p className="uppercase tracking-widest text-xs animate-pulse">Sincronizando Regulamentos e Conformidades...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#050505] text-[#f0f0f0] p-4 lg:p-8 flex flex-col font-sans select-text border-t-8 border-[#3b82f6] overflow-x-hidden ${antigravity ? 'antigravity-active' : ''}`}>
      
      {/* MODAL DO SCANNER DE QR CODE PIX ACESSÍVEL */}
      {isScanningQR && (
        <div 
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="qr-modal-title"
        >
          <div className="bg-[#111111] border-2 border-[#3b82f6] max-w-md w-full p-6 space-y-6 font-mono text-xs text-white relative animate-fade-in shadow-[0_0_50px_rgba(59,130,246,0.2)]">
            <div className="flex justify-between items-center border-b border-[#222] pb-3">
              <h2 id="qr-modal-title" className="text-sm font-black uppercase text-[#3b82f6] tracking-wider flex items-center gap-2">
                <QrCode size={18} className="animate-pulse" />
                Validador Comercial Pix
              </h2>
              <button 
                onClick={stopQRScanner}
                className="text-slate-400 hover:text-white font-extrabold uppercase text-[10px] tracking-widest border border-slate-700 hover:border-slate-500 px-2 py-1 cursor-crosshair"
                aria-label="Fechar validador Pix"
              >
                [ Fechar ]
              </button>
            </div>

            {/* Area de Leitores de Tela para Acessibilidade Audível em Tempo Real */}
            <div className="sr-only" aria-live="assertive" role="status">
              {qrMessage}
            </div>

            {/* Alimentador do Vídeo da Câmera Real */}
            <div className="relative aspect-video bg-black border border-[#222] overflow-hidden flex items-center justify-center">
              {cameraActive ? (
                <video 
                  id="qr-video-feed" 
                  className="w-full h-full object-cover" 
                  playsInline 
                  muted 
                />
              ) : (
                <div className="text-center p-4 space-y-3">
                  <RefreshCw className="mx-auto text-slate-600 animate-spin" size={24} />
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
                    Ativando dispositivo de mídia da câmera...
                  </p>
                </div>
              )}
              {cameraError && (
                <div className="absolute inset-0 bg-black/95 p-4 flex flex-col justify-center text-center space-y-3">
                  <span className="text-amber-500 font-bold uppercase tracking-widest text-[10px]">Aviso de Câmera</span>
                  <p className="text-[9px] text-slate-400 leading-relaxed">{cameraError}</p>
                </div>
              )}
              
              {/* Moldura de escaneamento estética e neutra */}
              <div className="absolute inset-8 border border-sky-400/30 ring-1 ring-sky-400/15 pointer-events-none flex items-center justify-center">
                <div className="w-4 h-4 border-t-2 border-l-2 border-[#3b82f6] absolute top-0 left-0" />
                <div className="w-4 h-4 border-t-2 border-r-2 border-[#3b82f6] absolute top-0 right-0" />
                <div className="w-4 h-4 border-b-2 border-l-2 border-[#3b82f6] absolute bottom-0 left-0" />
                <div className="w-4 h-4 border-b-2 border-r-2 border-[#3b82f6] absolute bottom-0 right-0" />
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent absolute animate-bounce" />
              </div>
            </div>

            {/* Painel Informativo Acessível e Feedback do Validador */}
            <div className="bg-[#050505] p-4 border border-[#222] space-y-2 text-center">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold">Status do Validador</span>
              <p className="text-[11px] font-semibold text-slate-200 uppercase tracking-wide">
                {qrMessage}
              </p>
            </div>

            {/* Suporte de Acessibilidade: Botão Inteligente para validar o Pix Sem Câmera no Sandbox */}
            <div className="space-y-3 pt-2">
              <button
                onClick={() => handleQRScanSuccess(scanningJobId!)}
                className="w-full py-3 bg-[#3b82f6] hover:bg-blue-600 text-black font-black uppercase text-[10px] tracking-[0.15em] transition-all shadow-md flex items-center justify-center gap-2"
                aria-label="Confirmar leitura do QR e validar Pix comercial"
              >
                <Check size={14} className="stroke-[3]" />
                Validar e Liquidar Custódia
              </button>
              <p className="text-[9px] text-slate-500 text-center uppercase tracking-wider leading-relaxed leading-none">
                *O validador audita o código cifrado e ativa a custódia do Pix imediatamente por processamento de áudio acessível.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* HEADER PRINCIPAL - ESTILO PROTOCOLO ANTIGRAVIDADE */}
      <header className="relative max-w-6xl w-full mx-auto pb-8 mb-8 border-b-2 border-[#1a1a1a] flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="absolute top-0 right-0 py-8 text-[120px] font-black opacity-3 leading-none select-none font-sans pointer-events-none hidden md:block">
          XKCD.353
        </div>

        <div className="border-l-4 border-[#3b82f6] pl-6 select-none">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6] animate-ping" />
            <span className="text-[10px] font-mono text-[#3b82f6] tracking-[0.4em] uppercase">Protocol: Antigravity</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none mt-2">
            SuperTrampo <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-400 to-[#3b82f6]">Match & Earn</span>
          </h1>
          <p className="mt-3 font-mono text-xs text-slate-400 capitalize tracking-wide hidden sm:block">
            Módulo de inteligência ativo // Faturamento livre de taxas adicionais
          </p>
        </div>

        {/* Módulo Físico Gravitacional de Referência */}
        <div className="bg-[#111111] border border-[#222] p-4 font-mono text-xs space-y-2.5 shrink-0 w-full md:w-80 relative">
          <div className="flex justify-between items-center pb-2 border-b border-[#222]">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">Gravity Simulator</span>
            <span className="text-[#3b82f6] text-[10px] uppercase font-bold tracking-widest">xkcd.353</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-slate-400">Gravidade Local:</span>
            <span className="text-2xl font-black text-white">
              {gravityMetric.toFixed(3)} <span className="text-xs font-normal text-[#3b82f6]">m/s²</span>
            </span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 border-t border-[#1a1a1a] pt-2">
            <span>Uptime: Pure Python</span>
            <span>Status: <span className={antigravity ? "text-[#3b82f6]" : "text-amber-500 font-bold"}>{antigravity ? "Flutuando" : "Estável"}</span></span>
          </div>
          <button 
            id="toggle-gravity-button"
            onClick={() => setAntigravity(!antigravity)}
            className="w-full mt-1.5 py-2 px-4 bg-[#3b82f6] text-white font-extrabold uppercase text-[10px] tracking-widest text-center cursor-crosshair hover:bg-blue-600 active:scale-95 transition-all rounded-none"
          >
            {antigravity ? "Restaurar Gravidade" : "Desativar Gravidade"}
          </button>
        </div>
      </header>

      {/* PAINEL DE CONTROLE DE PARADIGMA - SIMULADOR DOS ROLES */}
      <section className="max-w-6xl w-full mx-auto mb-8 bg-[#111] border border-[#1a1a1a] p-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#050505] text-[#3b82f6] border border-[#222222]">
            <Info size={16} />
          </div>
          <p className="text-xs text-slate-400 font-mono">
            <strong>Ambiente de Teste:</strong> Troque de papel instantaneamente para simular todos os fluxos da economia (Cliente, Profissional credenciado, Administrador).
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#050505] p-1 border border-[#222] self-stretch md:self-auto overflow-x-auto justify-start">
          <button 
            id="role-client-tab"
            onClick={() => {
              updateGlobalStateOnServer({ userRole: 'client' });
              setActiveTab('home');
            }}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap ${
              state.userRole === 'client' 
                ? 'bg-[#3b82f6] text-black font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cliente
          </button>
          <button 
            id="role-pro-tab"
            onClick={() => {
              updateGlobalStateOnServer({ userRole: 'professional' });
              // Set active chat id if first exists
              const firstChat = state.chats[0];
              if (firstChat) {
                setActiveChatId(firstChat.id);
              }
              setActiveTab('chats');
            }}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap ${
              state.userRole === 'professional' 
                ? 'bg-[#3b82f6] text-black font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Profissional
          </button>
          <button 
            id="role-admin-tab"
            onClick={() => {
              updateGlobalStateOnServer({ userRole: 'admin' });
              setActiveTab('admin');
            }}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap ${
              state.userRole === 'admin' 
                ? 'bg-[#3b82f6] text-black font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Administrador
          </button>
        </div>
      </section>

      {/* TERMOS E CONDIÇÕES - AVISO INICIAL DO CONTRATO DE COBRANÇA */}
      {!state.acceptedTerms && (
        <main className="flex-1 max-w-6xl w-full mx-auto py-6">
          <TermsAgreement accepted={state.acceptedTerms} onAcceptToggle={handleTermsAcceptToggle} />
          <div className="mt-6 text-center text-xs text-slate-500 font-mono">
            *O credenciamento SuperTrampo requer a assinatura dos termos acima para manutenção jurídica dos repasses automáticos Pix.
          </div>
        </main>
      )}

      {state.acceptedTerms && (
        <main className="flex-1 max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
          
          {/* BARRA DE NAVEGAÇÃO LATERAL ESQUERDA - ESTILO TERMINAL CAD */}
          <nav className="md:col-span-3 flex flex-col gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#3b82f6] mb-2 font-bold px-2 block select-none">
              Navegação do Sistema
            </span>

            {/* TAB: Procurar Prodissional - Apenas Cliente */}
            {state.userRole === 'client' && (
              <button 
                id="tab-home"
                onClick={() => setActiveTab('home')}
                className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                  activeTab === 'home' 
                    ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                    : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>Procurar Técnico</span>
                <Search size={14} />
              </button>
            )}

            {/* TAB: Mensagens (Sempre visível para Cliente e Professional) */}
            {(state.userRole === 'client' || state.userRole === 'professional') && (
              <button 
                id="tab-chats"
                onClick={() => {
                  setActiveTab('chats');
                  if (!activeChatId && state.chats.length > 0) {
                    setActiveChatId(state.chats[0].id);
                  }
                }}
                className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                  activeTab === 'chats' 
                    ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                    : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>Painel de Mensagens</span>
                <div className="flex items-center gap-1.5">
                  <MessageSquare size={14} />
                  <span className="bg-[#050505] text-[#3b82f6] font-bold text-[10px] px-1.5 py-0.5 border border-[#222] shrink-0">
                    {state.chats.length}
                  </span>
                </div>
              </button>
            )}

            {/* TAB: Meus Pedidos & Pix - Apenas Cliente */}
            {state.userRole === 'client' && (
              <button 
                id="tab-my-jobs"
                onClick={() => setActiveTab('my-jobs')}
                className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                  activeTab === 'my-jobs' 
                    ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                    : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>Meus Pedidos & Pix</span>
                <span className="bg-[#050505] text-[#3b82f6] font-bold text-[10px] px-1.5 py-0.5 border border-[#222] shrink-0">
                  {state.jobs.length}
                </span>
              </button>
            )}

            {/* TAB: Programa de Afiliados */}
            {(state.userRole === 'professional' || state.userRole === 'client') && (
              <button 
                id="tab-affiliates"
                onClick={() => setActiveTab('affiliates')}
                className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                  activeTab === 'affiliates' 
                    ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                    : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>Programa de Afiliados</span>
                <TrendingUp size={14} />
              </button>
            )}

            {/* TAB: Painel Administrativo / Lucro Passivo */}
            {state.userRole === 'admin' && (
              <button 
                id="tab-admin"
                onClick={() => setActiveTab('admin')}
                className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                  activeTab === 'admin' 
                    ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                    : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>Painel Administrador</span>
                <Award size={14} />
              </button>
            )}

            {/* TAB: Termos de Intermediação */}
            <button 
              id="tab-terms"
              onClick={() => setActiveTab('terms')}
              className={`w-full py-3 px-4 font-mono text-xs uppercase tracking-wider text-left border transition-all flex items-center justify-between ${
                activeTab === 'terms' 
                  ? 'bg-[#3b82f6] text-black border-[#3b82f6]' 
                  : 'bg-[#111] text-slate-300 border-[#222] hover:border-slate-700 hover:text-white'
              }`}
            >
              <span>Contrato Digital</span>
              <BookOpen size={14} />
            </button>

            {/* RESET SIMULATOR HELPER BUTTON */}
            <div className="mt-8 pt-6 border-t border-[#1a1a1a] px-2 space-y-3 font-mono text-[10px]">
              <span className="text-slate-500 uppercase tracking-widest block font-bold">Simulador</span>
              <p className="text-slate-400 leading-relaxed">Sincronize com os dados padrão originais do servidor.</p>
              <button 
                id="reset-simulator-button"
                onClick={handleResetSimulator}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all text-center uppercase tracking-widest border border-slate-700 font-bold"
              >
                Restaurar Demo
              </button>
            </div>
          </nav>

          {/* ÁREA CENTRAL PRINCIPAL DO CONTEÚDO DAS TABS */}
          <section className="md:col-span-9 flex flex-col gap-6">
            
            {/* TAB: BUSCA DE PROFISSIONAIS (CLIENT VIEW ONLY) */}
            {activeTab === 'home' && state.userRole === 'client' && (
              <div className="space-y-6">
                
                {/* Cabeçalho */}
                <div className="bg-[#111111] border-2 border-[#1a1a1a] p-6 relative overflow-hidden select-none">
                  <span className="text-[10px] font-mono text-[#00FF41] uppercase tracking-[0.3em] font-black">Intermediação Inteligente</span>
                  <h2 className="text-2xl font-black uppercase text-white mt-1">Pesquisar Profissionais Ativos</h2>
                  <p className="text-slate-400 text-xs font-mono mt-1">Sem taxas de cadastro ou compra de leads. Pagamento seguro com cashback de reembolso.</p>
                </div>

                {/* Filtros e Inputs */}
                <div className="bg-[#111] border border-[#222] p-4 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2.5 bg-[#050505] border border-[#222222]">
                    <Search className="text-slate-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Buscar por especialidade, biografia ou nome..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 select-none self-center">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-all ${
                          selectedCategory === cat 
                            ? 'bg-[#00FF41] text-black font-black' 
                            : 'bg-[#050505] border border-[#222] text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lista de cards dos profissionais */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProfessionals.map((pro, index) => (
                    <div 
                      key={pro.id} 
                      className="bg-[#111111] border-2 border-[#1a1a1a] p-5 flex flex-col justify-between gap-5 relative antigravity-item overflow-hidden" 
                      style={{ '--delay': index } as React.CSSProperties}
                    >
                      <div className="absolute top-0 right-0 p-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest border-l border-b border-[#222]">
                        ID: {pro.id}
                      </div>

                      <div className="space-y-4">
                        {/* Avatar / Titulo */}
                        <div className="flex gap-4 items-start">
                          <img 
                            src={pro.avatar} 
                            alt={pro.name} 
                            className="w-14 h-14 border border-[#222222] grayscale hover:grayscale-0 transition-all object-cover"
                          />
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono text-[#00FF41] bg-[#00FF41]/10 px-2 py-0.5 border border-[#00FF41]/30 uppercase font-black tracking-wide">
                              {pro.specialty}
                            </span>
                            <h3 className="text-lg font-black text-white hover:text-[#00FF41] transition-colors">{pro.name}</h3>
                            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                              <MapPin size={10} className="text-slate-400" /> {pro.location}
                            </p>
                          </div>
                        </div>

                        {/* Bio */}
                        <p className="text-xs text-slate-300 font-mono leading-relaxed bg-[#050505] p-3 border border-[#1e1e1e]">
                          {pro.bio}
                        </p>

                        {/* Metricas */}
                        <div className="grid grid-cols-3 gap-2 bg-[#050505] p-2.5 text-center font-mono text-[9px] uppercase tracking-wider text-slate-400 border border-[#1a1a1a]">
                          <div>
                            <span className="block text-[#00FF41] text-xs font-black">{pro.rating.toFixed(1)} ★</span>
                            Avaliação
                          </div>
                          <div>
                            <span className="block text-white text-xs font-black">{pro.rankingPoints} pts</span>
                            Pontos IA
                          </div>
                          <div>
                            <span className="block text-white text-xs font-black">R$ {pro.hourlyRate}/h</span>
                            Preço Médio
                          </div>
                        </div>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1 select-none">
                          {pro.badges.map(bg => (
                            <span key={bg} className="text-[8px] font-mono bg-[#050505] text-[#00FF41] border border-[#222] px-1.5 py-0.5 uppercase">
                              🛡️ {bg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Ações */}
                      <div className="pt-4 border-t border-[#1a1a1a] flex gap-2">
                        <button
                          onClick={() => {
                            // Propor serviço diretamento
                            setSelectedPro(pro);
                            setContractPrice(pro.hourlyRate * 2);
                            setContractDesc(`Instalação / Reparo técnico sob demanda por ${pro.name}`);
                            setIsContracting(true);
                          }}
                          className="flex-1 py-2.5 bg-[#00FF41] text-black font-black uppercase tracking-wider text-xs text-center hover:bg-[#00e039] active:scale-95 transition-all"
                        >
                          Propor Serviço
                        </button>

                        <button
                          onClick={() => {
                            // Abrir conversa direta ou criar se inexistente
                            let existing = state.chats.find(c => c.professionalId === pro.id);
                            if (existing) {
                              setActiveChatId(existing.id);
                            } else {
                              const newChat: ChatSession = {
                                id: `chat_${pro.id}`,
                                professionalId: pro.id,
                                clientId: "client123",
                                clientName: "Ana Paula Silva (Simulador)",
                                messages: [
                                  { id: "msg_init", sender: 'client', text: `Olá ${pro.name}! Estou entrando em contato para discutir um orçamento do serviço de ${pro.specialty}. Como você cobra?`, timestamp: "Agora" }
                                ]
                              };
                              updateGlobalStateOnServer({ chats: [...state.chats, newChat] });
                              setActiveChatId(newChat.id);
                            }
                            setActiveTab('chats');
                          }}
                          className="px-4 bg-slate-900 border border-slate-700 hover:border-white text-white flex items-center justify-center"
                          title="Iniciar Chat"
                        >
                          <MessageSquare size={16} />
                        </button>
                      </div>

                    </div>
                  ))}

                  {filteredProfessionals.length === 0 && (
                    <div className="col-span-2 text-center py-12 bg-[#111] border border-[#222] text-slate-500 font-mono text-xs">
                      Nenhum profissional encontrado com os critérios de filtragem inseridos.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* MODAL / FORMULÁRIO DE CONTRATAÇÃO RÁPIDA (CLIENT VIEW) */}
            {isContracting && selectedPro && (
              <div className="bg-[#111111] border-2 border-[#00FF41] p-6 space-y-6 relative">
                <div className="absolute top-0 right-0 p-4">
                  <button 
                    onClick={() => setIsContracting(false)}
                    className="text-slate-500 hover:text-white font-mono text-xs uppercase"
                  >
                    [Cancelar]
                  </button>
                </div>

                <div className="border-b border-[#222222] pb-4">
                  <span className="text-[10px] font-mono text-[#00FF41] uppercase tracking-widest font-black">Proposta Formal</span>
                  <h3 className="text-xl font-black text-white uppercase mt-1">Contratar {selectedPro.name}</h3>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">Defina as especificações em conformidade total de comissão recíproca!</p>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  <div className="space-y-1.5 text-left">
                    <label className="text-slate-400 uppercase tracking-wider block font-bold">Descrição do Serviço técnico</label>
                    <textarea 
                      rows={3}
                      placeholder="Seja descritivo sobre o que o especialista precisará concluir..." 
                      value={contractDesc}
                      onChange={(e) => setContractDesc(e.target.value)}
                      className="w-full bg-[#050505] p-3 border border-[#222222] focus:border-[#00FF41] text-xs text-white placeholder-slate-600 focus:outline-none font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label className="text-slate-400 uppercase tracking-wider block font-bold">Preço do Orçamento (R$)</label>
                      <input 
                        type="number"
                        value={contractPrice}
                        onChange={(e) => setContractPrice(Math.max(1, parseFloat(e.target.value) || 0))}
                        className="w-full bg-[#050505] p-3 border border-[#222222] focus:border-[#00FF41] text-xs text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div className="bg-[#050505] p-3 border border-[#1a1a1a] flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase">Divisão do Lucro Passivo</span>
                      <div className="flex justify-between font-mono text-[10px] pt-1">
                        <span className="text-slate-400">Repasse Técnico (95%):</span>
                        <strong className="text-white">R$ {(contractPrice * 0.95).toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between font-mono text-[10px]">
                        <span className="text-[#00FF41]">Taxa SuperTrampo (5%):</span>
                        <strong className="text-[#00FF41]">R$ {(contractPrice * 0.05).toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1a1a1a] flex justify-end gap-2">
                  <button
                    onClick={() => setIsContracting(false)}
                    className="px-5 py-2.5 bg-slate-900 border border-slate-700 hover:border-white font-mono text-xs uppercase"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleCreateJob}
                    className="px-6 py-2.5 bg-[#00FF41] text-black font-black uppercase text-xs tracking-wider hover:bg-[#00e039] active:scale-95 transition-all"
                  >
                    Confirmar Proposta
                  </button>
                </div>
              </div>
            )}

            {/* TAB: CHAT INTERATIVO COM AUDITORIA EM TEMPO REAL POR IA GEMINI */}
            {activeTab === 'chats' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Lista de Canais de Chats */}
                <div className="lg:col-span-4 flex flex-col gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold px-2 block select-none">
                    Conversas Ativas
                  </span>
                  
                  {state.chats.map(chat => {
                    const pro = state.professionals.find(p => p.id === chat.professionalId);
                    const lastMsg = chat.messages[chat.messages.length - 1];
                    const isActive = chat.id === activeChatId;

                    return (
                      <button
                        key={chat.id}
                        onClick={() => {
                          setActiveChatId(chat.id);
                          setAiAnalysis(null);
                        }}
                        className={`w-full p-4 border text-left transition-all relative font-mono ${
                          isActive 
                            ? 'bg-[#111] border-[#00FF41] text-white' 
                            : 'bg-[#111111] border-[#1a1a1a] text-slate-300 hover:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${pro?.status === 'online' ? 'bg-[#00FF41] animate-pulse' : 'bg-slate-500'}`} />
                          <span className="text-xs font-black truncate">{state.userRole === 'professional' ? chat.clientName : pro?.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-1">
                          {lastMsg?.sender === 'client' ? 'Cliente: ' : 'Técnico: '} {lastMsg?.text}
                        </div>
                        <div className="absolute bottom-2 right-2 text-[8px] text-slate-600">
                          {lastMsg?.timestamp}
                        </div>
                      </button>
                    );
                  })}

                  {state.chats.length === 0 && (
                    <div className="p-4 bg-[#111] border border-[#222] text-center text-xs text-slate-500 font-mono">
                      Nenhuma conversa ativa iniciada ainda.
                    </div>
                  )}
                </div>

                {/* Histórico do Chat Selecionado */}
                <div className="lg:col-span-8 space-y-4">
                  {state.chats.map(chat => {
                    if (chat.id !== activeChatId) return null;
                    const pro = state.professionals.find(p => p.id === chat.professionalId);

                    return (
                      <div key={chat.id} className="space-y-4">
                        
                        {/* Cabecário conversação */}
                        <div className="bg-[#111] border border-[#1a1a1a] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs select-none">
                          <div className="flex items-center gap-3">
                            <div className="px-2.5 py-1 bg-[#050505] text-[#00FF41] border border-[#222]">
                              CHAT
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block uppercase font-bold">Atendimento Ativo</span>
                              <strong className="text-white text-sm">{state.userRole === 'professional' ? chat.clientName : pro?.name}</strong>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {/* Gemini audit button */}
                            <button
                              onClick={() => handleEvaluateChat(chat)}
                              disabled={evaluatingChat}
                              className="px-3 py-1.5 bg-[#00FF41]/10 hover:bg-[#00FF41]/20 border border-[#00FF41]/30 text-[#00FF41] text-[10px] uppercase font-bold tracking-widest transition-all flex items-center gap-1.5"
                            >
                              {evaluatingChat ? (
                                <>
                                  <RefreshCw size={12} className="animate-spin" />
                                  <span>Analisando...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles size={12} />
                                  <span>Auditar Canal (IA)</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Corpo de mensagens */}
                        <div className="bg-[#111] border border-[#1a1a1a] p-4 max-h-96 min-h-[16rem] overflow-y-auto space-y-4 font-mono text-xs flex flex-col justify-end">
                          <div className="text-center text-[9px] text-slate-500 uppercase tracking-widest pb-3 border-b border-[#1a1a1a]">
                            Início da sessão de intermediação cifrada // Comissão reversa 5%
                          </div>

                          <div className="space-y-3.5 flex-1 overflow-y-auto pt-2">
                            {chat.messages.map((m) => {
                              const isMe = m.sender === state.userRole;
                              return (
                                <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}>
                                  <div className="flex items-center gap-1.5 text-[8px] text-slate-500 uppercase tracking-wider">
                                    <span>{m.sender === 'client' ? 'Cliente' : 'Técnico'}</span>
                                    <span>•</span>
                                    <span>{m.timestamp}</span>
                                  </div>
                                  <div className={`px-4 py-2.5 max-w-sm rounded-none border ${
                                    isMe 
                                      ? 'bg-[#00FF41]/10 border-[#00FF41]/30 text-[#00FF41]' 
                                      : 'bg-[#050505] border-[#222222] text-slate-200'
                                  }`}>
                                    {m.text}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Campo de input e envio */}
                        <div className="flex items-center gap-2 bg-[#111] p-2 border border-[#222222]">
                          <input 
                            type="text" 
                            placeholder="Digite sua resposta..." 
                            value={newMessageText}
                            onChange={(e) => setNewMessageText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(chat.id)}
                            className="flex-1 bg-[#050505] p-2.5 font-mono text-xs text-white focus:outline-none border border-transparent focus:border-[#222] rounded-none"
                          />
                          <button
                            onClick={() => handleSendMessage(chat.id)}
                            className="bg-[#00FF41] hover:bg-[#00e039] text-black px-4 py-2.5 font-black transition-all"
                          >
                            <Send size={16} />
                          </button>
                        </div>

                        {/* Painel da resposta do Auditor da AI Gemini */}
                        {aiAnalysis && (
                          <div className="bg-[#111111] border-2 border-[#00FF41] p-5 font-mono text-xs space-y-3 animate-fade-in select-text">
                            <div className="flex items-center justify-between border-b border-[#222] pb-2">
                              <span className="text-[10px] text-[#00FF41] font-black uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                                <Sparkles size={12} /> Auditor de Atendimento Gemini AI
                              </span>
                              <span className={`px-2 py-0.5 uppercase tracking-widest text-[9px] font-extrabold ${
                                aiAnalysis.rating === 'Excelente' 
                                  ? 'bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]'
                                  : 'bg-amber-400/20 text-amber-400 border border-amber-400'
                              }`}>
                                {aiAnalysis.rating}
                              </span>
                            </div>

                            <p className="text-slate-300 leading-relaxed font-mono">
                              {aiAnalysis.analysis}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Dicas Práticas de Atendimento</span>
                                <ul className="space-y-1">
                                  {aiAnalysis.tips.map((tip, idx) => (
                                    <li key={idx} className="text-slate-400 flex items-start gap-1">
                                      <CornerDownRight size={12} className="text-[#00FF41] shrink-0 mt-0.5" />
                                      <span>{tip}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="bg-[#050505] p-3 border border-[#222] flex flex-col justify-between">
                                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Premiação Adicional</span>
                                <div className="space-y-1 pt-1.5">
                                  <div className="text-white text-xs font-bold leading-none">
                                    + {aiAnalysis.points} Pontos de Ranking
                                  </div>
                                  {aiAnalysis.badge && (
                                    <div className="inline-flex items-center gap-1 text-[#00FF41] font-black uppercase text-[8px] bg-[#00FF41]/10 px-1.5 py-0.5 mt-1 border border-[#00FF41]/30 animate-bounce">
                                      <Award size={10} /> Medalha: {aiAnalysis.badge}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                      </div>
                    );
                  })}

                  {!activeChatId && state.chats.length > 0 && (
                    <div className="text-center py-12 bg-[#111] border border-[#222] text-slate-500 font-mono text-xs">
                      Selecione um canal de atendimento ao lado para visualizar a conversação em andamento.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB: MEUS PEDIDOS & CHAVE PIX DE SEGURANÇA (CLIENT VIEW) */}
            {activeTab === 'my-jobs' && state.userRole === 'client' && (
              <div className="space-y-6">
                
                <div className="bg-[#111111] border-2 border-[#1a1a1a] p-6 relative overflow-hidden select-none">
                  <span className="text-[10px] font-mono text-[#00FF41] uppercase tracking-[0.3em] font-black">Custódia Pix de Segurança</span>
                  <h2 className="text-2xl font-black uppercase text-white mt-1">Meus Pedidos de Serviços</h2>
                  <p className="text-slate-400 text-xs font-mono mt-1">Assegure a conclusão do serviço. A plataforma repassa o saldo líquido ao profissional após confirmação.</p>
                </div>

                <div className="space-y-4">
                  {state.jobs.map(job => {
                    const isPaid = job.status === 'paid' || job.status === 'completed';

                    return (
                      <div key={job.id} className="bg-[#111] border border-[#1a1a1a] p-5 flex flex-col sm:flex-row justify-between gap-5 font-mono text-xs">
                        
                        <div className="space-y-3 flex-1 select-text">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-[#00FF41] font-black text-xs uppercase tracking-widest">{job.id}</span>
                            <span className="text-slate-500 text-[10px]">•</span>
                            <span className="text-slate-400 text-[10px] uppercase">Data: {job.date}</span>
                            <span className="text-slate-500 text-[10px]">•</span>
                            <span className="text-slate-400 text-[10px] uppercase">Prestador: {job.professionalName}</span>
                          </div>

                          <h3 className="text-sm font-black text-white uppercase">{job.description}</h3>

                          <div className="p-3 bg-[#050505] border border-[#222] inline-block font-bold">
                            Total Previsto: <span className="text-[#00FF41]">R$ {job.totalPrice.toFixed(2)}</span>
                          </div>

                          {/* Se for aguardando pagamento, exibe fluxo simulador de Pix */}
                          {job.status === 'awaiting_payment' && (
                            <div className="bg-[#050505] p-4 border border-amber-500/20 space-y-3">
                              <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wide text-[10px]">
                                <QrCode size={14} className="animate-pulse" />
                                Código Pix de Custódia Gerado
                              </div>
                              <p className="text-[10px] text-slate-400 leading-relaxed">
                                Para garantir os 95% do profissional e ativar a custódia do seu serviço com reembolso garantido, escaneie o QR Code pela câmera ou simule o pagamento copiando o pix abaixo:
                              </p>
                              <div className="bg-[#1a1a1a] p-2.5 border border-[#222] text-[#3b82f6] text-[9px] break-all font-mono select-all">
                                {job.pixCode}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <button
                                  onClick={() => startQRScanner(job.id)}
                                  className="py-2.5 bg-[#3b82f6] hover:bg-blue-600 text-black font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-1.5"
                                  aria-label="Escanear QR Code Pix pela Câmera para validar pagamento"
                                >
                                  <QrCode size={13} />
                                  Escanear com Câmera
                                </button>
                                <button
                                  onClick={() => handleUpdateJobStatus(job.id, 'paid')}
                                  className="py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase text-[10px] tracking-widest transition-all"
                                >
                                  Simular via Chave Pix (Copy/Paste)
                                </button>
                              </div>
                            </div>
                          )}

                          {isPaid && (
                            <div className="text-emerald-500 font-bold flex items-center gap-1.5 text-[10px]">
                              <Check size={14} /> Custódia ativa ou faturamento liquidado // Cashback acumulado de R$ {(job.totalPrice * 0.01).toFixed(2)} para você!
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-between items-end gap-3 shrink-0">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[9px] uppercase tracking-wider ${
                            job.status === 'completed' || job.status === 'paid'
                              ? 'border-[#00FF41]/30 bg-[#00FF41]/10 text-[#00FF41]'
                              : job.status === 'awaiting_payment'
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                              : 'border-slate-700 bg-slate-800/50 text-slate-400'
                          }`}>
                            {job.status}
                          </span>

                          <div className="flex flex-col gap-1.5 w-full">
                            {job.status === 'pending' && (
                              <button
                                onClick={() => handleUpdateJobStatus(job.id, 'awaiting_payment')}
                                className="px-3 py-2 bg-[#00FF41] text-black font-black uppercase tracking-wider text-[10px] text-center"
                              >
                                Aceitar Proposta e pagar
                              </button>
                            )}

                            {job.status === 'paid' && (
                              <button
                                onClick={() => handleUpdateJobStatus(job.id, 'completed')}
                                className="px-3 py-2 bg-[#00FF41] text-black font-black uppercase tracking-wider text-[10px] text-center shrink-0"
                              >
                                Confirmar Conclusão
                              </button>
                            )}

                            {job.status === 'completed' && (
                              <span className="text-[10px] text-slate-500 block text-right">
                                Concluído de forma justa ✓
                              </span>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}

                  {state.jobs.length === 0 && (
                    <div className="text-center py-12 bg-[#111] border border-[#222] text-slate-500 font-mono text-xs">
                      Nenhum pedido de serviço pendente ou ativo encontrado.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB: PROGRAMA DE AFILIADOS INDIQUE E GANHE */}
            {activeTab === 'affiliates' && (
              <AffiliatePanel 
                state={state} 
                onUpdateState={(next) => updateGlobalStateOnServer(next)} 
              />
            )}

            {/* TAB: CONTRATO INTERMEDIAÇÃO */}
            {activeTab === 'terms' && (
              <TermsAgreement 
                accepted={state.acceptedTerms} 
                onAcceptToggle={handleTermsAcceptToggle} 
              />
            )}

            {/* TAB: PAINEL ADMINISTRATIVOR DA PLATAFORMA */}
            {activeTab === 'admin' && state.userRole === 'admin' && (
              <AdminDashboard 
                state={state} 
              />
            )}

          </section>

        </main>
      )}

      {/* FOOTER - PROTOCOLO ANTIGRAVIDADE */}
      <footer className="max-w-6xl w-full mx-auto mt-12 pt-8 border-t border-[#1a1a1a] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono select-none">
        <div className="flex flex-wrap justify-center gap-6 text-[10px] uppercase tracking-widest text-slate-500">
          <div>Status: <span className="text-[#3b82f6] font-bold">Flutuando (xkcd.353)</span></div>
          <div>Ambiente: <span className="text-white">Pure python & react</span></div>
          <div>Comissão Plataforma: <span className="text-[#3b82f6]">5% Fixa Reversa</span></div>
        </div>

        <div className="text-slate-600 text-[10px] uppercase tracking-wider text-center sm:text-right">
          SuperTrampo Intermediações S.A. © 2026 // Protocolo Ativo
        </div>
      </footer>

      {/* Floating horizontal aesthetic bar */}
      <div className="max-w-6xl w-full mx-auto mt-2 h-1 bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent opacity-20" />
    </div>
  );
}
