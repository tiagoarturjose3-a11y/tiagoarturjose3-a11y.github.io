import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import './style.css';

const $ = (id) => document.getElementById(id);
const chat = $('chat');
const input = $('messageInput');
const status = $('status');
let listening = false;
let speechAvailable = false;
let history = [];
const STORE = 'appkota_ai_settings_v1';
const settings = JSON.parse(localStorage.getItem(STORE) || '{"endpoint":"","speak":true}');

function setStatus(text, active=false) { status.innerHTML = '<i></i> ' + text; status.classList.toggle('listening', active); }
function addMessage(text, who='user') {
  const row=document.createElement('div'); row.className='message '+who;
  const avatar=document.createElement('div'); avatar.className='avatar'; avatar.textContent=who==='assistant'?'✦':'TU';
  const bubble=document.createElement('div'); bubble.className='bubble';
  const label=document.createElement('b'); label.textContent=who==='assistant'?'AppKota AI':'Tu';
  const p=document.createElement('p'); p.textContent=text;
  bubble.append(label,p); row.append(avatar,bubble); chat.append(row); chat.scrollTop=chat.scrollHeight;
}
function speak(text) {
  if (!settings.speak || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='pt-PT'; utterance.rate=1; utterance.pitch=1;
  window.speechSynthesis.speak(utterance);
}
function localAnswer(text) {
  const q=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if (/\b(que horas|hora atual|horas sao)\b/.test(q)) return 'Agora são '+new Intl.DateTimeFormat('pt-AO',{hour:'2-digit',minute:'2-digit'}).format(new Date())+'.';
  if (/\b(que dia|data de hoje|dia e hoje)\b/.test(q)) return 'Hoje é '+new Intl.DateTimeFormat('pt-AO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())+'.';
  if (/\b(abre|abrir|vai para).*(appkota|musica|music)\b/.test(q)) { window.open('https://tiagoarturjose3-a11y.github.io/','_blank'); return 'A abrir o AppKota Music. Se não abrir automaticamente, toca no link do AppKota Music.'; }
  if (/\b(ajuda|o que podes fazer|comandos)\b/.test(q)) return 'Por enquanto posso dizer as horas e a data, abrir o AppKota Music, guardar lembretes neste dispositivo e conversar através do serviço de IA quando estiver configurado. Podes escrever ou falar comigo.';
  if (/\b(lembra-me|cria lembrete|adiciona lembrete)\b/.test(q)) {
    const reminders=JSON.parse(localStorage.getItem('appkota_ai_reminders')||'[]');
    const item={text:text.replace(/^(lembra-me|cria lembrete|adiciona lembrete)\s*/i,''),createdAt:new Date().toISOString()};
    reminders.unshift(item); localStorage.setItem('appkota_ai_reminders',JSON.stringify(reminders));
    return 'Guardei este lembrete neste telemóvel: '+item.text+'. Ainda não envia notificações; por enquanto fica guardado na lista de lembretes.';
  }
  return null;
}
async function askAI(text) {
  if (settings.endpoint) {
    try {
      const response=await fetch(settings.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:history.slice(-12)})});
      if(!response.ok) throw new Error('Serviço respondeu '+response.status);
      const data=await response.json();
      if(typeof data.reply==='string' && data.reply.trim()) return data.reply.trim();
      throw new Error('Resposta do serviço inválida.');
    } catch(error) { return 'Não consegui contactar o serviço de IA: '+error.message+'. Verifica o endereço nas Definições.'; }
  }
  return 'Recebi a tua mensagem. Para responder com inteligência artificial generativa e conversar sobre qualquer assunto, falta ligar o serviço de IA seguro nas Definições. As funções locais — horas, data, abertura do AppKota Music e lembretes guardados — já podem ser testadas.';
}
async function send(text=input.value.trim()) {
  if(!text) return;
  input.value=''; addMessage(text,'user'); history.push({role:'user',content:text}); setStatus('A preparar resposta…');
  const local=localAnswer(text);
  const reply=local || await askAI(text);
  addMessage(reply,'assistant'); history.push({role:'assistant',content:reply}); speak(reply); setStatus('Pronto para conversar');
}
async function startListening() {
  if(listening){try{await SpeechRecognition.stop()}catch{} listening=false; $('micBtn').classList.remove('active'); setStatus('Pronto para conversar'); return;}
  try {
    const available=await SpeechRecognition.available();
    if(!available.available) throw new Error('O reconhecimento de voz não está disponível neste dispositivo.');
    const permission=await SpeechRecognition.requestPermissions();
    if(permission.speechRecognition!=='granted') throw new Error('É necessário permitir o acesso ao microfone.');
    listening=true; $('micBtn').classList.add('active'); setStatus('Estou a ouvir… fala agora',true);
    const result=await SpeechRecognition.start({language:'pt-PT',maxResults:1,partialResults:false,popup:true,prompt:'Fala com o AppKota AI'});
    listening=false; $('micBtn').classList.remove('active');
    const phrase=result.matches?.[0];
    if(phrase) await send(phrase); else setStatus('Não consegui perceber. Tenta novamente.');
  } catch(error) { listening=false; $('micBtn').classList.remove('active'); setStatus('Pronto para conversar'); addMessage(error.message||'Não foi possível iniciar o microfone.','assistant'); }
}
$('sendBtn').addEventListener('click',()=>send());
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
$('micBtn').addEventListener('click',startListening);
document.querySelectorAll('.suggestion').forEach(b=>b.addEventListener('click',()=>send(b.dataset.prompt)));
$('settingsBtn').onclick=()=>{$('apiEndpoint').value=settings.endpoint;$('speakToggle').checked=settings.speak;$('settings').classList.remove('hidden');};
$('closeSettings').onclick=()=>$('settings').classList.add('hidden');
$('saveSettings').onclick=()=>{settings.endpoint=$('apiEndpoint').value.trim();settings.speak=$('speakToggle').checked;localStorage.setItem(STORE,JSON.stringify(settings));$('settingsStatus').textContent='Definições guardadas neste dispositivo.';};
$('helpBtn').onclick=()=>send('Que comandos podes executar?');
$('remindersBtn').onclick=()=>{const items=JSON.parse(localStorage.getItem('appkota_ai_reminders')||'[]');addMessage(items.length?'Os teus lembretes guardados:\n'+items.map((x,i)=>(i+1)+'. '+x.text).join('\n'):'Ainda não tens lembretes guardados.','assistant');};
(async()=>{try{const result=await SpeechRecognition.available();speechAvailable=result.available;if(!speechAvailable)setStatus('Voz indisponível neste dispositivo — podes escrever');}catch{setStatus('Pronto para conversar');}})();