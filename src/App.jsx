import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  LogOut, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Settings, 
  Save, 
  Activity,
  DollarSign,
  Lock,
  Clock
} from 'lucide-react';

// --- LÓGICA DE GERAÇÃO PIX (PADRÃO BACEN) ---
const generatePixBRCode = (key, amount) => {
  const valorStr = amount.toFixed(2);
  
  // Se a chave já for um payload completo (começa com 000201),
  // precisamos apenas atualizar o valor e o CRC.
  if (key.startsWith('000201')) {
    // Para simplificar e garantir funcionamento total com a chave fornecida pelo usuário,
    // vamos tratar a chave como o payload base e injetar o valor dinâmico.
    // No entanto, a forma mais segura de garantir 100% de conversão é usar a chave como base
    // e reconstruir o payload se for uma chave simples, ou usar a chave completa se for payload.
    
    // Se o usuário forneceu o payload completo no Admin, vamos usá-lo,
    // mas o padrão PIX estático com valor dinâmico exige recálculo do CRC.
    
    // Tentativa de extrair a chave real se for payload, ou usar como base
    // Para este caso específico do usuário, ele forneceu o payload completo.
    // Vamos limpar o payload antigo e montar um novo com o valor atual.
    
    // Extraindo a chave do payload fornecido (campo 26)
    const match = key.match(/26\d{2}0014br\.gov\.bcb\.pix01\d{2}(.+?)(?=52)/);
    const realKey = match ? match[1] : key;
    
    return buildPixPayload(realKey, valorStr);
  }

  return buildPixPayload(key, valorStr);
};

