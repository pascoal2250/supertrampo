import React from "react";
import { FileText, Shield, CheckCircle, Scale, DollarSign, Sparkles } from "lucide-react";

interface TermsAgreementProps {
  accepted: boolean;
  onAcceptToggle: (val: boolean) => void;
}

export default function TermsAgreement({ accepted, onAcceptToggle }: TermsAgreementProps) {
  return (
    <div className="bg-[#111111] rounded-none border-2 border-[#1a1a1a] p-6 md:p-8 max-w-4xl mx-auto shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 text-xs font-mono text-[#00FF41] opacity-20 pointer-events-none tracking-widest select-none">
        CODE.xkcd.353 // SUPERTRAMPO
      </div>
      
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#222222]">
        <div className="p-3.5 bg-[#050505] text-[#00FF41] border border-[#222222] rounded-none">
          <FileText size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase leading-none font-sans">
            Contrato de Credenciamento e Intermediação
          </h2>
          <p className="text-[#00FF41] font-mono text-xs tracking-wider uppercase mt-1">
            SuperTrampo Inteligência Operacional Ltda // 0.00m/s²
          </p>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto mb-6 p-5 bg-[#050505] rounded-none border border-[#222] text-sm text-slate-300 leading-relaxed space-y-5 font-mono">
        <section className="space-y-2">
          <h4 className="font-bold text-[#00FF41] flex items-center gap-2 uppercase tracking-wide">
            <Scale size={16} /> 1. OBJETO E DECLARAÇÃO DE ESCOPO
          </h4>
          <p className="text-xs text-slate-400">
            O presente instrumento regula as diretrizes de uso do ecossistema <strong>SuperTrampo</strong>,
            funcionando única e exclusivamente como plataforma de facilitação e intermediação qualificada.
            Conectamos Clientes tomadores de serviços de diversas categorias com profissionais autônomos credenciados.
          </p>
        </section>

        <section className="space-y-2">
          <h4 className="font-bold text-[#00FF41] flex items-center gap-2 uppercase tracking-wide">
            <DollarSign size={16} /> 2. POLÍTICA DE MONETIZAÇÃO REVERSA (APENAS 5% SOBRE SUCESSO)
          </h4>
          <p className="text-xs text-slate-400">
            Diferentemente de plataformas concorrentes que realizam a cobrança prévia sobre intenção ou
            venda de "leads" (repasses de contatos fictícios) sem qualquer garantia de conversão, o <strong>SuperTrampo adota estritamente o modelo de taxa reversa sobre sucesso total</strong>.
          </p>
          <p className="text-xs text-slate-400">
            A taxa de intermediação operacional da plataforma para manutenção do ecossistema, servidores de IA e publicidade é fixada
            em <strong>5% (cinco por cento)</strong> do valor total combinado e faturado de cada transação de prestação de serviços.
            Este valor de comissão é retido automaticamente durante a liquidação por Pix e repassado diretamente à administração para impulsionar sua conta.
          </p>
        </section>

        <section className="space-y-2">
          <h4 className="font-bold text-[#00FF41] flex items-center gap-2 uppercase tracking-wide">
            <Shield size={16} /> 3. GARANTIAS DE CUSTÓDIA DE PIX E CASHBACK
          </h4>
          <p className="text-xs text-slate-400">
            Ao combinar e iniciar um serviço pelo chat da plataforma, o Cliente realiza o pagamento via chave Pix dinâmica SuperTrampo.
            O valor total totaliza sob custódia segura da plataforma. Assim que o serviço é marcado como concluído por ambas as partes,
            95% do repasse é prontamente transferido à conta Pix cadastrada do Profissional, e o Cliente acumula cashback proporcional para próximos pedidos.
          </p>
        </section>

        <section className="space-y-2">
          <h4 className="font-bold text-[#00FF41] flex items-center gap-2 uppercase tracking-wide">
            <CheckCircle size={16} /> 4. PROGRAMA DE AFILIAÇÃO DE INDICAÇÃO RECORRENTE
          </h4>
          <p className="text-xs text-slate-400">
            Qualquer profissional registrado poderá gerar um código exclusivo de afiliação e encaminhar via redes sociais.
            Uma bonificação de <strong>2% (dois por cento)</strong> proveniente da própria comissão corporativa é acumulada
            em benefício do padrinho de indicação a cada cobrança futura finalizada do indicado.
          </p>
        </section>
      </div>

      <div className="border-t border-[#1a1a1a] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <label className="flex items-start gap-3.5 cursor-pointer group select-none">
          <div className="relative flex items-center">
            <input
              id="terms-checkbox"
              type="checkbox"
              checked={accepted}
              onChange={(e) => onAcceptToggle(e.target.checked)}
              className="peer sr-only"
            />
            <div className="w-6 h-6 border-2 border-[#222222] peer-checked:border-[#00FF41] peer-checked:bg-[#00FF41]/10 flex items-center justify-center transition-all bg-[#050505]">
              {accepted && <span className="w-2.5 h-2.5 bg-[#00FF41]" />}
            </div>
          </div>
          <div>
            <span className="text-white font-bold text-sm tracking-tight hover:text-[#00FF41] transition-colors uppercase font-sans">
              Aceito expressamente os termos do protocolo SuperTrampo
            </span>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Estou ciente da taxa reversa de 5% retida na conclusão dos serviços transacionados de forma segura.
            </p>
          </div>
        </label>

        {accepted && (
          <div className="text-[#00FF41] text-xs font-mono uppercase bg-[#00FF41]/10 px-3 py-1.5 border border-[#00FF41]/30 flex items-center gap-1.5 animate-pulse shrink-0 self-start sm:self-center">
            <Sparkles size={12} /> Assinado Digitalmente
          </div>
        )}
      </div>
    </div>
  );
}
