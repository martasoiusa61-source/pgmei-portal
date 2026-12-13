import React, { useState } from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  LogOut, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  QrCode 
} from 'lucide-react';

// --- COMPONENTES DE APOIO ---

const Header = ({ onHome }) => (
  <header className="bg-[#f2f7ed] border-b-2 border-[#b8d090] py-3 px-6 flex flex-col md:flex-row justify-between items-center shadow-sm">
    <div className="flex items-center gap-4 cursor-pointer" onClick={onHome}>
      <img src="https://www.gov.br/economia/pt-br/sistema/imagens/logo-pgmei.png" alt="PGMEI" className="h-10 object-contain" onError={(e) => e.target.style.display='none'} />
      <div className="flex flex-col">
        <span className="text-green-800 font-bold text-xl leading-tight" style={{fontFamily: 'Arial, sans-serif'}}>PGMEI</span>
        <span className="text-green-700 font-medium text-xs hidden sm:block">Programa Gerador de DAS do Microempreendedor Individual</span>
      </div>
    </div>
    <div className="flex items-center gap-6 text-xs text-green-800 font-semibold mt-3 md:mt-0">
      <a href="#" className="hover:text-green-600 transition-colors">Ajuda</a>
      <a href="#" className="hover:text-green-600 transition-colors">Sair</a>
    </div>
  </header>
);

const Footer = () => (
  <footer className="bg-white border-t border-gray-300 py-6 px-4 text-center text-[11px] text-gray-600 font-sans">
    <p>© 2026 Ministério da Economia - Secretaria da Receita Federal do Brasil</p>
    <p className="mt-1">Acesso restrito a contribuintes do SIMEI</p>
  </footer>
);

// --- TELAS PRINCIPAIS ---

const Home = ({ onConsult }) => {
  const [cnpj, setCnpj] = useState('');
  
  const handleCnpjChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 14) value = value.slice(0, 14);
    setCnpj(value);
  };

  const formatCnpj = (val) => {
    return val
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1.$2')
      .replace(/(\d{4})(\d)/, '$1/$2')
      .replace(/(\d{4})\.(\d{2})(\d)/, '$1.$2.$3')
      .replace(/(\d{4})\.(\d{2})(\d{2})/, '$1.$2.$3');
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-[#f8f9f8] to-[#e8ece8]">
      <div className="bg-white w-full max-w-[500px] shadow-xl border border-gray-200 rounded-sm overflow-hidden">
        <div className="bg-[#fcfcfc] px-4 py-4 border-b border-gray-200">
          <h2 className="text-gray-600 font-bold text-sm uppercase tracking-wide">Consulta de Pendências DAS-MEI</h2>
        </div>
        
        <div className="p-8 space-y-8">
          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-700 block">CNPJ do Contribuinte:</label>
            <input 
              type="text" 
              value={formatCnpj(cnpj)}
              onChange={handleCnpjChange}
              placeholder="00.000.000/0000-00"
              className="block w-full px-4 py-3 border border-gray-300 rounded-sm text-gray-900 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none font-sans text-lg transition-all"
            />
          </div>
  
          <div className="flex flex-col items-start gap-2">
            <div className="flex items-center gap-2 text-[11px] text-gray-500">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span className="font-medium">Ambiente seguro e criptografado</span>
            </div>
            <a href="#" className="text-[11px] text-blue-600 hover:underline">Termos de uso e Política de Privacidade</a>
          </div>
  
          <button 
            onClick={() => cnpj.length === 14 ? onConsult(cnpj) : alert('Por favor, digite o CNPJ completo')}
            className="w-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold py-3 px-6 rounded-sm transition-all text-sm shadow-md active:scale-[0.98]"
          >
            Consultar Débitos
          </button>
        </div>
      </div>
    </div>
  );
};

