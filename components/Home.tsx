
import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ShieldAlert, Activity, Info, Download, Share, X, ArrowRight } from 'lucide-react';
import { AppView } from '../types';

interface HomeProps {
  onNavigate: (view: AppView) => void;
  canInstall?: boolean;
  onInstall?: () => void;
  onShowConsent?: () => void;
}

const IOS_ICON_NOTICE_KEY = 'protocolos_ios_icon_update_dismissed_v6';

const Home: React.FC<HomeProps> = ({ onNavigate, canInstall, onInstall, onShowConsent }) => {
  const [isIOSNotInstalled, setIsIOSNotInstalled] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showIOSIconNotice, setShowIOSIconNotice] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (ua.includes('macintosh') && navigator.maxTouchPoints > 1);
    setIsIOSNotInstalled(isIOS && !isStandalone);

    if (isIOS && isStandalone) {
      try {
        setShowIOSIconNotice(localStorage.getItem(IOS_ICON_NOTICE_KEY) !== 'true');
      } catch {
        setShowIOSIconNotice(true);
      }
    }
  }, []);

  const handleDismissIOSIconNotice = () => {
    try {
      localStorage.setItem(IOS_ICON_NOTICE_KEY, 'true');
    } catch {}
    setShowIOSIconNotice(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F8FC] pb-12">
      {/* Cabeçalho azul clínico mais claro com gradiente e efeito discreto */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#134BA3] via-[#1B67C9] to-[#2785E3] pt-12 sm:pt-14 pb-28 sm:pb-32 px-6">
        {/* Textura pontilhada muito discreta para profundidade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16] bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[length:22px_22px] [mask-image:radial-gradient(ellipse_85%_80%_at_50%_35%,#000_25%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_85%_80%_at_50%_35%,#000_25%,transparent_100%)]"
        />

        {/* Anéis suaves e estáticos/respirando discretamente atrás do cabeçalho */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : { scale: [1, 1.06, 1], opacity: [0.1, 0.18, 0.1] }
          }
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full border border-white/40 will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : { scale: [1.04, 0.98, 1.04], opacity: [0.06, 0.12, 0.06] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="pointer-events-none absolute -top-44 left-1/2 -translate-x-1/2 w-[680px] h-[680px] rounded-full border border-white/30 will-change-transform"
        />

        {/* Brilhos de luz ambiente suaves */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : { x: [0, -28, 0], y: [0, 22, 0], scale: [1, 1.12, 1], opacity: [0.18, 0.28, 0.18] }
          }
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#7DD3FC] blur-3xl will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : { x: [0, 30, 0], y: [0, -18, 0], scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#0E4FA8] blur-3xl will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : { x: ['-35%', '35%'], opacity: [0.05, 0.12, 0.05] }
          }
          transition={{ duration: 15, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white to-transparent blur-2xl -skew-x-12 will-change-transform"
        />

        <div className="max-w-2xl mx-auto relative z-10 text-center flex flex-col items-center">
          <motion.div
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="mb-5"
          >
            <img
              src="/icon-app.svg?v=9"
              alt="Logo Protocolos Digitais"
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-[18px] object-contain shadow-[0_12px_28px_rgba(11,55,130,0.28)]"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          <motion.h1
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className="text-[28px] sm:text-4xl font-extrabold text-white tracking-tight leading-tight"
          >
            Protocolos Digitais
          </motion.h1>

          <motion.p
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            className="mt-1.5 text-[11px] sm:text-xs font-medium text-blue-50/95 uppercase tracking-[0.18em]"
          >
            Guia clínico de consulta rápida
          </motion.p>

          {canInstall ? (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.15 }}
              onClick={onInstall}
              className="mt-6 min-h-[44px] bg-white hover:bg-blue-50 text-[#0B47B0] px-6 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wide shadow-lg flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Instalar Aplicativo (Off-line)
            </motion.button>
          ) : isIOSNotInstalled ? (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.15 }}
              onClick={() => setShowIOSGuide(true)}
              className="mt-6 min-h-[44px] bg-white/95 hover:bg-white text-[#0B47B0] px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wide shadow-lg flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Salvar para Acesso Off-line
            </motion.button>
          ) : null}
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 -mt-20 sm:-mt-[88px] relative z-20 w-full flex-1 flex flex-col">
        {/* Dois cards principais lado a lado */}
        <motion.div
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.15 }}
          className="grid grid-cols-2 gap-3.5 sm:gap-6 md:gap-5 md:max-w-[540px] md:mx-auto w-full items-stretch"
        >
          {/* Módulo Profilaxia */}
          <button
            type="button"
            onClick={() => onNavigate('prophylaxis')}
            className="bg-white rounded-3xl px-3.5 py-5 sm:px-5 sm:py-6 shadow-[0_14px_34px_-14px_rgba(7,43,122,0.22)] hover:shadow-[0_20px_40px_-14px_rgba(7,43,122,0.28)] border border-slate-100/90 flex flex-col items-center justify-between text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B47B0] focus-visible:ring-offset-2 group cursor-pointer"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#2B63C6] via-[#2785DC] to-[#4ED1C5] flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(39,133,220,0.5)] transition-transform duration-200 group-hover:scale-105">
                <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7 text-[#07255D] stroke-[2.1]" />
              </div>
              <p className="mt-3.5 text-[10px] sm:text-xs leading-snug uppercase tracking-wide">
                <span className="block font-medium text-slate-600">
                  Antibioticoprofilaxia
                </span>
                <span className="block font-extrabold text-slate-900 mt-0.5">
                  Perioperatória
                </span>
              </p>
            </div>
            <span className="mt-3.5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 group-hover:text-[#0B47B0] transition-colors">
              Acessar
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </button>

          {/* Módulo Renal */}
          <button
            type="button"
            onClick={() => onNavigate('renal')}
            className="bg-white rounded-3xl px-3.5 py-5 sm:px-5 sm:py-6 shadow-[0_14px_34px_-14px_rgba(7,43,122,0.22)] hover:shadow-[0_20px_40px_-14px_rgba(7,43,122,0.28)] border border-slate-100/90 flex flex-col items-center justify-between text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B47B0] focus-visible:ring-offset-2 group cursor-pointer"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#35A5F2] via-[#3AC3DD] to-[#5AE0C7] flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(58,195,221,0.5)] transition-transform duration-200 group-hover:scale-105">
                <Activity className="w-6 h-6 sm:w-7 sm:h-7 text-[#07255D] stroke-[2.1]" />
              </div>
              <p className="mt-3.5 text-[10px] sm:text-xs leading-snug uppercase tracking-wide">
                <span className="block font-medium text-slate-600">
                  Guia Rápido para
                </span>
                <span className="block font-extrabold text-slate-900 mt-0.5">
                  Ajuste de Antimicrobianos
                </span>
              </p>
            </div>
            <span className="mt-3.5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 group-hover:text-[#0B47B0] transition-colors">
              Acessar
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </button>
        </motion.div>

        {showIOSIconNotice && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-amber-50 border border-amber-200 rounded-3xl p-5 text-amber-950 shadow-sm"
            role="status"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                  Atualize o ícone na Tela de Início
                </h2>
                <p className="mt-1.5 text-[11px] text-amber-900/90 leading-relaxed">
                  No iPhone/iPad, o ícone salvo na tela inicial não muda sozinho. Para exibir o ícone atualizado:
                </p>
                <ol className="mt-2 text-[11px] text-amber-900/90 space-y-1.5 list-decimal pl-4 leading-relaxed">
                  <li>Segure o ícone antigo na Tela de Início e toque em <strong>Remover App</strong> / <strong>Apagar Favorito</strong>.</li>
                  <li>Abra o endereço do aplicativo no <strong>Safari</strong> e toque em <span className="inline-flex items-center gap-1 font-bold"><Share className="w-3 h-3" /> Compartilhar</span>.</li>
                  <li>Selecione <strong>Adicionar à Tela de Início</strong>.</li>
                </ol>
                <button
                  type="button"
                  onClick={handleDismissIOSIconNotice}
                  className="mt-3 min-h-[40px] px-4 py-2 bg-amber-900 hover:bg-amber-950 text-white rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Entendi, não mostrar novamente
                </button>
              </div>
              <button
                type="button"
                onClick={handleDismissIOSIconNotice}
                className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-full flex items-center justify-center text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer flex-shrink-0"
                aria-label="Fechar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Card institucional e Termo de Ciência */}
        <motion.button
          type="button"
          onClick={onShowConsent}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.22 }}
          className="mt-6 sm:mt-8 w-full bg-[#EDF3FB] hover:bg-[#E4EDF8] border border-[#D4E2F4] rounded-3xl p-5 sm:p-7 flex items-start gap-3.5 sm:gap-4 text-left transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B47B0] focus-visible:ring-offset-2 group cursor-pointer"
        >
          <Info className="w-5 h-5 sm:w-6 sm:h-6 text-[#1860B8] flex-shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-105" />
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed font-normal">
              Este aplicativo é uma ferramenta de consulta rápida para profissionais de saúde, baseado em diretrizes institucionais e bases de dados de referência. Uso exclusivo profissional.
            </p>
            <p className="mt-3 text-xs sm:text-[13px] text-slate-800 leading-relaxed font-normal">
              Este aplicativo integra um projeto de pesquisa aprovado pelo Comitê de Ética em Pesquisa (CEP), sob o Parecer Consubstanciado nº 8.843.864.
            </p>
            <div className="mt-4 flex items-center justify-end">
              <span className="text-[11px] sm:text-xs text-[#0B47B0] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 group-hover:text-[#072B7A] transition-colors">
                Ver Termo de Ciência
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </motion.button>

        <p className="mt-6 sm:mt-8 text-center text-xs text-slate-500 font-medium">
          Versão 1.1
        </p>
      </main>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#0B47B0] uppercase">Acesso Off-line no iPhone / iPad</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="text-xs text-slate-600 space-y-2.5 list-decimal pl-4 leading-relaxed">
              <li>
                Toque no botão <span className="inline-flex items-center gap-1 font-bold text-slate-800"><Share className="w-3.5 h-3.5 text-[#0B47B0]" /> Compartilhar</span> na barra do Safari.
              </li>
              <li>
                Role as opções e selecione <span className="font-bold text-slate-800">Adicionar à Tela de Início</span>.
              </li>
              <li>
                Abra pelo ícone criado na tela inicial para consultar os protocolos mesmo sem internet.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] py-2.5 bg-[#0B47B0] hover:bg-[#072B7A] text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;