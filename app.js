// Teacher Hours Manager — vanilla JS
const LS_KEY = 'teacher_hours_v1';

const defaultState = {
  language: 'en',
  exchangeRate: 15000,
  institutes: [],
  entries: []
};

let state = loadState();

function uid(prefix='id'){return prefix+Math.random().toString(36).slice(2,9)}
function saveState(){localStorage.setItem(LS_KEY, JSON.stringify(state))}
function loadState(){try{const s=JSON.parse(localStorage.getItem(LS_KEY));return s? s: structuredClone(defaultState)}catch(e){return structuredClone(defaultState)}}
function formatCurrency(value, currency){
  if(currency==='USD') return '$'+Number(value).toFixed(2);
  return Number(value).toLocaleString() + ' LBP';
}

const I18 = {
  en:{appTitle:'Teacher Hours Manager', appTitleShort:'HoursManager', subTitle:'Choose language and add institutes', language:'Language', exchange:'LBP → USD rate (set to your preferred)', institutes:'Institutes', addInstitute:'Add institute', start:'Start', enterEntry:'Enter session', date:'Date', institute:'Institute', hours:'Hours (or sessions)', note:'Note', save:'Save', privateSummary:'Private institutes — Monthly', month:'Month', officialSummary:'Official institutes — Monthly & Annual', schoolYear:'School year (all months saved)', entries:'Entries (editable)', settings:'Settings'},
  ar:{appTitle:'إدارة ساعات التدريس', appTitleShort:'ساعاتي', subTitle:'اختر اللغة وأدخل معاهدك للبدء', language:'اللغة', exchange:'سعر الصرف (LBP → USD)', institutes:'المعاهد', addInstitute:'أضف معهد', start:'ابدأ', enterEntry:'إدخال حصة', date:'التاريخ', institute:'المعهد', hours:'عدد الحصص / الساعات', note:'ملاحظة', save:'حفظ', privateSummary:'المعاهد الخاصة — شهري', month:'الشهر', officialSummary:'المعاهد الرسمية — شهري و سنوي', schoolYear:'العام الدراسي (جميع الشهور المحفوظة)', entries:'الإدخالات (قابلة للتعديل)', settings:'الإعدادات'},
  fr:{appTitle:'Gestion des heures', appTitleShort:'Heures', subTitle:'Choisissez la langue et ajoutez des instituts', language:'Langue', exchange:'Taux LBP → USD', institutes:'Instituts', addInstitute:'Ajouter institut', start:'Démarrer', enterEntry:'Ajouter séance', date:'Date', institute:'Institut', hours:'Heures (ou séances)', note:'Note', save:'Enregistrer', privateSummary:'Instituts privés — Mensuel', month:'Mois', officialSummary:'Instituts officiels — Mensuel & Annuel', schoolYear:'Année scolaire (tous les mois sauvegardés)', entries:'Entrées (modifiable)', settings:'Paramètres'}
}

function t(key){return I18[state.language][key] || key}

const pageLang = document.getElementById('page-language')
const langSelect = document.getElementById('langSelect')
const exchangeRateInput = document.getElementById('exchangeRate')
const institutesList = document.getElementById('institutesList')
const addInstituteBtn = document.getElementById('addInstituteBtn')
const toMainBtn = document.getElementById('toMainBtn')

const pageMain = document.getElementById('page-main')
const entryInstitute = document.getElementById('entryInstitute')
const entryDate = document.getElementById('entryDate')
const entryHours = document.getElementById('entryHours')
const entryNote = document.getElementById('entryNote')
const saveEntryBtn = document.getElementById('saveEntryBtn')

const monthPicker = document.getElementById('monthPicker')
const monthPickerOfficial = document.getElementById('monthPickerOfficial')
const privateSummary = document.getElementById('privateSummary')
const officialSummary = document.getElementById('officialSummary')
const officialYearSummary = document.getElementById('officialYearSummary')
const entriesList = document.getElementById('entriesList')

const btnExport = document.getElementById('btnExport')
const btnImport = document.getElementById('btnImport')
const importFile = document.getElementById('importFile')
const btnSettings = document.getElementById('btnSettings')
const modal = document.getElementById('modal')
const exchangeRateModal = document.getElementById('exchangeRateModal')
const saveSettings = document.getElementById('saveSettings')
const closeModal = document.getElementById('closeModal')

const instituteRowTpl = document.getElementById('instituteRowTpl')

function init(){
  applyLanguage()
  renderInstitutesEditor()
  renderInstituteSelect()
  renderEntries()
  exchangeRateInput.value = state.exchangeRate
  monthPicker.value = (new Date()).toISOString().slice(0,7)
  monthPickerOfficial.value = monthPicker.value
}

function applyLanguage(){
  document.documentElement.lang = state.language
  if(state.language === 'ar') document.body.classList.add('rtl')
  else document.body.classList.remove('rtl')
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const k = el.getAttribute('data-i18n')
    el.textContent = t(k)
  })
}