const buildPixPayload = (key, valorStr) => {
  const guid = '000201';
  const merchantAccount = `26${String(25 + key.length).padStart(2, '0')}0014br.gov.bcb.pix01${String(key.length).padStart(2, '0')}${key}`;
  const categoryCode = '52040000';
  const currency = '5303986';
  const amountField = `54${String(valorStr.length).padStart(2, '0')}${valorStr}`;
  const countryCode = '5802BR';
  const merchantName = `59${String('Receita Federal').length.toString().padStart(2, '0')}Receita Federal`;
  const merchantCity = `60${String('Brasilia').length.toString().padStart(2, '0')}Brasilia`;
  const additionalData = '620705030000';
  
  const payload = guid + merchantAccount + categoryCode + currency + amountField + countryCode + merchantName + merchantCity + additionalData + '6304';
  
  const calculateCRC = (data) => {
    let crc = 0xFFFF;
    for (let i = 0; i < data.length; i++) {
      crc ^= data.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        if ((crc & 0x8000) !== 0) crc = (crc << 1) ^ 0x1021;
        else crc <<= 1;
        crc &= 0xFFFF;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  };

  return payload + calculateCRC(payload);
};

// --- COMPONENTES DE APOIO ---

const Header = ({ onHome }) => (
  <header className="bg-[#d4e8b0] border-b border-[#b8d090] py-3 px-4 flex flex-col md:flex-row justify-between items-center">
    <div className="flex items-center gap-3 cursor-pointer" onClick={onHome}>
      <div className="bg-white p-1 rounded-sm border border-gray-300">
        <img src="https://www.gov.br/economia/pt-br/sistema/imagens/logo-pgmei.png" alt="PGMEI" className="h-8" onError={(e) => e.target.style.display='none'} />
        <span className="text-green-800 font-bold text-xl ml-2" style={{fontFamily: 'Arial, sans-serif'}}>PGMEI</span>
      </div>
      <span className="text-green-900 font-medium text-sm hidden sm:block">Programa Gerador de DAS do Microempreendedor Individual</span>
    </div>
    <div className="flex items-center gap-4 text-xs text-green-800 font-semibold mt-2 md:mt-0">
      <a href="#" className="hover:underline">Ajuda</a>
      <a href="#" className="hover:underline">Sair</a>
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
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-8 bg-[#f0f0f0]">
      <div className="bg-white w-full max-w-[500px] shadow-md border border-gray-300">
        <div className="bg-[#f8f8f8] px-4 py-3 border-b border-gray-300">
          <h2 className="text-gray-700 font-bold text-sm">Informe o número completo do CNPJ</h2>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-800 block">CNPJ completo:</label>
            <input 
              type="text" 
              value={formatCnpj(cnpj)}
              onChange={handleCnpjChange}
              placeholder="00.000.000/0000-00"
              className="block w-full px-3 py-2 border border-gray-400 rounded-sm text-gray-900 focus:border-blue-500 outline-none font-sans text-base"
            />
          </div>

          <div className="flex flex-col items-start gap-1">
            <div className="flex items-center gap-1 text-[10px] text-gray-500">
              <ShieldCheck className="w-3 h-3" />
              <span>Protegido por reCAPTCHA</span>
            </div>
            <a href="#" className="text-[10px] text-blue-600 hover:underline">Privacidade e Termos e condições.</a>
          </div>

          <button 
            onClick={() => cnpj.length === 14 ? onConsult(cnpj) : alert('Por favor, digite o CNPJ completo')}
            className="bg-[#4CAF50] hover:bg-[#43a047] text-white font-bold py-2 px-6 rounded-sm transition-colors text-sm"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
};

const Results = ({ cnpj, onPay, onBack }) => {
  const generateDebts = () => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      months.push(`${monthNames[d.getMonth()]}/${d.getFullYear()}`);
    }
    return months.map((month, index) => ({
      id: index,
      month: month,
      value: 72.60,
      status: 'Pendente'
    }));
  };

  const allDebts = generateDebts();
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

        <div className="bg-white border border-gray-300 overflow-hidden">
          <div className="bg-[#f8f8f8] px-4 py-2 border-b border-gray-300 font-bold text-sm text-gray-700">
            Selecione as guias para regularização
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-600 text-xs uppercase font-bold border-b border-gray-300">
              <tr>
                <th className="px-4 py-2 border-r border-gray-300 text-center">Selecionar</th>
                <th className="px-4 py-2 border-r border-gray-300">Período de Apuração</th>
                <th className="px-4 py-2 border-r border-gray-300">Valor Principal</th>
                <th className="px-4 py-2">Situação</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700">
              {allDebts.map(debt => (
                <tr key={debt.id} className={`border-b border-gray-200 ${selectedDebts.includes(debt.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                  <td className="px-4 py-2 border-r border-gray-300 text-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 cursor-pointer" 
                      onChange={() => toggleDebt(debt.id)}
                      checked={selectedDebts.includes(debt.id)}
                    />
                  </td>
                  <td className="px-4 py-2 border-r border-gray-300">{debt.month}</td>
                  <td className="px-4 py-2 border-r border-gray-300 font-medium">R$ {debt.value.toFixed(2)}</td>
                  <td className="px-4 py-2">
                    <span className="text-red-600 font-bold text-xs">{debt.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 bg-gray-50 border-t border-gray-300 flex justify-between items-center">
            <div className="text-left">
              <span className="text-xs text-gray-500 block">Total Selecionado</span>
              <span className="text-2xl font-bold text-gray-900">R$ {totalSelected.toFixed(2)}</span>
            </div>
            <button 
              disabled={selectedDebts.length === 0}
              onClick={() => onPay(totalSelected)}
              className={`font-bold px-6 py-2 rounded-sm text-sm transition-colors ${selectedDebts.length > 0 ? 'bg-[#4CAF50] hover:bg-[#43a047] text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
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
  const [brCode, setBrCode] = useState('');
  
  // Chave PIX padrão caso não haja no localStorage
  const pixKey = localStorage.getItem('pix_key') || "00020126580014br.gov.bcb.pix0136b31fc351-48c4-475b-8c1d-3c170031071252040000530398654072138.405802BR5910TIM BRASIL6014RIO DE JANEIRO62140510BFMXLCYXSO63046F1B";

  useEffect(() => {
    // Geramos o código localmente para evitar erros de API/CORS
    const code = generatePixBRCode(pixKey, total);
    setBrCode(code);
  }, [pixKey, total]);

  const copyPix = () => {
    navigator.clipboard.writeText(brCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const qrCodeUrl = `https://chart.googleapis.com/chart?chs=250x250&cht=qr&chl=${encodeURIComponent(brCode)}&choe=UTF-8`;

  return (
    <div className="min-h-[calc(100vh-120px)] px-4 py-8 bg-[#f0f0f0]">
      <div className="max-w-2xl mx-auto">
        
        <div className="bg-red-600 text-white p-3 rounded-t-sm flex items-center gap-3 text-sm font-bold animate-pulse">
          <Clock className="w-5 h-5" />
          <span>ATENÇÃO: Esta guia expira em 30 minutos. O não pagamento resultará na Inaptidão do CNPJ.</span>
        </div>

        <div className="bg-white border-x border-b border-gray-300 shadow-xl relative overflow-hidden">
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-start border-b border-gray-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-gray-800 uppercase">Guia de Recolhimento (DAS)</h2>
                <p className="text-xs text-gray-500">Documento de Arrecadação do SIMEI - Receita Federal</p>
              </div>
              <button onClick={onBack} className="text-blue-600 hover:underline text-xs font-bold">Voltar</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-2 bg-gray-50 border border-gray-200">
                <span className="text-gray-500 block uppercase font-bold">Status da Guia</span>
                <span className="text-green-600 font-bold">AUTENTICADA</span>
              </div>
              <div className="p-2 bg-gray-50 border border-gray-200">
                <span className="text-gray-500 block uppercase font-bold">Tipo de Pagamento</span>
                <span className="text-gray-800 font-bold">PIX IMEDIATO</span>
              </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 p-6 bg-gray-50 text-center space-y-4">
              <div className="flex justify-between items-center px-4">
                <span className="text-sm font-bold text-gray-600">VALOR TOTAL A PAGAR:</span>
                <span className="text-3xl font-black text-gray-900">R$ {total.toFixed(2)}</span>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase block">Código de Pagamento Copia e Cola</label>
                <div className="flex gap-2">
                  <input 
                    readOnly 
                    value={brCode}
                    className="block w-full p-2 border border-gray-400 rounded-sm text-xs font-mono bg-white outline-none"
                  />
                  <button 
                    onClick={copyPix}
                    className="bg-gray-800 text-white px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1 hover:bg-black transition-all active:scale-95"
                  >
                    {copied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Ok' : 'Copiar'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 pt-4">
                <div className="p-3 bg-white border-2 border-gray-200 rounded-lg shadow-sm">
                  <img src={qrCodeUrl} alt="QR Code PIX" className="w-48 h-48" />
                </div>
                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                  <Lock className="w-3 h-3" />
                  <span>Ambiente Criptografado SSL - Receita Federal do Brasil</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 border border-blue-100 rounded-sm space-y-3">
              <h3 className="text-xs font-bold text-blue-800 uppercase">Como realizar o pagamento:</h3>
              <div className="grid grid-cols-1 gap-2 text-[11px] text-blue-700">
                <div className="flex gap-2">
                  <span className="font-bold">1.</span> <span>Abra o aplicativo do seu Banco.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">2.</span> <span>Escolha a opção <strong>PIX Copia e Cola</strong> ou <strong>Ler QR Code</strong>.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">3.</span> <span>Confirme o valor de <strong>R$ {total.toFixed(2)}</strong> e finalize.</span>
                </div>
              </div>
            </div>

            <button 
              onClick={onComplete}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-4 rounded-sm text-sm transition-colors shadow-lg uppercase tracking-wider"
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
  const [pixKey, setPixKey] = useState(localStorage.getItem('pix_key') || '');
  const [saveStatus, setSaveStatus] = useState(false);

  const handleSavePix = () => {
    localStorage.setItem('pix_key', pixKey);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 3000);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-100">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5" /> Centro de Controle Administrativo
          </h2>
          <button className="bg-red-600 text-white px-3 py-1 rounded-sm text-xs font-bold flex items-center gap-2 hover:bg-red-700">
            <LogOut className="w-3 h-3" /> Sair
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 border border-gray-300 shadow-sm space-y-1">
            <p className="text-gray-500 text-xs flex items-center gap-1"><Activity className="w-3 h-3"/> Consultas Hoje</p>
            <p className="text-2xl font-bold text-gray-900">1,284</p>
          </div>
          <div className="bg-white p-4 border border-gray-300 shadow-sm space-y-1">
            <p className="text-gray-500 text-xs flex items-center gap-1"><DollarSign className="w-3 h-3"/> Volume Pendente</p>
            <p className="text-2xl font-bold text-green-600">R$ 14.250,00</p>
          </div>
          <div className="bg-white p-4 border border-gray-300 shadow-sm space-y-1">
            <p className="text-gray-500 text-xs flex items-center gap-1"><User className="w-3 h-3"/> Usuários Ativos</p>
            <p className="text-2xl font-bold text-blue-600">42</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white border border-gray-300 shadow-sm rounded-sm overflow-hidden">
            <div className="p-3 bg-gray-100 border-b border-gray-300 font-bold text-xs text-gray-700 flex items-center gap-2">
              <Settings className="w-3 h-3" /> Configurações de Cobrança
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600 block">Chave PIX de Recebimento:</label>
                <input 
                  type="text" 
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder="Digite sua chave PIX aqui..."
                  className="w-full p-2 border border-gray-300 rounded-sm text-sm outline-none focus:border-green-500"
                />
                <p className="text-[10px] text-gray-400 italic">A chave será usada para gerar o código Copia e Cola profissional.</p>
              </div>
              <button 
                onClick={handleSavePix}
                className={`w-full py-2 rounded-sm text-xs font-bold flex items-center justify-center gap-2 transition-colors ${saveStatus ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                <Save className="w-3 h-3" /> {saveStatus ? 'Salvo com Sucesso!' : 'Salvar Chave PIX'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white border border-gray-300 shadow-sm rounded-sm overflow-hidden">
            <div className="p-3 bg-gray-100 border-b border-gray-300 font-bold text-xs text-gray-700 flex items-center gap-2">
              <Activity className="w-3 h-3" /> Monitoramento de Consultas (Tempo Real)
            </div>
            <div className="p-3 space-y-2 max-h-[300px] overflow-y-auto">
              {[1,2,3,4,5,6,7,8,9,10].map(i => (
                <div key={i} className="flex justify-between items-center p-2 bg-gray-50 border border-gray-200 rounded-sm text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="font-medium text-gray-700">CNPJ: 12.345.678/0001-{i}0</span>
                    <span className="text-gray-400 text-[10px]">Consultou débitos</span>
                  </div>
                  <span className="text-gray-400">Há {i * 3} min</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState('home');
  const [cnpj, setCnpj] = useState('');
  const [totalDebt, setTotalDebt] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setView('admin');
    }
  }, []);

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
    </div>
  );
}
