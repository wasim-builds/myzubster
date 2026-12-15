import React,{useState,useEffect,useCallback,useMemo,useRef}from'react';
import WalletHubPanel from'../components/WalletHubPanel';
import{trackConversion,trackConversionOnce}from'../analytics/conversionAnalytics';
import{getLanguage,LANGUAGE_NAMES,setLanguage}from'../i18n';

const categories=['health_products','electronics','kefir_culture_donation','seeds','plants','produce','clothing','accessories','event_equipment','tools','services','development_services','digital_services','event_support','agriculture_support','art','wellness','knowledge','help_request','university_course','thesis_project','research_project','internship','volunteering','pet_adoption','pet_lost_found','pet_services'];
const demoCategories=[...categories];
const currencies=['FREE','BARTER','EUR','MYZ','ETH','BTC','XMR','TARI'];
const DEMO_SELLERS=[
  {"id": "demo-electronics", "icon": "🔌", "name": "Electronics Repair Parts Demo", "category": "electronics", "location": "Italia", "offer": "Componenti elettronici riutilizzabili", "description": "Esempio di componenti recuperati con stato e compatibilità dichiarati.", "price": "10 EUR", "requests": 0, "availability": "Da concordare", "details": [["Stato", "Recuperato e verificato"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-kefir-culture", "icon": "🥛", "name": "Kefir Culture Donation Demo", "category": "kefir_culture_donation", "location": "Italia", "offer": "Dono di grani di kefir d’acqua", "description": "Dono gratuito dimostrativo con istruzioni di conservazione e limiti di sicurezza.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Tipo", "Kefir d’acqua"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-development", "icon": "🧑‍💻", "name": "Open Source Development Demo", "category": "development_services", "location": "Italia", "offer": "Revisione di una pull request", "description": "Servizio dimostrativo di revisione tecnica con repository e obiettivi concordati.", "price": "30 EUR", "requests": 0, "availability": "Da concordare", "details": [["Output", "Commenti di revisione"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-digital-services", "icon": "💻", "name": "Digital Services & Skills Demo", "category": "digital_services", "location": "Italia / Remoto", "offer": "Consulenza tecnica, script e sviluppo software", "description": "Esempio dimostrativo di competenze digitali e servizi software con ambito concordato.", "price": "40 EUR", "requests": 0, "availability": "Remoto", "details": [["Competenza", "Sviluppo web e automazione"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-event-support", "icon": "🎛️", "name": "Event Support Demo", "category": "event_support", "location": "Italia", "offer": "Supporto audio per un evento", "description": "Esempio di assistenza tecnica con disponibilità e dotazione dichiarate.", "price": "50 EUR", "requests": 0, "availability": "Da concordare", "details": [["Attività", "Supporto tecnico audio"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-agriculture", "icon": "🌱", "name": "Community Garden Support Demo", "category": "agriculture_support", "location": "Italia", "offer": "Supporto per un orto condiviso", "description": "Esempio di collaborazione locale per semina e manutenzione di un orto.", "price": "BARTER", "requests": 0, "availability": "Da concordare", "details": [["Attività", "Semina e manutenzione"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-knowledge", "icon": "📚", "name": "Knowledge Contribution Demo", "category": "knowledge", "location": "Italia", "offer": "Guida con fonti e metodo dichiarati", "description": "Contributo dimostrativo documentato; la presenza di una fonte non certifica competenze o risultati.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Provenienza", "Fonti dichiarate"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-art", "icon": "🎨", "name": "Community Poster Art Demo", "category": "art", "location": "Italia", "offer": "Grafica per locandina comunitaria", "description": "Proposta dimostrativa di grafica condivisa; licenza e file sorgente concordati direttamente.", "price": "25 EUR", "requests": 0, "availability": "Da concordare", "details": [["Formato", "Vettoriale + PNG"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-clothing", "icon": "👕", "name": "Recycled Fabric Tote Demo", "category": "clothing", "location": "Italia", "offer": "Borse in tessuto riciclato", "description": "Esempio di borse artigianali da tessuti di recupero.", "price": "12 EUR", "requests": 0, "availability": "Da concordare", "details": [["Materiale", "Cotone riciclato"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-accessories", "icon": "🎒", "name": "Handmade Patch & Pins Demo", "category": "accessories", "location": "Italia", "offer": "Patch e spille autoprodotte", "description": "Piccola serie dimostrativa per eventi e merchandising etico.", "price": "5 EUR", "requests": 0, "availability": "Da concordare", "details": [["Lotto", "Serie limitata"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-wellness", "icon": "🌿", "name": "Herbal Tea Blend Demo", "category": "wellness", "location": "Italia", "offer": "Miscela di erbe per infuso", "description": "Preparazione artigianale dimostrativa; non è un integratore o presidio medico.", "price": "BARTER", "requests": 0, "availability": "Da concordare", "details": [["Ingredienti", "Menta, melissa"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-health", "icon": "🧴", "name": "Natural Soap Bar Demo", "category": "health_products", "location": "Italia", "offer": "Sapone naturale non medicale", "description": "Sapone artigianale vegetale per igiene personale; non è un presidio medico o terapeutico.", "price": "6 EUR", "requests": 0, "availability": "Da concordare", "details": [["Base", "Olio d’oliva"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-seeds", "icon": "🌰", "name": "Heirloom Tomato Seeds Demo", "category": "seeds", "location": "Italia", "offer": "Semi di pomodoro antico", "description": "Varietà riproducibile da orto biologico; solo scambio non commerciale.", "price": "BARTER", "requests": 0, "availability": "Da concordare", "details": [["Varietà", "Cuore di bue"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-plants", "icon": "🪴", "name": "Spider Plant Propagation Demo", "category": "plants", "location": "Italia", "offer": "Talee radicate di Chlorophytum", "description": "Piante da interno facili da coltivare e propagate in modo naturale.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Specie", "Chlorophytum comosum"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-produce", "icon": "🥕", "name": "Seasonal Garden Veggie Box Demo", "category": "produce", "location": "Italia", "offer": "Cassetta di ortaggi di stagione", "description": "Raccolta locale da orto condiviso; disponibilità limitata.", "price": "15 EUR", "requests": 0, "availability": "Da concordare", "details": [["Composizione", "Ortaggi misti"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-tools", "icon": "🛠️", "name": "Tool Sharing & Lending Demo", "category": "tools", "location": "Italia", "offer": "Condivisione trapano e avvitatore", "description": "Prestito di attrezzi per piccole riparazioni domestiche.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Condizione", "Riconsegna integra"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-services", "icon": "🤝", "name": "Neighborhood Moving Help Demo", "category": "services", "location": "Italia", "offer": "Aiuto trasloco e carico", "description": "Supporto tra vicini per carichi pesanti; orari concordati.", "price": "BARTER", "requests": 0, "availability": "Da concordare", "details": [["Disponibilità", "Fine settimana"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-event-equipment", "icon": "🎪", "name": "Pop-up Gazebo & Cables Demo", "category": "event_equipment", "location": "Italia", "offer": "Gazebo e prolunghe per banchetti", "description": "Dotazione per mercatini ed eventi all'aperto.", "price": "20 EUR", "requests": 0, "availability": "Da concordare", "details": [["Dimensioni", "3x3 metri"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-help-request", "icon": "🫶", "name": "Community Help Request Demo", "category": "help_request", "location": "Italia", "offer": "Richiesta volontari per pulizia parco", "description": "Iniziativa civica aperta; guanti e sacchi forniti in loco.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Luogo", "Parco cittadino"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-university-course", "icon": "🎓", "name": "Peer Study Group Demo", "category": "university_course", "location": "Italia", "offer": "Gruppo studio algoritmi e strutture dati", "description": "Sessioni collaborative di ripasso ed esercizi d'esame.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Materia", "Informatica"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-thesis-project", "icon": "📘", "name": "Thesis Research Survey Demo", "category": "thesis_project", "location": "Italia", "offer": "Questionario anonimo per tesi magistrale", "description": "Ricerca su economia circolare e piattaforme comunitarie.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Target", "Utenti della piattaforma"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-research-project", "icon": "🔬", "name": "Open Soil Sensor Pilot Demo", "category": "research_project", "location": "Italia", "offer": "Test sensori umidità suolo fai-da-te", "description": "Progetto pilota per monitoraggio consumi idrici in orti urbani.", "price": "BARTER", "requests": 0, "availability": "Da concordare", "details": [["Tecnologia", "ESP32 + Open Hardware"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-internship", "icon": "🧪", "name": "Lab Practice Project Demo", "category": "internship", "location": "Italia", "offer": "Progetto pratico di sviluppo web", "description": "Mentoring dimostrativo con compiti guidati e revisione codice.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Impegno", "4 ore settimanali"], ["Modalità", "Solo dimostrativa"]]},
  {"id": "demo-volunteering", "icon": "🙌", "name": "Animal Shelter Volunteering Demo", "category": "volunteering", "location": "Italia", "offer": "Supporto al rifugio per cani locale", "description": "Turni di pulizia e passeggiate educative per cani in attesa di adozione.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Impegno", "Fine settimana"], ["Modalità", "Solo dimostrativa"], ["Requisiti", "Maggiore età"]]},
  {"id": "demo-pet-adoption", "icon": "🐾", "name": "Rescue Kitten Adoption Demo", "category": "pet_adoption", "location": "Italia", "offer": "Adozione responsabile gattino trovato", "description": "Adozione consapevole con colloquio pre-affido; sterilizzazione richiesta.", "price": "FREE", "requests": 0, "availability": "Da concordare", "details": [["Età", "3 mesi"], ["Modalità", "Solo dimostrativa"], ["Stato", "Svezzato e vaccinato"]]},
  {"id": "demo-pet-lost-found", "icon": "🔎", "name": "Lost Tabby Cat Notice Demo", "category": "pet_lost_found", "location": "Rimini", "offer": "Segnalazione gatto smarrito zona marina", "description": "Gatto tigrato maschio con collarino rosso; contattare per avvistamenti.", "price": "FREE", "requests": 0, "availability": "Immediata", "details": [["Zona", "Rimini Marina Centro"], ["Modalità", "Solo dimostrativa"], ["Microchip", "Presente"]]},
  {"id": "demo-pet-services", "icon": "🩺", "name": "Neighborhood Dog Walking Demo", "category": "pet_services", "location": "Italia", "offer": "Dog walking e visite a domicilio", "description": "Servizio di supporto per chi lavora; esperienza decennale con cani di taglia media.", "price": "10 EUR", "requests": 0, "availability": "Da concordare", "details": [["Zona", "Quartiere locale"], ["Modalità", "Solo dimostrativa"], ["Esperienza", "Certificata"]]}
];

const DEMO_IMAGES={
  'demo-electronics':'https://images.unsplash.com/photo-1597733336794-12d05021d510?auto=format&fit=crop&w=1200&q=80',
  'demo-kefir-culture':'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1200&q=80',
  'demo-development':'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
  'demo-digital-services':'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  'demo-event-support':'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
  'demo-agriculture':'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80',
  'demo-knowledge':'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80',
  'demo-art':'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
  'demo-clothing':'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=80',
  'demo-accessories':'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?auto=format&fit=crop&w=1200&q=80',
  'demo-wellness':'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
  'demo-health':'https://images.unsplash.com/photo-1607006314349-43485746b4f7?auto=format&fit=crop&w=1200&q=80',
  'demo-seeds':'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=80',
  'demo-plants':'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=80',
  'demo-produce':'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80',
  'demo-tools':'https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?auto=format&fit=crop&w=1200&q=80',
  'demo-services':'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'demo-event-equipment':'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
  'demo-help-request':'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80',
  'demo-university-course':'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  'demo-thesis-project':'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
  'demo-research-project':'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
  'demo-internship':'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  'demo-volunteering':'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80',
  'demo-pet-adoption':'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=1200&q=80',
  'demo-pet-lost-found':'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1200&q=80',
  'demo-pet-services':'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80'
};

function demoPaymentMode(price=''){if(price==='FREE')return'FREE';if(price==='BARTER')return'BARTER';if(/MYZ/i.test(price))return'MYZ';if(/EUR|€/i.test(price))return'EUR';return'OTHER'}
function filterDemoSellers(rows,{category='',location='',query='',payment=''}){const q=query.trim().toLowerCase(),place=location.trim().toLowerCase();return rows.filter(row=>(!category||row.category===category)&&(!place||row.location.toLowerCase().includes(place))&&(!payment||demoPaymentMode(row.price)===payment)&&(!q||[row.name,row.offer,row.description,row.category,row.location].some(v=>String(v||'').toLowerCase().includes(q))))}
function isDemoDeepLink(search=''){return new URLSearchParams(search).get('demo')==='1'}
function getInitialCategory(search=''){return new URLSearchParams(search||window.location.search).get('category')||''}
function resolveFilterCategories(category,catalog=[],standard=categories){return[...new Set([...(category?[category]:[]),...standard,...catalog])]}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES_PER_LISTING = 5;

function validateImageFile(file) {
  if (!file) return { valid: false, error: 'FILE_EMPTY', message: 'No file provided' };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'INVALID_TYPE', message: 'Only JPEG, PNG and WebP are allowed' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'SIZE_EXCEEDED', message: 'Image exceeds 5MB limit' };
  }
  if (file.size === 0) {
    return { valid: false, error: 'EMPTY_FILE', message: 'Image file is empty' };
  }
  return { valid: true };
}

function normalizeSelectedImages(currentImages = [], newFiles = []) {
  const remainingSlots = MAX_IMAGES_PER_LISTING - currentImages.length;
  if (remainingSlots <= 0) return { images: currentImages, rejectedCount: newFiles.length };

  const validNew = [];
  let rejectedCount = 0;

  for (const file of Array.from(newFiles)) {
    if (validNew.length >= remainingSlots) {
      rejectedCount++;
      continue;
    }
    const check = validateImageFile(file);
    if (!check.valid) {
      rejectedCount++;
      continue;
    }
    const previewUrl = typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '';
    validNew.push({
      file,
      previewUrl,
      url: null,
      alt: file.name ? file.name.replace(/\.[^/.]+$/, '') : '',
      isCover: currentImages.length === 0 && validNew.length === 0
    });
  }

  const updated = [...currentImages, ...validNew];
  if (updated.length > 0 && !updated.some(img => img.isCover)) {
    updated[0].isCover = true;
  }
  return { images: updated, rejectedCount };
}

function selectCoverImage(images = [], targetIndex = 0) {
  return images.map((img, idx) => ({
    ...img,
    isCover: idx === targetIndex
  }));
}

function removeSelectedImage(images = [], targetIndex = 0) {
  const filtered = images.filter((_, idx) => idx !== targetIndex);
  if (filtered.length > 0 && !filtered.some(img => img.isCover)) {
    filtered[0].isCover = true;
  }
  return filtered;
}

const BASE_COPY={
  title:'Publish your offer and receive real requests',
  intro:'Create a Seller space for products, services or projects. Browsing stays free.',
  seller:'Open your MyZubster Seller space',
  activate:'Become a Seller · Free',
  active:'Seller active',
  publish:'Publish listing',
  close:'Close',
  desc:'Description',
  place:'Location',
  price:'Price',
  send:'Publish',
  all:'All categories',
  filter:'Filter location',
  refresh:'Refresh',
  loading:'Loading listings…',
  empty:'No public listings yet',
  first:'You can be the first to publish one.',
  request:'Request',
  free:'Free',
  barter:'Barter',
  login:'Sign in before becoming a Seller.',
  activating:'Activating your free Seller profile…',
  published:'Listing published.',
  why:'What you get',
  benefits:['Publish products, services and projects','Manage listings and availability','Receive requests from the community','Build reputation from completed exchanges'],
  buyer:'Buying and discovering stays free.',
  terms:'Publish for free. Payment onboarding starts only when you have a real paid transaction or request a payout. MyZubster commission on eligible paid transactions: 2%. Listings support EUR and direct crypto (BTC, ETH, XMR, MYZ); escrow and checkout are inactive without tests.',
  fromZorgax:'Zorgax brought you here: turn your idea into a real Seller space.',
  success:'Seller activated for free. Publish now; payment setup is requested only when you start earning.',
  cohort:'Founding Seller cohort',
  cohortText:'We are forming the first group of real offers and measuring verifiable requests. No sales are promised.',
  wallet:'Wallets and digital payments',
  formTitle:'Title',
  myListings:'My listings',
  edit:'Edit',
  editListing:'Edit listing',
  saveChanges:'Save changes',
  updated:'Listing updated successfully.',
  cancel:'Cancel',
  activeCategoryFilter:'Active category filter',
  clearFilter:'Show all categories',
  loadMore:'Load more listings',
  loadingMore:'Loading more listings…',
  photos:'Photos (up to 5)',
  uploadPhotos:'Select photos',
  coverPhoto:'Cover photo',
  setCover:'Set as cover',
  removePhoto:'Remove photo',
  invalidImage:'Only JPEG, PNG or WebP images up to 5MB are allowed.',
  maxPhotosReached:'Maximum 5 photos allowed per listing.',
  uploading:'Uploading photos…',
  demoTitle:'Marketplace Demo v2',
  demoNote:'Interactive demonstration profiles. Demo listings are sample content and never create real transactions.',
  demoBadge:'DEMO',
  demoOffer:'Example offer',
  demoRequests:'simulated requests',
  demoTry:'Create your real Seller',
  demoSearch:'Search demos',
  demoPayment:'Demo payment type',
  demoAllPayments:'All demo modes',
  demoDetails:'Open demo',
  demoAvailability:'Availability',
  demoRequest:'Try request flow',
  demoWarning:'DEMO ONLY — no order, payment, message or personal data is created.',
  demoReview:'Review simulated request',
  demoConfirm:'Confirm simulated request',
  demoConfirmed:'Demo request confirmed locally. Nothing was sent and no payment was created.',
  demoBack:'Back to demos',
  demoLocalReview:'This confirmation changes only the demo state in your browser.',
  noDemoMatches:'No demo matches the selected filters.',
  closeDemo:'Close demo',
  newCategory:'Create category',
  categoryName:'Category name',
  categoryDescription:'What should this category contain?',
  categorySubmit:'Send category proposal',
  categoryPending:'Category created for your listings. It becomes globally selectable after approval.',
  knowledge:'Share knowledge',
  knowledgeTitle:'Share a knowledge contribution',
  knowledgeCategory:'Knowledge category',
  knowledgeDescription:'Explain the know-how, method, guide or practical knowledge you want to share',
  knowledgeReference:'Public source/reference (optional)',
  knowledgeSubmit:'Send for review',
  knowledgeSaved:'Knowledge saved for review. No MYZ reward is automatic.',
  knowledgeNotice:'Knowledge contributions are reviewed separately. Creating one does not automatically award MYZ.'
};

const C={
  en:BASE_COPY,
  it:{
    ...BASE_COPY,
    title:'Pubblica la tua offerta e ricevi richieste reali',
    intro:'Crea uno spazio Seller per prodotti, servizi o progetti. Il Marketplace resta gratuito per chi cerca e acquista.',
    seller:'Apri il tuo spazio Seller MyZubster',
    activate:'Diventa Seller gratis',
    active:'Seller attivo',
    publish:'Pubblica annuncio',
    close:'Chiudi',
    desc:'Descrizione',
    place:'Località',
    price:'Prezzo',
    send:'Pubblica',
    all:'Tutte le categorie',
    filter:'Filtra località',
    refresh:'Aggiorna',
    loading:'Caricamento annunci…',
    empty:'Nessun annuncio pubblico ancora',
    first:'Puoi pubblicare il primo annuncio.',
    request:'Richiedi',
    free:'Gratis',
    barter:'Baratto',
    login:'Accedi prima di diventare Seller.',
    activating:'Attivazione del profilo Seller gratuito…',
    published:'Annuncio pubblicato.',
    why:'Cosa puoi fare',
    benefits:['Pubblicare prodotti, servizi e progetti','Gestire annunci e disponibilità','Ricevere richieste dalla comunità','Costruire reputazione con gli scambi conclusi'],
    buyer:'Acquistare e scoprire il Marketplace resta gratuito.',
    terms:'Pubblica gratis. L’onboarding pagamenti parte solo al primo guadagno reale o se richiedi un payout. Commissione MyZubster sulle transazioni pagate idonee: 2%. Gli annunci supportano EUR e pagamenti crypto diretti (BTC, ETH, XMR, MYZ); escrow e checkout sono inattivi senza test.',
    fromZorgax:'Ti ha portato qui Zorgax: trasforma la tua idea in uno spazio Seller reale.',
    success:'Seller attivato gratis. Imposti i pagamenti solo quando inizi a guadagnare.',
    cohort:'Coorte Founding Seller',
    cohortText:'Stiamo formando il primo gruppo di offerte reali e misuriamo richieste verificabili. Nessuna vendita è promessa.',
    wallet:'Wallet e pagamenti digitali',
    formTitle:'Titolo',
    myListings:'I miei annunci',
    edit:'Modifica',
    editListing:'Modifica annuncio',
    saveChanges:'Salva modifiche',
    updated:'Annuncio aggiornato con successo.',
    cancel:'Annulla',
    activeCategoryFilter:'Filtro categoria attivo',
    clearFilter:'Mostra tutte le categorie',
    loadMore:'Carica altri annunci',
    loadingMore:'Caricamento altri annunci…',
    photos:'Foto (fino a 5)',
    uploadPhotos:'Seleziona foto',
    coverPhoto:'Foto di copertina',
    setCover:'Imposta come copertina',
    removePhoto:'Rimuovi foto',
    invalidImage:'Sono ammesse solo immagini JPEG, PNG o WebP fino a 5MB.',
    maxPhotosReached:'Massimo 5 foto consentite per annuncio.',
    uploading:'Caricamento foto in corso…',
    demoTitle:'Marketplace Demo v2',
    demoNote:'Profili dimostrativi interattivi. Gli annunci demo sono contenuti di esempio e non generano transazioni reali.',
    demoBadge:'DEMO',
    demoOffer:'Offerta di esempio',
    demoRequests:'richieste simulate',
    demoTry:'Crea il tuo Seller reale',
    demoSearch:'Cerca demo',
    demoPayment:'Tipo pagamento demo',
    demoAllPayments:'Tutte le modalità',
    demoDetails:'Apri demo',
    demoAvailability:'Disponibilità',
    demoRequest:'Prova il flusso di richiesta',
    demoWarning:'SOLO DIMOSTRAZIONE — non viene creato alcun ordine, pagamento, messaggio o dato personale.',
    demoReview:'Rivedi la richiesta simulata',
    demoConfirm:'Conferma richiesta simulata',
    demoConfirmed:'Richiesta demo confermata solo localmente. Nulla è stato inviato e nessun pagamento è stato creato.',
    demoBack:'Torna alle demo',
    demoLocalReview:'Questa conferma modifica solo lo stato demo nel tuo browser.',
    noDemoMatches:'Nessuna demo corrisponde ai filtri selezionati.',
    closeDemo:'Chiudi demo',
    newCategory:'Crea categoria',
    categoryName:'Nome categoria',
    categoryDescription:'Cosa dovrebbe contenere questa categoria?',
    categorySubmit:'Invia proposta categoria',
    categoryPending:'Categoria creata per i tuoi annunci. Sarà selezionabile da tutti dopo approvazione.',
    knowledge:'Condividi conoscenza',
    knowledgeTitle:'Condividi un contributo di conoscenza',
    knowledgeCategory:'Ambito della conoscenza',
    knowledgeDescription:'Spiega il know-how, metodo, guida o conoscenza pratica che vuoi condividere',
    knowledgeReference:'Fonte pubblica / riferimento (opzionale)',
    knowledgeSubmit:'Invia per revisione',
    knowledgeSaved:'Conoscenza salvata per revisione. Nessuna ricompensa MYZ è automatica.',
    knowledgeNotice:'I contributi di conoscenza sono valutati separatamente. La creazione non assegna MYZ automaticamente.'
  },
  es:{
    ...BASE_COPY,
    title:'Publica tu oferta y recibe solicitudes reales',
    intro:'Crea un espacio de vendedor para productos, servicios o proyectos. Explorar sigue siendo gratuito.',
    seller:'Abre tu espacio de vendedor en MyZubster',
    activate:'Conviértete en vendedor gratis',
    active:'Vendedor activo',
    publish:'Publicar anuncio',
    close:'Cerrar',
    desc:'Descripción',
    place:'Ubicación',
    price:'Precio',
    send:'Publicar',
    all:'Todas las categorías',
    filter:'Filtrar ubicación',
    refresh:'Actualizar',
    loading:'Cargando anuncios…',
    empty:'Aún no hay anuncios públicos',
    first:'Puedes publicar el primer anuncio.',
    request:'Solicitar',
    free:'Gratis',
    barter:'Trueque',
    login:'Inicia sesión antes de convertirte en vendedor.',
    activating:'Activando tu perfil de vendedor gratuito…',
    published:'Anuncio publicado.',
    why:'Lo que obtienes',
    benefits:['Publicar productos, servicios y proyectos','Gestionar anuncios y disponibilidad','Recibir solicitudes de la comunidad','Construir reputación a partir de intercambios completados'],
    buyer:'Comprar y descubrir en el Marketplace sigue siendo gratuito.',
    terms:'Publica gratis. La configuración de pagos comienza sólo con tus primeras ganancias reales o cuando solicites un retiro. Comisión de MyZubster en transacciones pagadas elegibles: 2%. Los anuncios admiten EUR y pagos cripto directos (BTC, ETH, XMR, MYZ); el depósito en garantía y el pago están inactivos sin pruebas.',
    fromZorgax:'Zorgax te trajo aquí: convierte tu idea en un espacio de vendedor real.',
    success:'Vendedor activado gratis. Configuras los pagos sólo cuando comienzas a ganar.',
    cohort:'Cohorte de Vendedores Fundadores',
    cohortText:'Estamos formando el primer grupo de ofertas reales y midiendo solicitudes verificables. No se prometen ventas.',
    wallet:'Billeteras y pagos digitales',
    formTitle:'Título',
    myListings:'Mis anuncios',
    edit:'Editar',
    editListing:'Editar anuncio',
    saveChanges:'Guardar cambios',
    updated:'Anuncio actualizado correctamente.',
    cancel:'Cancelar',
    activeCategoryFilter:'Filtro de categoría activo',
    clearFilter:'Mostrar todas las categorías',
    loadMore:'Cargar más anuncios',
    loadingMore:'Cargando más anuncios…',
    photos:'Fotos (hasta 5)',
    uploadPhotos:'Seleccionar fotos',
    coverPhoto:'Foto de portada',
    setCover:'Establecer como portada',
    removePhoto:'Eliminar foto',
    invalidImage:'Solo se permiten imágenes JPEG, PNG o WebP de hasta 5MB.',
    maxPhotosReached:'Máximo 5 fotos permitidas por anuncio.',
    uploading:'Subiendo fotos…',
    demoTitle:'Marketplace Demo v2',
    demoNote:'Perfiles de demostración interactivos. Los anuncios demo son contenido de muestra y nunca generan transacciones reales.',
    demoBadge:'DEMO',
    demoOffer:'Oferta de ejemplo',
    demoRequests:'solicitudes simuladas',
    demoTry:'Crea tu vendedor real',
    demoSearch:'Buscar demostraciones',
    demoPayment:'Tipo de pago demo',
    demoAllPayments:'Todos los modos demo',
    demoDetails:'Abrir demo',
    demoAvailability:'Disponibilidad',
    demoRequest:'Probar flujo de solicitud',
    demoWarning:'SÓLO DEMOSTRACIÓN — no se crea ningún pedido, pago, mensaje ni dato personal.',
    demoReview:'Revisar solicitud simulada',
    demoConfirm:'Confirmar solicitud simulada',
    demoConfirmed:'Solicitud demo confirmada localmente. No se envió nada ni se creó ningún pago.',
    demoBack:'Volver a las demostraciones',
    demoLocalReview:'Esta confirmación cambia únicamente el estado de demostración en su navegador.',
    noDemoMatches:'Ninguna demostración coincide con los filtros seleccionados.',
    closeDemo:'Cerrar demo',
    newCategory:'Crear categoría',
    categoryName:'Nombre de la categoría',
    categoryDescription:'¿Qué debería contener esta categoría?',
    categorySubmit:'Enviar propuesta de categoría',
    categoryPending:'Categoría creada para tus anuncios. Se podrá seleccionar globalmente tras su aprobación.',
    knowledge:'Compartir conocimiento',
    knowledgeTitle:'Compartir una contribución de conocimiento',
    knowledgeCategory:'Categoría del conocimiento',
    knowledgeDescription:'Explica los conocimientos, método, guía o conocimientos prácticos que deseas compartir',
    knowledgeReference:'Fuente pública / referencia (opcional)',
    knowledgeSubmit:'Enviar para revisión',
    knowledgeSaved:'Conocimiento guardado para revisión. Ninguna recompensa MYZ es automática.',
    knowledgeNotice:'Las contribuciones de conocimiento se revisan por separado. Crear una no otorga MYZ automáticamente.'
  },
  fr:{
    ...BASE_COPY,
    title:'Publiez votre offre et recevez de vraies demandes',
    intro:'Créez un espace Vendeur pour vos produits, services ou projets. La consultation reste gratuite.',
    seller:'Ouvrez votre espace Vendeur MyZubster',
    activate:'Devenir Vendeur · Gratuit',
    active:'Vendeur actif',
    publish:'Publier une annonce',
    close:'Fermer',
    desc:'Description',
    place:'Emplacement',
    price:'Prix',
    send:'Publier',
    all:'Toutes les catégories',
    filter:'Filtrer le lieu',
    refresh:'Actualiser',
    loading:'Chargement des annonces…',
    empty:'Pas encore d’annonces publiques',
    first:'Vous pouvez publier la première annonce.',
    request:'Demander',
    free:'Gratuit',
    barter:'Troc',
    login:'Connectez-vous avant de devenir Vendeur.',
    activating:'Activation de votre profil Vendeur gratuit…',
    published:'Annonce publiée.',
    why:'Ce que vous obtenez',
    benefits:['Publier des produits, services et projets','Gérer les annonces et la disponibilité','Recevoir les demandes de la communauté','Bâtir une réputation grâce aux échanges conclus'],
    buyer:'Acheter et découvrir sur le Marketplace reste gratuit.',
    terms:'Publiez gratuitement. La configuration des paiements ne commence qu’à votre premier gain réel ou lors d’une demande de paiement. Commission MyZubster sur les transactions payées éligibles : 2%. Les annonces acceptent l’EUR et les cryptomonnaies directes (BTC, ETH, XMR, MYZ) ; le séquestre et le paiement sont inactifs sans tests.',
    fromZorgax:'Zorgax vous a guidé ici : transformez votre idée en un véritable espace Vendeur.',
    success:'Vendeur activé gratuitement. Vous configurez les paiements uniquement lorsque vous commencez à gagner.',
    cohort:'Cohorte des Vendeurs Fondateurs',
    cohortText:'Nous formons le premier groupe d’offres réelles et mesurons les demandes vérifiables. Aucune vente n’est garantie.',
    wallet:'Portefeuilles et paiements numériques',
    formTitle:'Titre',
    myListings:'Mes annonces',
    edit:'Modifier',
    editListing:'Modifier l’annonce',
    saveChanges:'Enregistrer les modifications',
    updated:'Annonce mise à jour avec succès.',
    cancel:'Annuler',
    activeCategoryFilter:'Filtre de catégorie actif',
    clearFilter:'Afficher toutes les catégories',
    loadMore:'Charger plus d’annonces',
    loadingMore:'Chargement des annonces…',
    photos:'Photos (jusqu’à 5)',
    uploadPhotos:'Sélectionner des photos',
    coverPhoto:'Photo de couverture',
    setCover:'Définir comme couverture',
    removePhoto:'Supprimer la photo',
    invalidImage:'Seules les images JPEG, PNG ou WebP jusqu’à 5 Mo sont autorisées.',
    maxPhotosReached:'5 photos maximum autorisées par annonce.',
    uploading:'Téléchargement des photos…',
    demoTitle:'Marketplace Demo v2',
    demoNote:'Profils de démonstration interactifs. Les annonces de démonstration sont des exemples et ne créent jamais de transactions réelles.',
    demoBadge:'DÉMO',
    demoOffer:'Exemple d’offre',
    demoRequests:'demandes simulées',
    demoTry:'Créez votre vrai Vendeur',
    demoSearch:'Rechercher des démos',
    demoPayment:'Mode de paiement démo',
    demoAllPayments:'Tous les modes démo',
    demoDetails:'Ouvrir la démo',
    demoAvailability:'Disponibilité',
    demoRequest:'Tester le flux de demande',
    demoWarning:'DÉMONSTRATION UNIQUEMENT — aucune commande, paiement, message ou donnée personnelle n’est créé.',
    demoReview:'Vérifier la demande simulée',
    demoConfirm:'Confirmer la demande simulée',
    demoConfirmed:'Demande de démo confirmée localement. Rien n’a été envoyé et aucun paiement n’a été créé.',
    demoBack:'Retour aux démos',
    demoLocalReview:'Cette confirmation modifie uniquement l’état de démonstration dans votre navigateur.',
    noDemoMatches:'Aucune démo ne correspond aux filtres sélectionnés.',
    closeDemo:'Fermer la démo',
    newCategory:'Créer une catégorie',
    categoryName:'Nom de la catégorie',
    categoryDescription:'Que doit contenir cette catégorie ?',
    categorySubmit:'Envoyer la proposition de catégorie',
    categoryPending:'Catégorie créée pour vos annonces. Elle sera sélectionnable par tous après approbation.',
    knowledge:'Partager un savoir',
    knowledgeTitle:'Partager une contribution de savoir',
    knowledgeCategory:'Domaine du savoir',
    knowledgeDescription:'Expliquez le savoir-faire, la méthode, le guide ou les connaissances pratiques que vous souhaitez partager',
    knowledgeReference:'Source publique / référence (facultatif)',
    knowledgeSubmit:'Envoyer pour examen',
    knowledgeSaved:'Connaissance enregistrée pour examen. Aucune récompense MYZ n’est automatique.',
    knowledgeNotice:'Les contributions de connaissances sont évaluées séparément. En créer une n’attribue pas automatiquement de MYZ.'
  },
  de:{
    ...BASE_COPY,
    title:'Veröffentliche dein Angebot und erhalte echte Anfragen',
    intro:'Erstelle einen Seller-Bereich für Produkte, Dienstleistungen oder Projekte. Das Durchsuchen des Marketplace bleibt kostenlos.',
    seller:'Öffne deinen MyZubster Seller-Bereich',
    activate:'Seller kostenlos aktivieren',
    active:'Seller aktiv',
    publish:'Anzeige veröffentlichen',
    close:'Schließen',
    desc:'Beschreibung',
    place:'Standort',
    price:'Preis',
    send:'Veröffentlichen',
    all:'Alle Kategorien',
    filter:'Standort filtern',
    refresh:'Aktualisieren',
    loading:'Anzeigen werden geladen…',
    empty:'Noch keine öffentlichen Anzeigen',
    first:'Du kannst die erste Anzeige veröffentlichen.',
    request:'Anfragen',
    free:'Kostenlos',
    barter:'Tausch',
    login:'Melde dich an, bevor du Seller wirst.',
    activating:'Kostenloses Seller-Profil wird aktiviert…',
    published:'Anzeige veröffentlicht.',
    why:'Das erhältst du',
    benefits:['Produkte, Dienstleistungen und Projekte veröffentlichen','Anzeigen und Verfügbarkeit verwalten','Anfragen aus der Community erhalten','Reputation durch abgeschlossene Austausche aufbauen'],
    buyer:'Kaufen und Entdecken im Marketplace bleibt kostenlos.',
    terms:'Kostenlos veröffentlichen. Zahlungs-Onboarding beginnt erst beim ersten echten Verdienst oder wenn du eine Auszahlung anforderst. MyZubster-Provision auf berechtigte bezahlte Transaktionen: 2%. Anzeigen unterstützen EUR und direkte Krypto-Zahlungen (BTC, ETH, XMR, MYZ); Escrow und Checkout sind ohne Tests nicht aktiv.',
    fromZorgax:'Zorgax hat dich hierher geführt: Verwandle deine Idee in einen echten Seller-Bereich.',
    success:'Seller kostenlos aktiviert. Zahlungen richtest du erst ein, wenn du anfängst zu verdienen.',
    cohort:'Founding-Seller-Kohorte',
    cohortText:'Wir bilden die erste Gruppe echter Angebote und messen überprüfbare Anfragen. Verkäufe werden nicht versprochen.',
    wallet:'Wallets und digitale Zahlungen',
    formTitle:'Titel',
    myListings:'Meine Anzeigen',
    edit:'Bearbeiten',
    editListing:'Anzeige bearbeiten',
    saveChanges:'Änderungen speichern',
    updated:'Anzeige erfolgreich aktualisiert.',
    cancel:'Abbrechen',
    activeCategoryFilter:'Aktiver Kategoriefilter',
    clearFilter:'Alle Kategorien anzeigen',
    loadMore:'Weitere Anzeigen laden',
    loadingMore:'Lade weitere Anzeigen…',
    photos:'Fotos (bis zu 5)',
    uploadPhotos:'Fotos auswählen',
    coverPhoto:'Titelbild',
    setCover:'Als Titelbild festlegen',
    removePhoto:'Foto entfernen',
    invalidImage:'Nur JPEG-, PNG- oder WebP-Bilder bis zu 5MB sind zulässig.',
    maxPhotosReached:'Maximal 5 Fotos pro Anzeige erlaubt.',
    uploading:'Fotos werden hochgeladen…',
    demoTitle:'Marketplace Demo v2',
    demoNote:'Interaktive Demoprofile. Demo-Anzeigen sind Beispielinhalte und erzeugen niemals echte Transaktionen.',
    demoBadge:'DEMO',
    demoOffer:'Beispielangebot',
    demoRequests:'simulierte Anfragen',
    demoTry:'Erstelle deinen echten Seller',
    demoSearch:'Demos durchsuchen',
    demoPayment:'Demo-Zahlungsart',
    demoAllPayments:'Alle Demo-Modi',
    demoDetails:'Demo öffnen',
    demoAvailability:'Verfügbarkeit',
    demoRequest:'Anfrageablauf testen',
    demoWarning:'NUR DEMO — es werden keine Bestellung, Zahlung, Nachricht oder personenbezogenen Daten erstellt.',
    demoReview:'Simulierte Anfrage prüfen',
    demoConfirm:'Simulierte Anfrage bestätigen',
    demoConfirmed:'Demo-Anfrage nur lokal bestätigt. Es wurde nichts gesendet und keine Zahlung erstellt.',
    demoBack:'Zurück zu den Demos',
    demoLocalReview:'Diese Bestätigung ändert nur den Demo-Status in deinem Browser.',
    noDemoMatches:'Keine Demo entspricht den ausgewählten Filtern.',
    closeDemo:'Demo schließen',
    newCategory:'Kategorie erstellen',
    categoryName:'Kategoriename',
    categoryDescription:'Was sollte diese Kategorie enthalten?',
    categorySubmit:'Kategorievorschlag senden',
    categoryPending:'Kategorie für Ihre Anzeigen erstellt. Nach der Genehmigung kann sie global ausgewählt werden.',
    knowledge:'Wissen teilen',
    knowledgeTitle:'Einen Wissensbeitrag teilen',
    knowledgeCategory:'Wissensbereich',
    knowledgeDescription:'Erkläre das Know-how, die Methode, den Leitfaden oder das praktische Wissen, das du teilen möchtest',
    knowledgeReference:'Öffentliche Quelle / Referenz (optional)',
    knowledgeSubmit:'Zur Überprüfung senden',
    knowledgeSaved:'Wissen zur Überprüfung gespeichert. Keine automatische MYZ-Belohnung.',
    knowledgeNotice:'Wissensbeiträge werden separat geprüft. Das Erstellen vergibt nicht automatisch MYZ.'
  }
};

function authHeaders(extra={}){const token=localStorage.getItem('myzubster-token');return{...extra,...(token?{Authorization:`Bearer ${token}`}:{})}}

function MarketplacePage(){
  const params=useMemo(()=>new URLSearchParams(window.location.search),[]);
  const initialCategory=useMemo(()=>getInitialCategory(window.location.search),[]);
  const[lang,setLangState]=useState(getLanguage),t=C[lang]||C.en,[listings,setListings]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[category,setCategory]=useState(initialCategory),[location,setLocation]=useState(''),[showCreate,setShowCreate]=useState(false),[form,setForm]=useState({title:'',category:initialCategory||'services',description:'',location:'',price:'',currency:'FREE'}),[myListings,setMyListings]=useState([]),[editingListing,setEditingListing]=useState(null),[editForm,setEditForm]=useState({title:'',category:initialCategory||'services',description:'',location:'',price:'',currency:'FREE'}),[selectedImages,setSelectedImages]=useState([]),[uploadingImages,setUploadingImages]=useState(false),[categoryCatalog,setCategoryCatalog]=useState(categories),[categoryProposal,setCategoryProposal]=useState({name:'',description:''}),[showCategoryProposal,setShowCategoryProposal]=useState(false),[showKnowledge,setShowKnowledge]=useState(false),[knowledgeForm,setKnowledgeForm]=useState({title:'',category:'knowledge',description:'',reference:''}),[knowledgeItems,setKnowledgeItems]=useState([]),[message,setMessage]=useState(''),[sellerPlan,setSellerPlan]=useState(null),[sellerState,setSellerState]=useState(null),[demoQuery,setDemoQuery]=useState(''),[demoPayment,setDemoPayment]=useState(''),[selectedDemo,setSelectedDemo]=useState(null),[demoFlow,setDemoFlow]=useState('idle'),[page,setPage]=useState(1),[hasMore,setHasMore]=useState(false),[loadingMore,setLoadingMore]=useState(false);
  const demoDeepLink=useMemo(()=>isDemoDeepLink(window.location.search),[]);
  const demoSectionRef=useRef(null),demoDialogRef=useRef(null);
  const sellerSource=params.get('from')||params.get('utm_source')||'';
  const fromZorgax=Boolean(params.get('fromZorgax')||params.get('ref')==='zorgax');

  const load=useCallback(async(targetPage=1,append=false)=>{try{if(!append)setLoading(true);setError('');const p=new URLSearchParams();if(category)p.set('category',category);if(location)p.set('location',location);p.set('limit','50');p.set('page',String(targetPage));const r=await fetch(`/api/listings?${p}`),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||d.error||'Marketplace unavailable');const incoming=Array.isArray(d.listings)?d.listings:[];setListings(prev=>append?[...prev,...incoming]:incoming);setPage(targetPage);setHasMore(Boolean(d.hasMore))}catch(e){setError(e.message)}finally{if(!append)setLoading(false);setLoadingMore(false)}},[category,location]);
  const loadMore=useCallback(()=>{if(!hasMore||loadingMore)return;setLoadingMore(true);load(page+1,true)},[hasMore,loadingMore,load,page]);
  const loadSeller=useCallback(async()=>{try{const r=await fetch('/api/marketplace/seller/plan'),d=await r.json().catch(()=>({}));if(r.ok)setSellerPlan(d.plan||null);if(!localStorage.getItem('myzubster-token'))return;const sr=await fetch('/api/marketplace/seller/me',{headers:authHeaders()}),sd=await sr.json().catch(()=>({}));if(sr.ok){setSellerState(sd);if(sd.active)trackConversionOnce('seller_free_active',{source:'seller_state'})}}catch(_){}},[]);
  const loadMyListings=useCallback(async()=>{if(!localStorage.getItem('myzubster-token'))return;try{const r=await fetch('/api/listings/mine',{headers:authHeaders()}),d=await r.json().catch(()=>({}));if(r.ok&&Array.isArray(d.listings))setMyListings(d.listings)}catch(_){}},[]);
  const loadCategories=useCallback(async()=>{try{const r=await fetch('/api/listings/categories'),d=await r.json().catch(()=>({}));if(!r.ok)return;const standard=Array.isArray(d.standard)?d.standard:[];const custom=Array.isArray(d.custom)?d.custom.map(item=>item.slug).filter(Boolean):[];let mine=[];if(localStorage.getItem('myzubster-token')){const mr=await fetch('/api/listings/categories/mine',{headers:authHeaders()}),md=await mr.json().catch(()=>({}));if(mr.ok&&Array.isArray(md.proposals))mine=md.proposals.filter(item=>['pending','approved'].includes(item.status)).map(item=>item.slug).filter(Boolean)}setCategoryCatalog([...new Set([...categories,...standard,...custom,...mine])])}catch(_){}},[]);
  const loadKnowledge=useCallback(async()=>{if(!localStorage.getItem('myzubster-token'))return;try{const r=await fetch('/api/knowledge-rewards/mine',{headers:authHeaders()}),d=await r.json().catch(()=>({}));if(r.ok)setKnowledgeItems(Array.isArray(d.items)?d.items:[])}catch(_){}},[]);
  useEffect(()=>{trackConversionOnce('marketplace_view',{path:'/marketplace'});trackConversionOnce('seller_offer_view',{source:sellerSource||'direct',fromZorgax});if(params.get('seller')==='success')setMessage(t.success);if(params.get('action')==='new')setShowCreate(true);load();loadSeller();loadMyListings();loadCategories();loadKnowledge()},[load,loadSeller,loadMyListings,loadCategories,loadKnowledge,fromZorgax,params,sellerSource,t.success]);
  useEffect(()=>{if(!demoDeepLink)return;const id=window.requestAnimationFrame(()=>{const el=demoSectionRef.current;if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});el.focus({preventScroll:true});trackConversionOnce('marketplace_demo_deeplink_view',{source:sellerSource||'direct'})});return()=>window.cancelAnimationFrame(id)},[demoDeepLink,sellerSource]);
  useEffect(()=>{if(!selectedDemo)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const id=window.requestAnimationFrame(()=>demoDialogRef.current?.focus());const onKeyDown=e=>{if(e.key==='Escape')closeDemo()};window.addEventListener('keydown',onKeyDown);return()=>{window.cancelAnimationFrame(id);window.removeEventListener('keydown',onKeyDown);document.body.style.overflow=previous}},[selectedDemo]);

  async function apiAction(url,body){const r=await fetch(url,{method:'POST',headers:authHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.message||d.error||'Operation failed');e.status=r.status;throw e}return d}
  async function becomeSeller(){trackConversion('seller_cta_clicked',{source:sellerSource||'direct',fromZorgax});const returnTo=`${window.location.pathname}${window.location.search}${window.location.hash}`;if(!localStorage.getItem('myzubster-token')){setMessage(t.login);window.location.assign(`/social-login?returnTo=${encodeURIComponent(returnTo)}`);return}try{setMessage(t.activating);const payload=await apiAction('/api/marketplace/seller/subscribe',{});setSellerState({active:true,membership:payload.membership,plan:payload.plan,sellerCanReceiveFunds:false});setSellerPlan(payload.plan||sellerPlan);setMessage(payload.message||t.success);trackConversion('seller_free_activated',{source:sellerSource||'direct',fromZorgax})}catch(e){trackConversion('seller_free_activation_error',{source:sellerSource||'direct',message:e.message});if(e.status===401){localStorage.removeItem('myzubster-token');window.location.assign(`/social-login?returnTo=${encodeURIComponent(returnTo)}`);return}setMessage(e.message)}}
  function handleFileSelect(e){
    const files=Array.from(e.target.files||[]);
    if(!files.length)return;
    const{images:updated,rejectedCount}=normalizeSelectedImages(selectedImages,files);
    if(rejectedCount>0){
      setMessage(selectedImages.length+files.length>5?t.maxPhotosReached:t.invalidImage);
    }
    setSelectedImages(updated);
    e.target.value='';
  }
  function handleSetCover(idx){
    setSelectedImages(selectCoverImage(selectedImages,idx));
  }
  function handleRemoveImage(idx){
    setSelectedImages(removeSelectedImage(selectedImages,idx));
  }
  async function createListing(e){
    e.preventDefault();
    try{
      let uploadedImages=[];
      if(selectedImages.length>0){
        setUploadingImages(true);
        setMessage(t.uploading);
        for(const img of selectedImages){
          if(img.url){
            uploadedImages.push({url:img.url,alt:img.alt||form.title,isCover:Boolean(img.isCover)});
          }else if(img.file){
            const r=await fetch('/api/listings/images/upload',{
              method:'POST',
              headers:authHeaders({'Content-Type':img.file.type}),
              body:img.file
            });
            const d=await r.json().catch(()=>({}));
            if(!r.ok||!d.success){
              throw new Error(d.message||d.error||'Image upload failed');
            }
            const url=d.image?.url||d.url;
            uploadedImages.push({url,alt:img.alt||form.title,isCover:Boolean(img.isCover)});
          }
        }
      }
      await apiAction('/api/listings/create',{
        ...form,
        price:['FREE','BARTER'].includes(form.currency)?0:Number(form.price),
        images:uploadedImages
      });
      setMessage(t.published);
      setShowCreate(false);
      setSelectedImages([]);
      await load();
      await loadMyListings();
    }catch(e){
      setMessage(e.message);
    }finally{
      setUploadingImages(false);
    }
  }
  function startEdit(listing){setEditingListing(listing);setEditForm({title:listing.title||'',category:listing.category||'services',description:listing.description||'',location:listing.location||'',price:listing.price!==undefined?String(listing.price):'',currency:listing.currency||'FREE'})}
  function cancelEdit(){setEditingListing(null)}
  async function saveEdit(e){e.preventDefault();if(!editingListing)return;try{const id=editingListing.id||editingListing._id;const r=await fetch(`/api/listings/${encodeURIComponent(id)}`,{method:'PATCH',headers:authHeaders({'Content-Type':'application/json'}),body:JSON.stringify({...editForm,price:['FREE','BARTER'].includes(editForm.currency)?0:Number(editForm.price),exchangeMode:editForm.currency==='FREE'?'gift':editForm.currency==='BARTER'?'barter':'payment'})});const d=await r.json().catch(()=>({}));if(!r.ok||!d.success)throw new Error(d.message||d.error||'Update failed');setMessage(t.updated);setEditingListing(null);await load();await loadMyListings()}catch(e){setMessage(e.message)}}
  async function proposeCategory(){const name=categoryProposal.name.trim();if(name.length<3){setMessage(t.categoryName);return}try{const payload=await apiAction('/api/listings/categories/propose',{name,description:categoryProposal.description.trim()});const slug=payload?.proposal?.slug||'';if(slug){setCategoryCatalog(current=>[...new Set([...current,slug])]);setForm(current=>({...current,category:slug}))}setCategoryProposal({name:'',description:''});setShowCategoryProposal(false);setMessage(t.categoryPending)}catch(e){setMessage(e.message)}}
  async function submitKnowledge(e){e.preventDefault();const returnTo=`${window.location.pathname}${window.location.search}${window.location.hash}`;if(!localStorage.getItem('myzubster-token')){setMessage(t.login);window.location.assign(`/social-login?returnTo=${encodeURIComponent(returnTo)}`);return}try{await apiAction('/api/knowledge-rewards/submissions',{...knowledgeForm,type:'community_knowledge'});setKnowledgeForm({title:'',category:'knowledge',description:'',reference:''});setMessage(t.knowledgeSaved);await loadKnowledge()}catch(e){setMessage(e.message)}}
  async function requestListing(l){try{await apiAction('/api/marketplace/orders',{listingId:l.id||l._id,quantity:1,note:''});setMessage('✓')}catch(e){setMessage(e.message)}}
  function openDemo(demo){setSelectedDemo(demo);setDemoFlow('idle');trackConversion('marketplace_demo_opened',{demoId:demo.id,category:demo.category})}
  function closeDemo(){setSelectedDemo(null);setDemoFlow('idle')}
  function startDemoRequest(){setDemoFlow('review');trackConversion('marketplace_demo_request_started',{demoId:selectedDemo?.id})}
  function confirmDemoRequest(){setDemoFlow('confirmed');trackConversion('marketplace_demo_request_confirmed',{demoId:selectedDemo?.id})}

  const displayPrice=sellerPlan?.message||t.terms;
  const sellerCta=t.activate;
  const cardStyle={border:'1px dashed #2f9e66',padding:16,borderRadius:16,display:'flex',flexDirection:'column',gap:8,minWidth:0};
  const filteredDemos=filterDemoSellers(DEMO_SELLERS,{category,location,query:demoQuery,payment:demoPayment});
  const filterCategories=resolveFilterCategories(category,categoryCatalog,categories);

  return <main style={{padding:20,maxWidth:1100,margin:'auto',fontFamily:'system-ui,sans-serif'}}>
    <div style={{display:'flex',justifyContent:'flex-end',marginBottom:12}}><select aria-label="Language" value={lang} onChange={e=>{const next=e.target.value;setLanguage(next);setLangState(next)}} style={{background:'#111',color:'#fff',border:'1px solid #444',borderRadius:8,padding:'6px 10px',fontSize:13}}>{Object.entries(LANGUAGE_NAMES).map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></div>
    <header style={{marginBottom:24,borderBottom:'1px solid #333',paddingBottom:16}}><h1>{t.title}</h1><p>{t.intro}</p></header>
    <section style={{margin:'20px 0',padding:20,border:'1px solid #2f9e66',borderRadius:16,background:'rgba(47,158,102,.08)'}}><h2>{t.seller}</h2><p>{displayPrice}</p><button onClick={becomeSeller}>{sellerCta}</button></section>
    <div style={{margin:'20px 0',display:'flex',gap:12,flexWrap:'wrap'}}><button onClick={()=>setShowCreate(!showCreate)}>{showCreate?t.close:t.publish}</button><button onClick={()=>setShowCategoryProposal(!showCategoryProposal)}>{showCategoryProposal?t.close:t.newCategory}</button><button onClick={()=>setShowKnowledge(!showKnowledge)}>{showKnowledge?t.close:t.knowledge}</button></div>
    {showCreate&&<form onSubmit={createListing} style={{display:'grid',gap:10,margin:'20px 0',padding:16,border:'1px solid #444',borderRadius:12}}>
      <input required placeholder={t.formTitle} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categoryCatalog.map(cat=><option key={cat} value={cat}>{cat}</option>)}</select>
      <textarea placeholder={t.desc} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
      <input placeholder={t.place} value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/>
      <select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}>{currencies.map(cur=><option key={cur} value={cur}>{cur}</option>)}</select>
      {!['FREE','BARTER'].includes(form.currency)&&<input type="number" placeholder={t.price} value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/>}
      <div style={{border:'1px dashed #666',padding:12,borderRadius:10}}>
        <label style={{display:'block',marginBottom:6,fontWeight:700}}>📷 {t.photos}</label>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFileSelect} disabled={uploadingImages||selectedImages.length>=MAX_IMAGES_PER_LISTING} style={{display:'block',marginBottom:8}}/>
        {selectedImages.length>0&&(
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(90px,1fr))',gap:8,marginTop:8}}>
            {selectedImages.map((img,idx)=>(
              <div key={idx} style={{position:'relative',border:img.isCover?'2px solid #2f9e66':'1px solid #555',borderRadius:8,padding:4,background:'#1a1a1a',textAlign:'center'}}>
                <img src={img.previewUrl||img.url} alt={img.alt||`Foto ${idx+1}`} style={{width:'100%',height:60,objectFit:'cover',borderRadius:4}}/>
                <div style={{display:'flex',gap:2,marginTop:4,justifyContent:'space-between'}}>
                  <button type="button" onClick={()=>handleSetCover(idx)} style={{fontSize:9,padding:'2px 4px',background:img.isCover?'#2f9e66':'#333',color:'#fff',border:'none',borderRadius:4,cursor:'pointer'}}>{img.isCover?'✓ Cover':'Cover'}</button>
                  <button type="button" onClick={()=>handleRemoveImage(idx)} style={{fontSize:9,padding:'2px 4px',background:'#b91c1c',color:'#fff',border:'none',borderRadius:4,cursor:'pointer'}}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <button type="submit" disabled={uploadingImages}>{uploadingImages?t.uploading:t.send}</button>
    </form>}
    {showCategoryProposal&&<section style={{margin:'20px 0',padding:16,border:'1px solid #444',borderRadius:12}}><h3>{t.newCategory}</h3><p>{t.categoryDescription}</p><input placeholder={t.categoryName} value={categoryProposal.name} onChange={e=>setCategoryProposal({...categoryProposal,name:e.target.value})}/><textarea placeholder={t.categoryDescription} value={categoryProposal.description} onChange={e=>setCategoryProposal({...categoryProposal,description:e.target.value})}/><button type="button" onClick={proposeCategory}>{t.categorySubmit}</button></section>}
    {showKnowledge&&<section style={{margin:'20px 0',padding:16,border:'1px solid #444',borderRadius:12}}><h3>{t.knowledgeTitle}</h3><p>{t.knowledgeNotice}</p><form onSubmit={submitKnowledge} style={{display:'grid',gap:10}}><input required placeholder={t.formTitle} value={knowledgeForm.title} onChange={e=>setKnowledgeForm({...knowledgeForm,title:e.target.value})}/><input placeholder={t.knowledgeCategory} value={knowledgeForm.category} onChange={e=>setKnowledgeForm({...knowledgeForm,category:e.target.value})}/><textarea required placeholder={t.knowledgeDescription} value={knowledgeForm.description} onChange={e=>setKnowledgeForm({...knowledgeForm,description:e.target.value})}/><input placeholder={t.knowledgeReference} value={knowledgeForm.reference} onChange={e=>setKnowledgeForm({...knowledgeForm,reference:e.target.value})}/><button type="submit">{t.knowledgeSubmit}</button></form></section>}
    {editingListing&&<section style={{margin:'20px 0',padding:16,border:'2px solid #f59e0b',borderRadius:14,background:'rgba(245,158,11,.06)'}}><h3>✏️ {t.editListing}: {editingListing.title}</h3><form onSubmit={saveEdit} style={{display:'grid',gap:10}}><input required placeholder={t.formTitle} value={editForm.title} onChange={e=>setEditForm({...editForm,title:e.target.value})}/><select value={editForm.category} onChange={e=>setEditForm({...editForm,category:e.target.value})}>{categoryCatalog.map(cat=><option key={cat} value={cat}>{cat}</option>)}</select><textarea placeholder={t.desc} value={editForm.description} onChange={e=>setEditForm({...editForm,description:e.target.value})}/><input placeholder={t.place} value={editForm.location} onChange={e=>setEditForm({...editForm,location:e.target.value})}/><select value={editForm.currency} onChange={e=>setEditForm({...editForm,currency:e.target.value})}>{currencies.map(cur=><option key={cur} value={cur}>{cur}</option>)}</select>{!['FREE','BARTER'].includes(editForm.currency)&&<input type="number" placeholder={t.price} value={editForm.price} onChange={e=>setEditForm({...editForm,price:e.target.value})}/>}<div style={{display:'flex',gap:8}}><button type="submit">{t.saveChanges}</button><button type="button" onClick={cancelEdit}>{t.cancel}</button></div></form></section>}
    {myListings.length>0&&<section style={{margin:'20px 0',padding:16,border:'1px solid #0284c7',borderRadius:14}}><h3>📦 {t.myListings} ({myListings.length})</h3><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(240px,100%),1fr))',gap:12}}>{myListings.map(m=><article key={m.id||m._id} style={{border:'1px solid #444',borderRadius:10,padding:12}}><small>{m.category} · {m.status}</small><h4 style={{margin:'4px 0'}}>{m.title}</h4><p style={{margin:'4px 0',fontSize:13}}>{m.description}</p><strong>{m.currency==='FREE'?t.free:m.currency==='BARTER'?t.barter:`${m.price} ${m.currency}`}</strong><div style={{marginTop:8}}><button type="button" onClick={()=>startEdit(m)}>✏️ {t.edit}</button></div></article>)}</div></section>}
    {message&&<p role="status">{message}</p>}
    <section style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}><select aria-label={t.all} style={{flex:'1 1 190px'}} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t.all}</option>{filterCategories.map(cat=><option key={cat} value={cat}>{cat}</option>)}</select><input style={{flex:'1 1 190px',minWidth:0}} placeholder={t.filter} value={location} onChange={e=>setLocation(e.target.value)}/><button onClick={()=>load(1)}>{t.refresh}</button></section>
    {category&&<div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',background:'rgba(56,189,248,.12)',border:'1px solid rgba(56,189,248,.35)',borderRadius:12,margin:'12px 0'}}><span style={{fontSize:13,color:'#38bdf8',fontWeight:700}}>🏷️ {t.activeCategoryFilter}: <strong>{category}</strong></span><button type="button" onClick={()=>setCategory('')} style={{background:'transparent',border:'1px solid rgba(56,189,248,.3)',borderRadius:8,color:'#38bdf8',cursor:'pointer',fontSize:12,fontWeight:700,padding:'4px 8px'}}>✕ {t.clearFilter}</button></div>}

    <section ref={demoSectionRef} tabIndex="-1" aria-labelledby="demo-sellers-title" style={{margin:'28px 0',padding:'clamp(14px,3vw,20px)',border:'1px solid #2f9e66',borderRadius:18,scrollMarginTop:20}}><h3 id="demo-sellers-title">{t.demoTitle}</h3><p>{t.demoNote}</p><p style={{padding:10,border:'1px solid #b45309',borderRadius:10}}><strong>{t.demoWarning}</strong></p>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center',marginBottom:16}}><input style={{flex:'1 1 210px',minWidth:0}} aria-label={t.demoSearch} placeholder={t.demoSearch} value={demoQuery} onChange={e=>setDemoQuery(e.target.value)}/><select style={{flex:'1 1 190px'}} aria-label={t.demoPayment} value={demoPayment} onChange={e=>setDemoPayment(e.target.value)}><option value="">{t.demoAllPayments}</option><option value="FREE">{t.free}</option><option value="BARTER">{t.barter}</option><option value="EUR">EUR</option><option value="MYZ">MYZ</option></select><span aria-live="polite">{filteredDemos.length}/{DEMO_SELLERS.length}</span></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(240px,100%),1fr))',gap:16}}>{filteredDemos.map(s=><article key={s.id} style={cardStyle}><div aria-hidden="true" style={{fontSize:42,minHeight:70,display:'grid',placeItems:'center',borderRadius:12,background:'linear-gradient(135deg,rgba(47,158,102,.14),rgba(91,91,214,.14))'}}>{s.icon}</div><small style={{fontWeight:700,color:'#2f9e66'}}>{t.demoBadge} · {s.category}</small><h3 style={{margin:'4px 0'}}>{s.name}</h3><p style={{margin:0}}>{s.location}</p><p><strong>{t.demoOffer}:</strong> {s.offer}</p><p><strong>{s.price==='FREE'?t.free:s.price==='BARTER'?t.barter:s.price}</strong> · {s.requests} {t.demoRequests}</p><p><strong>{t.demoAvailability}:</strong> {s.availability}</p><button onClick={()=>openDemo(s)}>{t.demoDetails}</button></article>)}</div>
      {!filteredDemos.length&&<p>{t.noDemoMatches}</p>}
    </section>

    {selectedDemo&&<div role="presentation" onClick={closeDemo} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.68)',display:'grid',placeItems:'center',zIndex:20,padding:16}}><section ref={demoDialogRef} role="dialog" aria-modal="true" aria-labelledby="demo-detail-title" aria-describedby="demo-detail-description" tabIndex="-1" onClick={e=>e.stopPropagation()} style={{maxWidth:620,width:'100%',maxHeight:'90vh',overflowY:'auto',background:'Canvas',borderRadius:20,padding:20,border:'1px solid #444',color:'CanvasText',boxSizing:'border-box',boxShadow:'0 18px 60px rgba(0,0,0,.35)'}}><div style={{position:'sticky',top:-1,zIndex:1,display:'flex',justifyContent:'flex-end',background:'Canvas',paddingBottom:8}}><button onClick={closeDemo} aria-label={t.closeDemo}>✕ {t.close}</button></div>{!DEMO_IMAGES[selectedDemo.id]&&<div style={{fontSize:58}} aria-hidden="true">{selectedDemo.icon}</div>}<small>{t.demoBadge} · {selectedDemo.category}</small><h2 id="demo-detail-title">{selectedDemo.name}</h2>{DEMO_IMAGES[selectedDemo.id]&&<img src={DEMO_IMAGES[selectedDemo.id]} alt={selectedDemo.offer} loading="lazy" decoding="async" style={{display:'block',width:'100%',maxHeight:'420px',objectFit:'cover',borderRadius:14,margin:'10px 0 16px'}}/>}<p id="demo-detail-description">{selectedDemo.description}</p><p><strong>{selectedDemo.offer}</strong></p><p>{selectedDemo.location} · {selectedDemo.price==='FREE'?t.free:selectedDemo.price==='BARTER'?t.barter:selectedDemo.price} · {selectedDemo.availability}</p><dl>{selectedDemo.details.map(([label,value])=><div key={label} style={{display:'grid',gridTemplateColumns:'minmax(90px,140px) minmax(0,1fr)',gap:10,padding:'6px 0'}}><dt><strong>{label}</strong></dt><dd style={{margin:0,overflowWrap:'anywhere'}}>{value}</dd></div>)}</dl><p style={{padding:10,border:'1px solid #b45309',borderRadius:10}}><strong>{t.demoWarning}</strong></p>{demoFlow==='idle'&&<button onClick={startDemoRequest}>{t.demoRequest}</button>}{demoFlow==='review'&&<div><h3>{t.demoReview}</h3><p>{selectedDemo.offer} · {selectedDemo.price==='FREE'?t.free:selectedDemo.price==='BARTER'?t.barter:selectedDemo.price}</p><p>{t.demoLocalReview}</p><button onClick={confirmDemoRequest}>{t.demoConfirm}</button></div>}{demoFlow==='confirmed'&&<p role="status" style={{padding:12,border:'1px solid #2f9e66',borderRadius:10}}><strong>✓ {t.demoConfirmed}</strong></p>}<div style={{marginTop:18}}><button onClick={closeDemo}>← {t.demoBack}</button></div></section></div>}

    {loading&&<p>{t.loading}</p>}{error&&<p>{error}</p>}{!loading&&!error&&!listings.length&&<section><h3>{t.empty}</h3><p>{t.first}</p></section>}
    <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(240px,100%),1fr))',gap:16}}>
      {listings.map(l=>{
        const isMine=myListings.some(m=>(m.id||m._id)===(l.id||l._id));
        const cover=Array.isArray(l.images)&&l.images.length>0?(l.images.find(img=>img.isCover)||l.images[0]):null;
        return <article key={l.id||l._id} style={{border:'1px solid #555',padding:16,minWidth:0}}>
          {cover&&(
            <div style={{position:'relative',width:'100%',height:160,marginBottom:8,overflow:'hidden',borderRadius:10,background:'#111'}}>
              <img src={cover.url} alt={cover.alt||l.title} loading="lazy" decoding="async" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
              {l.images.length>1&&<span style={{position:'absolute',bottom:6,right:6,background:'rgba(0,0,0,.75)',color:'#fff',fontSize:11,padding:'2px 7px',borderRadius:10}}>📷 {l.images.length}</span>}
            </div>
          )}
          <small>{l.category}</small>
          <h3>{l.title}</h3>
          {l.description&&<p>{l.description}</p>}
          <strong>{l.currency==='FREE'?t.free:l.currency==='BARTER'?t.barter:`${l.price} ${l.currency}`}</strong>
          <div style={{marginTop:8,display:'flex',gap:8}}>
            {isMine?<button type="button" onClick={()=>startEdit(l)}>✏️ {t.edit}</button>:<button onClick={()=>requestListing(l)}>{t.request}</button>}
          </div>
        </article>;
      })}
    </section>
    {hasMore&&<div style={{textAlign:'center',margin:'24px 0'}}><button type="button" onClick={loadMore} disabled={loadingMore} style={{padding:'10px 22px',fontWeight:700,borderRadius:10,cursor:loadingMore?'not-allowed':'pointer'}}>{loadingMore?t.loadingMore:`⬇️ ${t.loadMore}`}</button></div>}
    <details style={{marginTop:28,padding:16,border:'1px solid #444',borderRadius:12}}><summary style={{cursor:'pointer'}}>{t.wallet}</summary><WalletHubPanel compact/></details>
    {!sellerState?.active&&<section style={{marginTop:28,padding:20,borderTop:'1px solid #444',textAlign:'center'}}><h3>{t.seller}</h3><p>{t.buyer}</p><button onClick={becomeSeller}>{sellerCta}</button></section>}
  </main>;
}

export{
  categories as MARKETPLACE_CATEGORIES,
  DEMO_SELLERS,
  C as MARKETPLACE_COPY,
  demoPaymentMode,
  filterDemoSellers,
  isDemoDeepLink,
  getInitialCategory,
  resolveFilterCategories,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGES_PER_LISTING,
  validateImageFile,
  normalizeSelectedImages,
  selectCoverImage,
  removeSelectedImage
};
export default MarketplacePage;