function renderInstitutesEditor(){
  institutesList.innerHTML = ''
  state.institutes.forEach(inst => {
    const row = instituteRowTpl.content.cloneNode(true)
    const r = row.querySelector('.institute-row')
    r.querySelector('.inst-name').value = inst.name
    r.querySelector('.inst-type').value = inst.type
    r.querySelector('.inst-currency').value = inst.currency
    r.querySelector('.inst-rate').value = inst.rate
    r.querySelector('.remove-inst').addEventListener('click', ()=>{
      state.institutes = state.institutes.filter(x=>x.id!==inst.id); saveState(); renderInstitutesEditor(); renderInstituteSelect();
    })
    r.querySelector('.inst-name').addEventListener('input', (e)=>{inst.name=e.target.value; saveState(); renderInstituteSelect()})
    r.querySelector('.inst-type').addEventListener('change', (e)=>{inst.type=e.target.value; saveState(); renderInstituteSelect();})
    r.querySelector('.inst-currency').addEventListener('input', (e)=>{inst.currency=e.target.value; saveState(); renderInstituteSelect();})
    r.querySelector('.inst-rate').addEventListener('input', (e)=>{inst.rate=Number(e.target.value); saveState(); renderInstituteSelect();})

    institutesList.appendChild(row)
  })
}

addInstituteBtn.addEventListener('click', ()=>{
  const inst = {id:uid('inst_'), name:'New Institute', type:'private', currency:'LBP', rate:0}
  state.institutes.push(inst); saveState(); renderInstitutesEditor(); renderInstituteSelect();
})

function renderInstituteSelect(){
  entryInstitute.innerHTML = ''
  state.institutes.forEach(i=>{
    const opt = document.createElement('option'); opt.value=i.id; opt.textContent = `${i.name} (${i.type}) — ${i.rate} ${i.currency}`
    entryInstitute.appendChild(opt)
  })
}

saveEntryBtn.addEventListener('click', ()=>{
  if(!entryDate.value || !entryInstitute.value) return alert('Please choose date and institute')
  const e = {id:uid('e_'), date:entryDate.value, instituteId:entryInstitute.value, hours: Number(entryHours.value), note: entryNote.value}
  state.entries.push(e); saveState(); renderEntries(); renderSummaries();
  entryHours.value = 1; entryNote.value=''
})

function renderEntries(){
  entriesList.innerHTML=''
  const sorted = state.entries.slice().sort((a,b)=> new Date(b.date)-new Date(a.date))
  sorted.forEach(en=>{
    const inst = state.institutes.find(i=>i.id===en.instituteId) || {name:'(deleted)'}
    const div = document.createElement('div'); div.className='entry'
    div.innerHTML = `<div><strong>${inst.name}</strong><div>${en.date} • ${en.hours} hrs • ${en.note||''}</div></div>
    <div>
      <button data-id="${en.id}" class="edit">Edit</button>
      <button data-id="${en.id}" class="del">Delete</button>
    </div>`
    entriesList.appendChild(div)
  })
  entriesList.querySelectorAll('.del').forEach(b=>b.addEventListener('click', (ev)=>{
    const id = ev.target.dataset.id
    if(!confirm('Delete entry?')) return
    state.entries = state.entries.filter(x=>x.id!==id); saveState(); renderEntries(); renderSummaries();
  }))
  entriesList.querySelectorAll('.edit').forEach(b=>b.addEventListener('click', (ev)=>{
    const id = ev.target.dataset.id
    const en = state.entries.find(x=>x.id===id)
    if(!en) return
    const newHours = prompt('Hours', en.hours)
    if(newHours!==null){ en.hours = Number(newHours); saveState(); renderEntries(); renderSummaries(); }
  }))
}

function monthKeyFromInput(v){ return v || (new Date()).toISOString().slice(0,7) }

