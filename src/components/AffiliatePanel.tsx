import React, { useState } from "react";
import { AppState, Referral } from "../types";
import { 
  Users, 
  Gift, 
  Copy, 
  Check, 
  Share2, 
  ArrowUpRight, 
  Sparkles 
} from "lucide-react";

interface AffiliatePanelProps {
  state: AppState;
  onUpdateState: (newState: Partial<AppState>) => void;
}

export default function AffiliatePanel({ state, onUpdateState }: AffiliatePanelProps) {
  const [copied, setCopied] = useState(false);
  const [newRefName, setNewRefName] = useState("");
  const [newRefSpecialty, setNewRefSpecialty] = useState("Pintora de Interiores & Decoradora");

  const referralLink = `https://suatrampo.web.app/join?ref=${state.referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate a new professional joining through the referral code
  const simulateNewReferral = () => {
    if (!newRefName.trim()) return;

    const newReferral: Referral = {
      id: `ref_${Date.now()}`,
      referredName: newRefName,
      referredSpecialty: newRefSpecialty,
      joinedDate: new Date().toISOString().split('T')[0],
      earningsGenerated: 0,
      refBonus: 0
    };

    // Also add to global professionals list so the user has more services to simulate!
    const newPro = {
      id: `p_new_${Date.now()}`,
      name: newRefName,
      specialty: newRefSpecialty,
      bio: `Profissional especializado(a) convidado(a) via programa de indicação de parceiros. Qualidade premium garantida com comissão reversa de 5% por Pix.`,
      location: "Bairro Central, São Paulo - SP",
      rating: 4.8,
      rankingPoints: 150,
      hourlyRate: 90,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      status: "online" as const,
      badges: ["Novo Credenciado"]
    };

    const updatedReferrals = [...state.referrals, newReferral];
    const updatedPros = [...state.professionals, newPro];

    onUpdateState({
      referrals: updatedReferrals,
      professionals: updatedPros
    });

    setNewRefName("");
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto" role="region" aria-label="Painel de Afiliados">
      {/* Banner Promocional do Programa de Afiliados */}
      <div className="bg-[#111111] rounded-none p-6 md:p-8 text-white relative overflow-hidden border-2 border-[#1a1a1a] shadow-xl">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#3b82f6]/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#3b82f6]/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/30 rounded-none text-xs font-mono uppercase tracking-wider">
              <Gift size={12} /> Campanha Indique & Ganhe Recorrente
            </span>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-tight font-sans">
              Apenas os parceiros do SuperTrampo ganham <span className="text-[#3b82f6]">2% de bônus vitalício</span> sobre cada venda concluída por seus indicados!
            </h2>
            <p className="text-slate-400 text-xs font-mono max-w-xl">
              Ajude a expandir a nossa comunidade livre de taxas fantasmas e abusivas de compra de leads.
              Indique eletricistas, pintores, encanadores ou técnicos e lucre de forma passiva vitaliciamente.
            </p>
          </div>
          
          <div className="bg-[#050505] rounded-none p-6 border border-[#222] text-center space-y-3 font-mono">
            <p className="text-[10px] text-[#3b82f6] uppercase tracking-widest font-bold">Saldo Disponível de Indicação</p>
            <h3 className="text-3xl font-black text-[#3b82f6] flex items-center justify-center gap-1 font-sans">
              R$ {state.referralBalance.toFixed(2)}
            </h3>
            <button 
              onClick={() => {
                if (state.referralBalance > 0) {
                  alert(`Transferência de R$ ${state.referralBalance.toFixed(2)} solicitada via Pix para sua conta registrada!`);
                  onUpdateState({ referralBalance: 0 });
                }
              }}
              disabled={state.referralBalance === 0}
              className={`w-full py-2.5 rounded-none font-bold text-xs uppercase tracking-widest transition-all ${
                state.referralBalance > 0 
                  ? 'bg-[#3b82f6] text-black hover:bg-blue-600 font-black cursor-crosshair' 
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
              }`}
            >
              Transferir para meu Pix
            </button>
          </div>
        </div>
      </div>

      {/* Caixa de Compartilhamento Código e Link */}
      <div className="bg-[#111111] rounded-none border border-[#1a1a1a] p-6 shadow-sm">
        <h2 className="text-lg font-black uppercase tracking-tight text-white mb-4">Compartilhe o seu Link Único de Afiliado</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2 px-4 py-3 bg-[#050505] border border-[#222222] rounded-none text-[#3b82f6] text-xs font-mono overflow-x-auto whitespace-nowrap">
            <span>{referralLink}</span>
          </div>
          <button 
            onClick={copyToClipboard}
            className="px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 font-black text-black rounded-none text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm shrink-0"
            aria-label="Copiar link de afiliado"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copiado!' : 'Copiar Link'}
          </button>
        </div>
        <p className="text-[10px] font-mono text-slate-400 mt-2">
          Código cadastral padrão para inclusão direta em formulários: <strong className="font-mono text-[#3b82f6]">{state.referralCode}</strong>
        </p>
      </div>

      {/* Simulador de Indicação Rápida */}
      <div className="bg-[#1a1a1a]/40 rounded-none border border-[#222222] p-6">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="space-y-2 lg:max-w-md font-mono">
            <h3 className="font-black uppercase text-sm text-[#3b82f6] flex items-center gap-2">
              <Sparkles size={18} />
              Simulador de Convidado de Sucesso
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Digite abaixo o nome de algum profissional para simular o cadastro imediato usando o seu link de afiliado. Ele fará parte da listagem de busca na aba de clientes!
            </p>
          </div>
          <div className="flex-1 flex flex-col sm:flex-row gap-3 items-end">
            <div className="w-full space-y-1.5 text-left font-mono">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider" htmlFor="ref-name-input">Nome do Convidado</label>
              <input 
                id="ref-name-input"
                type="text" 
                placeholder="Ex. Diego Assis, Juliana Lima..." 
                value={newRefName}
                onChange={(e) => setNewRefName(e.target.value)}
                className="w-full bg-[#050505] px-3 py-2.5 border border-[#222222] text-xs focus:outline-none focus:border-[#3b82f6] text-white rounded-none"
              />
            </div>
            <div className="w-full space-y-1.5 text-left font-mono">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider" htmlFor="ref-specialty-select">Especialidade Técnico</label>
              <select 
                id="ref-specialty-select"
                value={newRefSpecialty}
                onChange={(e) => setNewRefSpecialty(e.target.value)}
                className="w-full bg-[#050505] px-3 py-2.5 border border-[#222222] text-xs focus:outline-none focus:border-[#3b82f6] text-white rounded-none"
              >
                <option value="Marceneiro de Móveis Planejados">Marceneiro de Alto Padrão</option>
                <option value="Encanador Hidráulico">Encanador Hidráulico</option>
                <option value="Eletricista Predial">Eletricista Predial</option>
                <option value="Pintor & Gesseiro Especialista">Pintor & Gesseiro</option>
                <option value="Jardineiro & Paisagista">Jardineiro & Paisagista</option>
              </select>
            </div>
            <button 
              onClick={simulateNewReferral}
              className="px-5 py-3 bg-[#3b82f6] text-black font-black text-xs uppercase tracking-widest rounded-none hover:bg-blue-600 active:scale-95 transition-all w-full sm:w-auto shrink-0 shadow-md"
              aria-label="Simular novo convidado cadastrado"
            >
              Simular Convidado
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Indicações Registradas */}
      <div className="bg-[#111111] rounded-none border border-[#1a1a1a] p-6 shadow-sm">
        <h3 className="text-lg font-black uppercase text-white mb-5 flex items-center gap-2">
          <span>Seus Profissionais Indicados</span>
          <span className="text-xs font-mono px-2 py-0.5 bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/30 rounded-none">
            {state.referrals.length} Cadastros
          </span>
        </h3>

        {state.referrals.length === 0 ? (
          <div className="text-center py-12 text-slate-500 space-y-2 font-mono">
            <Users className="mx-auto text-slate-700" size={40} />
            <p className="text-sm">Nenhum profissional indicado cadastrado ainda.</p>
            <p className="text-[10px]">Use o simulador ou divulgue seu link para ativar!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs" role="table" aria-label="Seus Indicados">
              <thead>
                <tr className="border-b border-[#222222] text-[#3b82f6] font-bold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Profissional Convidado</th>
                  <th className="pb-3">Especialidade</th>
                  <th className="pb-3">Data Ingresso</th>
                  <th className="pb-3 text-right">Volume do Parceiro</th>
                  <th className="pb-3 text-right">Seu Bônus Lucro (2%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1a1a] text-slate-300">
                {state.referrals.map((ref) => (
                  <tr key={ref.id} className="hover:bg-[#3b82f6]/5 transition-all">
                    <td className="py-4 pl-2 font-bold text-white">{ref.referredName}</td>
                    <td className="py-4 text-[#3b82f6] text-[10px]">
                      <span className="px-2 py-1 bg-[#050505] border border-[#222222] rounded-none">
                        {ref.referredSpecialty}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-400 text-xs font-mono">{ref.joinedDate}</td>
                    <td className="py-4 text-right font-semibold text-white">R$ {ref.earningsGenerated.toFixed(2)}</td>
                    <td className="py-4 text-right text-[#3b82f6] font-bold flex items-center justify-end gap-1">
                      <ArrowUpRight size={14} />
                      <span>R$ {ref.refBonus.toFixed(2)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