const Results = ({ cnpj, onPay, onBack }) => {
  const generateDebts = (seed) => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      months.push(`${monthNames[d.getMonth()]}/${d.getFullYear()}`);
    }
    const baseValue = 72.60; 
    
    return months.map((month, index) => ({
      id: index,
      month: month,
      value: baseValue,
      status: 'Pendente'
    }));
  };

  const allDebts = generateDebts(cnpj);
  const [selectedDebts, setSelectedDebts] = useState([]);

  const toggleDebt = (id) => {
    setSelectedDebts(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const totalSelected = allDebts
    .filter(d => selectedDebts.includes(d.id))
    .reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="min-h-[calc(100vh-120px)] px-4 py-8 bg-[#f0f0f0]">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="bg-white p-4 border border-gray-300 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-blue-600 hover:underline text-xs font-bold flex items-center gap-1">
              ← Voltar
            </button>
            <div>
              <span className="text-xs text-gray-500 block uppercase font-bold">CNPJ do Contribuinte</span>
              <span className="text-lg font-bold text-gray-800">{cnpj}</span>
            </div>
          </div>
          <div className="bg-red-100 text-red-700 px-3 py-1 border border-red-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-3 h-3" />
            PENDÊNCIAS ENCONTRADAS
          </div>
        </div>

        <div className="bg-white border border-gray-300 shadow-sm overflow-hidden rounded-sm">
          <div className="bg-[#f9f9f9] px-4 py-3 border-b border-gray-300 font-bold text-sm text-gray-700">
            Selecione as guias para regularização
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase font-bold border-b border-gray-300">
              <tr>
                <th className="px-4 py-3 border-r border-gray-300 text-center w-20">Selecionar</th>
                <th className="px-4 py-3 border-r border-gray-300">Período de Apuração</th>
                <th className="px-4 py-3 border-r border-gray-300">Valor Principal</th>
                <th className="px-4 py-3">Situação</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700">
              {allDebts.map(debt => (
                <tr key={debt.id} className={`border-b border-gray-100 ${selectedDebts.includes(debt.id) ? 'bg-green-50' : 'hover:bg-gray-50 transition-colors'}`}>
                  <td className="px-4 py-3 border-r border-gray-100 text-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 cursor-pointer accent-green-600" 
                      onChange={() => toggleDebt(debt.id)}
                      checked={selectedDebts.includes(debt.id)}
                    />
                  </td>
                  <td className="px-4 py-3 border-r border-gray-100 font-medium">{debt.month}</td>
                  <td className="px-4 py-3 border-r border-gray-100 font-bold">R$ {debt.value.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="text-red-600 font-bold text-xs bg-red-50 px-2 py-1 rounded-full border border-red-100">{debt.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-6 bg-gray-50 border-t border-gray-300 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-left">
              <span className="text-xs text-gray-500 block uppercase font-bold">Total a Regularizar</span>
              <span className="text-3xl font-black text-gray-900">R$ {totalSelected.toFixed(2)}</span>
            </div>
            <button 
              disabled={selectedDebts.length === 0}
              onClick={() => onPay(totalSelected)}
              className={`font-bold px-8 py-3 rounded-sm text-sm transition-all shadow-sm ${selectedDebts.length > 0 ? 'bg-[#2e7d32] hover:bg-[#1b5e20] text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              Gerar Guia de Pagamento (DAS)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Checkout = ({ total, onComplete, onBack }) => {
  const [copied, setCopied] = useState(false);
  const fakePixCode = "00020101021126580014br.gov.bcb.pix0136e6f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8";

  const copyPix = () => {
    navigator.clipboard.writeText(fakePixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] px-4 py-8 bg-[#f0f0f0]">
      <div className="max-w-lg mx-auto">
        <div className="bg-white border border-gray-300 shadow-sm">
          <div className="bg-[#f8f8f8] px-4 py-3 border-b border-gray-300 flex justify-between items-center">
            <h2 className="text-gray-700 font-bold text-sm">Pagamento via PIX - Regularização Imediata</h2>
            <button onClick={onBack} className="text-blue-600 hover:underline text-xs font-bold">Voltar</button>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="border border-gray-200 p-4 bg-gray-50 flex justify-between items-center">
              <span className="text-sm font-bold text-gray-700">Valor Total da Guia:</span>
              <span className="text-xl font-black text-gray-900">R$ {total.toFixed(2)}</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">Código Copia e Cola:</label>
              <div className="flex gap-2">
                <input 
                  readOnly 
                  value={fakePixCode}
                  className="block w-full p-2 border border-gray-400 rounded-sm text-[10px] font-mono bg-gray-100 outline-none"
                />
                <button 
                  onClick={copyPix}
                  className="bg-gray-200 hover:bg-gray-300 border border-gray-400 px-3 py-1 rounded-sm text-xs font-bold flex items-center gap-1"
                >
                  {copied ? <CheckCircle2 className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Ok' : 'Copiar'}
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 py-4 border-t border-gray-100">
              <div className="p-4 border-2 border-dashed border-gray-300 bg-white flex flex-col items-center gap-3">
                <div className="bg-white p-2 shadow-inner">
                  <QrCode className="w-48 h-48 text-gray-900" />
                </div>
                <p className="text-[11px] text-gray-500 font-medium text-center">Aponte a câmera do seu banco para o QR Code acima<br/>ou utilize o código Copia e Cola</p>
              </div>
            </div>

            <button 
              onClick={onComplete}
              className="w-full bg-gray-800 hover:bg-black text-white font-bold py-2 rounded-sm text-sm transition-colors"
            >
              Confirmar Pagamento Realizado
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = () => {
  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-100">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5" /> Gestão de Consultas
          </h2>
          <button className="bg-red-600 text-white px-3 py-1 rounded-sm text-xs font-bold flex items-center gap-2 hover:bg-red-700">
            <LogOut className="w-3 h-3" /> Sair
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 border border-gray-300 space-y-1">
            <p className="text-gray-500 text-xs">Consultas Hoje</p>
            <p className="text-2xl font-bold text-gray-900">1,284</p>
          </div>
          <div className="bg-white p-4 border border-gray-300 space-y-1">
            <p className="text-gray-500 text-xs">Pagamentos Pendentes</p>
            <p className="text-2xl font-bold text-green-600">412</p>
          </div>
          <div className="bg-white p-4 border border-gray-300 space-y-1">
            <p className="text-gray-500 text-xs">Taxa de Conversão</p>
            <p className="text-2xl font-bold text-blue-600">32%</p>
          </div>
        </div>

        <div className="bg-white border border-gray-300 overflow-hidden">
          <div className="p-3 bg-gray-100 border-b border-gray-300 font-bold text-xs text-gray-700">Logs de Acesso</div>
          <div className="p-3 space-y-2">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="flex justify-between items-center p-2 bg-gray-50 border border-gray-200 rounded-sm text-xs">
                <div className="flex items-center gap-2">
                  <User className="w-3 h-3 text-gray-400" />
                  <span className="font-medium text-gray-700">CNPJ: 12.345.678/0001-{i}0</span>
                </div>
                <span className="text-gray-400">Há {i * 2} min</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function App() {
  const [view, setView] = useState('home');
  const [cnpj, setCnpj] = useState('');
  const [totalDebt, setTotalDebt] = useState(0);

  const handleConsult = (val) => {
    setCnpj(val);
    setView('results');
  };

  const handlePay = (amount) => {
    setTotalDebt(amount);
    setView('checkout');
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] font-sans text-gray-900">
      <Header onHome={() => setView('home')} />
      
      <main>
        {view === 'home' && <Home onConsult={handleConsult} />}
        {view === 'results' && <Results cnpj={cnpj} onPay={handlePay} onBack={() => setView('home')} />}
        {view === 'checkout' && <Checkout total={totalDebt} onComplete={() => setView('home')} onBack={() => setView('results')} />}
        {view === 'admin' && <AdminPanel />}
      </main>

      <Footer />

      {view !== 'admin' && (
        <button 
          onClick={() => setView('admin')}
          className="fixed bottom-4 right-4 w-1 h-1 bg-transparent hover:bg-gray-200 rounded-full transition-colors"
          title="Admin"
        />
      )}
    </div>
  );
}