function renderSummaries(){
  const month = monthKeyFromInput(monthPicker.value)
  const entriesForMonth = state.entries.filter(e=> e.date.slice(0,7)===month)
  const privateInstIds = state.institutes.filter(i=>i.type==='private').map(i=>i.id)
  const privateEntries = entriesForMonth.filter(e=> privateInstIds.includes(e.instituteId))

  const byInst = {}
  privateEntries.forEach(e=>{
    const inst = state.institutes.find(i=>i.id===e.instituteId)
    if(!inst) return
    byInst[inst.id] = byInst[inst.id] || {inst, hours:0, amountLBP:0, amountUSD:0}
    byInst[inst.id].hours += e.hours
    if(inst.currency==='USD') byInst[inst.id].amountUSD += e.hours * inst.rate
    else byInst[inst.id].amountLBP += e.hours * inst.rate
  })

  privateSummary.innerHTML = ''
  let totalUSD=0
  Object.values(byInst).forEach(b=>{
    const usdFromLBP = b.amountLBP / state.exchangeRate
    const totalInstUSD = b.amountUSD + usdFromLBP
    totalUSD += totalInstUSD
    const el = document.createElement('div')
    el.innerHTML = `<strong>${b.inst.name}</strong> — ${b.hours} hrs — ${formatCurrency(b.amountLBP, 'LBP')} + ${formatCurrency(b.amountUSD,'USD')} = ${formatCurrency(totalInstUSD,'USD')}`
    privateSummary.appendChild(el)
  })
  const totEl = document.createElement('div'); totEl.style.marginTop='8px'; totEl.innerHTML=`<strong>Total (private, month)</strong>: ${formatCurrency(totalUSD,'USD')}`
  privateSummary.appendChild(totEl)

  const monthOff = monthKeyFromInput(monthPickerOfficial.value)
  const entriesOffMonth = state.entries.filter(e=> e.date.slice(0,7)===monthOff)
  const officialInstIds = state.institutes.filter(i=>i.type==='official').map(i=>i.id)
  const officialEntries = entriesOffMonth.filter(e=> officialInstIds.includes(e.instituteId))
  const byInstOff = {}
  officialEntries.forEach(e=>{
    const inst = state.institutes.find(i=>i.id===e.instituteId)
    if(!inst) return
    byInstOff[inst.id] = byInstOff[inst.id] || {inst, hours:0, amountLBP:0, amountUSD:0}
    byInstOff[inst.id].hours += e.hours
    if(inst.currency==='USD') byInstOff[inst.id].amountUSD += e.hours * inst.rate
    else byInstOff[inst.id].amountLBP += e.hours * inst.rate
  })

  officialSummary.innerHTML=''
  Object.values(byInstOff).forEach(b=>{
    const usdFromLBP = b.amountLBP / state.exchangeRate
    const totalInstUSD = b.amountUSD + usdFromLBP
    const el = document.createElement('div')
    el.innerHTML = `<strong>${b.inst.name}</strong> — ${b.hours} hrs — ${formatCurrency(totalInstUSD,'USD')}`
    officialSummary.appendChild(el)
  })

  const allOfficialEntries = state.entries.filter(e => officialInstIds.includes(e.instituteId))
  const yearByInst = {}
  allOfficialEntries.forEach(e=>{
    const inst = state.institutes.find(i=>i.id===e.instituteId)
    if(!inst) return
    yearByInst[inst.id] = yearByInst[inst.id] || {inst, hours:0, amountLBP:0, amountUSD:0}
    yearByInst[inst.id].hours += e.hours
    if(inst.currency==='USD') yearByInst[inst.id].amountUSD += e.hours * inst.rate
    else yearByInst[inst.id].amountLBP += e.hours * inst.rate
  })
  officialYearSummary.innerHTML=''
  Object.values(yearByInst).forEach(b=>{
    const usdFromLBP = b.amountLBP / state.exchangeRate
    const totalInstUSD = b.amountUSD + usdFromLBP
    const el = document.createElement('div')
    el.innerHTML = `<strong>${b.inst.name}</strong> — ${b.hours} hrs — ${formatCurrency(totalInstUSD,'USD')}`
    officialYearSummary.appendChild(el)
  })
}

btnExport.addEventListener('click', ()=>{
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href=url; a.download='teacher_hours_backup.json'; a.click(); URL.revokeObjectURL(url)
})

btnImport.addEventListener('click', ()=>importFile.click())
importFile.addEventListener('change', async (e)=>{
  const f = e.target.files[0]; if(!f) return
  const text = await f.text(); try{ const obj = JSON.parse(text); state = obj; saveState(); init(); renderSummaries(); alert('Imported') }catch(err){alert('Invalid file')}
})

btnSettings.addEventListener('click', ()=>{
  exchangeRateModal.value = state.exchangeRate
  modal.classList.remove('hidden')
})
closeModal.addEventListener('click', ()=> modal.classList.add('hidden'))
saveSettings.addEventListener('click', ()=>{
  state.exchangeRate = Number(exchangeRateModal.value) || state.exchangeRate; saveState(); modal.classList.add('hidden'); renderSummaries();
})

langSelect.addEventListener('change', ()=>{ state.language = langSelect.value; saveState(); applyLanguage() })
exchangeRateInput.addEventListener('change', ()=>{ state.exchangeRate = Number(exchangeRateInput.value); saveState(); renderSummaries() })

toMainBtn.addEventListener('click', ()=>{
  if(state.institutes.length===0){ alert('Please add at least one institute'); return }
  pageLang.classList.remove('active'); pageMain.classList.add('active');
})

monthPicker.addEventListener('change', renderSummaries)
monthPickerOfficial.addEventListener('change', renderSummaries)

init(); renderSummaries();

if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').then(()=>console.log('sw registered')).catch(()=>{})
}
