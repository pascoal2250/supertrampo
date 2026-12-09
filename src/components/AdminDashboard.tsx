import React from "react";
import { AppState } from "../types";
import { 
  PiggyBank, 
  TrendingUp, 
  Users, 
  Layers, 
  ShieldAlert, 
  Sparkles, 
  UserCheck, 
  ArrowUpRight, 
  CheckCircle2,
  Clock,
  Compass
} from "lucide-react";

interface AdminDashboardProps {
  state: AppState;
}

export default function AdminDashboard({ state }: AdminDashboardProps) {
  // Count systems
  const activeProCount = state.professionals.length;
  const totalJobs = state.jobs.length;
  const paidCompletedJobs = state.jobs.filter(j => j.status === 'paid' || j.status === 'completed');
  const pendingJobsCount = state.jobs.length - paidCompletedJobs.length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Banner de Ganhos Passivos - Estilo Antigravity Protocol */}
      <div className="bg-[#111111] rounded-none p-6 md:p-8 text-white shadow-xl relative overflow-hidden border-2 border-[#1a1a1a] select-none" role="region" aria-label="Painel Administrativo - Ganhos">
        <div className="absolute top-0 right-0 p-8 text-[120px] font-black opacity-5 leading-none select-none font-sans">
          PASSIVO
        </div>
        
        <div className="relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/30 px-3.5 py-1.5 rounded-none text-xs font-mono uppercase tracking-wider">
            <Sparkles size={14} className="animate-pulse" />
            SISTEMA HML: XKCD.353 // GANHO DIRETO 5%
          </div>
          
          <div className="space-y-1">
            <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">Lucro Total Acumulado pela Administração</p>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-sans flex flex-wrap items-baseline gap-2">
              <span className="text-[#3b82f6]">R$ {state.totalPlatformEarnings.toFixed(2)}</span>
              <span className="text-slate-500 text-xs font-mono normal-case tracking-normal">depositados na carteira de comissão instantânea</span>
            </h1>
          </div>

          <div className="pt-4 border-t border-[#1a1a1a] flex flex-wrap gap-x-8 gap-y-2 text-xs font-mono text-[#3b82f6]/80">
            <div>
              TAXA DE INTERMEDIAÇÃO: <strong className="text-white">5.0% SOBRE SUCESSO</strong>
            </div>
            <div>
              GARANTIDO AOS PARCEIROS: <strong className="text-white">95.0% REPASSE LÍQUIDO</strong>
            </div>
            <div>
              VOLUME LÍQUIDO INTERMEDIADO: <strong className="text-white">R$ {((state.totalPlatformEarnings / 0.05) || 0).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Estatísticas Gerais - Estilo Antigravity com Lat/Long/Alt */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111111] p-5 rounded-none border border-[#1a1a1a] flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="space-y-2 font-mono">
            <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Profissionais</p>
            <h4 className="text-3xl font-black text-[#3b82f6] font-sans">{activeProCount}</h4>
            <span className="text-[10px] text-white/50 flex items-center gap-1">
              <UserCheck size={12} className="text-[#3b82f6]" /> LATITUDE: 37.8715° N
            </span>
          </div>
          <div className="p-3 bg-[#050505] text-[#3b82f6] border border-[#1a1a1a]">
            <Users size={22} />
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-none border border-[#1a1a1a] flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="space-y-2 font-mono">
            <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Serviços Totais</p>
            <h4 className="text-3xl font-black text-white font-sans">{totalJobs}</h4>
            <span className="text-[10px] text-white/50 flex items-center gap-1">
              <ArrowUpRight size={12} className="text-[#3b82f6]" /> LONGITUDE: 122.2730° W
            </span>
          </div>
          <div className="p-3 bg-[#050505] text-[#3b82f6] border border-[#1a1a1a]">
            <Layers size={22} />
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-none border border-[#1a1a1a] flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="space-y-2 font-mono">
            <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Garantia Atendida</p>
            <h4 className="text-3xl font-black text-[#3b82f6] font-sans">{paidCompletedJobs.length}</h4>
            <span className="text-[10px] text-white/50 flex items-center gap-1">
              <CheckCircle2 size={12} className="text-[#3b82f6]" /> ALTITUDE: 45,000 FT
            </span>
          </div>
          <div className="p-3 bg-[#050505] text-[#3b82f6] border border-[#1a1a1a]">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-none border border-[#1a1a1a] flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="space-y-2 font-mono">
            <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Pendências</p>
            <h4 className="text-3xl font-black text-white font-sans">{pendingJobsCount}</h4>
            <span className="text-[10px] text-white/50 flex items-center gap-1">
              <Compass size={12} className="text-[#3b82f6]" /> GRAVIDADE: 0.00 m/s²
            </span>
          </div>
          <div className="p-3 bg-[#050505] text-[#3b82f6] border border-[#1a1a1a]">
            <Clock size={22} />
          </div>
        </div>
      </div>

      {/* Monitoramento de Atividades Recentes (Ganhos por Pix) */}
      <div className="bg-[#111111] border-2 border-[#1a1a1a] p-6 shadow-xl relative overflow-hidden" role="region" aria-label="Histórico de transações pix">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#222222]">
          <h3 className="text-lg font-black uppercase text-white font-sans flex items-center gap-2 tracking-tight">
            <span>Intermediações Operacionais Recentes</span>
            <span className="px-2 py-0.5 bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/30 rounded-none text-xs font-mono tracking-widest font-normal animate-pulse">
              REAL-TIME FEED
            </span>
          </h3>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            Uptime: <span className="text-white">Pure Antigravity</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs" role="table" aria-label="Transações Recentes">
            <thead>
              <tr className="border-b border-[#222222] text-[#3b82f6] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">ID TRANS</th>
                <th className="pb-3">CLIENTE</th>
                <th className="pb-3">PROFISSIONAL CHAVE</th>
                <th className="pb-3 text-right">VALOR BRUTO</th>
                <th className="pb-3 text-right">COMISSÃO (5%)</th>
                <th className="pb-3 text-right">REPASSE (95%)</th>
                <th className="pb-3 text-center">STATUS SISTEMA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1a] text-slate-300">
              {state.jobs.map((job) => (
                <tr key={job.id} className="hover:bg-[#3b82f6]/5 transition-colors">
                  <td className="py-4 pl-2 font-bold text-[#3b82f6]">{job.id}</td>
                  <td className="py-4 text-white font-semibold">{job.clientName}</td>
                  <td className="py-4 text-slate-400">{job.professionalName}</td>
                  <td className="py-4 text-right text-white font-bold">R$ {job.totalPrice.toFixed(2)}</td>
                  <td className="py-4 text-right text-[#3b82f6] font-extrabold">+ R$ {job.commission.toFixed(2)}</td>
                  <td className="py-4 text-right text-slate-400">R$ {job.professionalCut.toFixed(2)}</td>
                  <td className="py-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 border rounded-none text-[10px] font-mono uppercase tracking-wider ${
                      job.status === 'completed' || job.status === 'paid'
                        ? 'border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#3b82f6]'
                        : job.status === 'awaiting_payment'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        job.status === 'completed' || job.status === 'paid' ? 'bg-[#3b82f6] animate-pulse' : 'bg-amber-400'
                      }`} />
                      {job.status === 'pending' && 'PENDENTE'}
                      {job.status === 'accepted' && 'ACEITO'}
                      {job.status === 'awaiting_payment' && 'AGUARDANDO PIX'}
                      {job.status === 'paid' && 'PAGO'}
                      {job.status === 'completed' && 'CONCLUÍDO'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
