const STORAGE_KEY='waselni_trips_v1', BOOK_KEY='waselni_bookings_v1', USER_KEY='waselni_user_v1', REVIEW_KEY='waselni_reviews_v1';
const $=id=>document.getElementById(id); const localToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}; const today=localToday(); $('year').textContent=new Date().getFullYear(); $('searchDate').min=today; $('offerDate').min=today; $('filterDate').min=today;
const seedTrips=[
 {id:'demo1',from:'Monastir',to:'Tunis',date:today,time:'08:00',driver:'Sami',seats:3,price:18,car:'Clio',distance:null,duration:null},
 {id:'demo2',from:'Sousse',to:'Sfax',date:today,time:'09:30',driver:'Mariem',seats:2,price:14,car:'Peugeot 208'},
 {id:'demo3',from:'Nabeul',to:'Tunis',date:today,time:'07:45',driver:'Ahmed',seats:3,price:12,car:'Hyundai i20'}
];
// Avis initiaux de démonstration : profils et photos fictifs, à remplacer par de vrais avis après connexion à une base de données.
const seedReviews=[
 {id:'r-demo-1',kind:'driver',driver:'Sami',author:'Inès',rating:5,comment:'Conducteur ponctuel et trajet très agréable. Je recommande !',photo:'assets/ines.jpg',date:'2026-11-18',demo:true},
 {id:'r-demo-2',kind:'driver',driver:'Mariem',author:'Youssef',rating:5,comment:'Conduite prudente et très bonne communication avant le départ.',photo:'assets/youssef.jpg',date:'2026-11-22',demo:true},
 {id:'r-demo-3',kind:'site',author:'Amira',rating:4,comment:'Le site est simple à utiliser et permet de trouver rapidement les informations du trajet.',photo:'assets/amira.jpg',date:'2026-12-02',demo:true},
 {id:'r-demo-4',kind:'site',author:'Mehdi',rating:5,comment:'Une bonne idée pour organiser les déplacements et partager les frais.',photo:'assets/mehdi.jpg',date:'2026-12-05',demo:true}
];
function read(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function save(key,val){localStorage.setItem(key,JSON.stringify(val))}
function trips(){return read(STORAGE_KEY,seedTrips)} function bookings(){return read(BOOK_KEY,[])} function user(){return read(USER_KEY,null)} function reviews(){return read(REVIEW_KEY,seedReviews)}
function applySavedProfile(){
  const u=user(),connected=!!u?.name;
  $('driverName').value=u?.name||'';
  $('logoutButton')?.classList.toggle('hidden',!connected);
  $('loginMenuLink')?.classList.toggle('hidden',connected);
  $('signupMenuLink')?.classList.toggle('hidden',connected);
  $('profileMenuLink')?.classList.toggle('hidden',!connected);
  $('accountTripsLink')?.classList.toggle('hidden',!connected);
  $('profileMenuUser')?.classList.toggle('hidden',!connected);
  $('headerJoin')?.classList.toggle('hidden',connected);
  $('profileBtnLabel').textContent=connected?(u.name.split(' ')[0]):'Mon compte';
  const avatar=u?.avatar||'';
  const navAvatar=$('navAvatar'),menuAvatar=$('profileMenuAvatar');
  if(navAvatar){navAvatar.src=avatar;navAvatar.classList.toggle('hidden',!avatar);navAvatar.alt=connected?`Photo de ${u.name}`:'';}
  if(menuAvatar){menuAvatar.src=avatar||'assets/default-avatar.svg';menuAvatar.alt=connected?`Photo de ${u.name}`:'';}
  if($('profileMenuName'))$('profileMenuName').textContent=u?.name||'';
}

function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)}
function formatDate(d){if(!d)return 'Date à confirmer';return new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'})}
function cityPhoto(city){const c=String(city||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(c.includes('tunis'))return 'assets/city-tunis.jpg';if(c.includes('sousse'))return 'assets/city-sousse.jpg';if(c.includes('monastir'))return 'assets/city-monastir.jpg';if(c.includes('sfax'))return 'assets/city-sfax.jpg';return 'assets/tunisia-coast.png'}
function renderTrips(){const f=$('filterFrom').value.trim().toLowerCase(),t=$('filterTo').value.trim().toLowerCase(),d=$('filterDate').value,s=Number($('filterSeats').value);const list=trips().filter(x=>(!f||x.from.toLowerCase().includes(f))&&(!t||x.to.toLowerCase().includes(t))&&(!d||x.date===d)&&x.seats>=s);$('tripList').innerHTML=list.map(x=>`<article class="trip-card"><div class="trip-photo-wrap"><img class="trip-city-photo" src="${cityPhoto(x.to)}" alt="Destination ${escapeHTML(x.to)}" loading="lazy"><span class="trip-photo-label">${escapeHTML(x.to)}</span></div><div class="trip-top"><span class="trip-date">${formatDate(x.date)} · ${escapeHTML(x.time)}</span><span class="trip-price">${Number(x.price).toFixed(2)} TND</span></div><div class="trip-route"><div class="route-dots">●<span></span>●</div><div class="route-city"><b>${escapeHTML(x.from)}</b><small>Départ · ${escapeHTML(x.time)}</small><b>${escapeHTML(x.to)}</b><small>Arrivée estimée</small></div></div><div class="trip-meta"><span>♙ ${escapeHTML(x.driver)}</span><span>♧ ${x.seats} place(s)</span></div><div class="trip-meta"><span>${escapeHTML(x.car||'Véhicule non précisé')}</span><span>${x.distance?x.distance+' km':''}</span></div><div class="trip-actions"><button class="btn btn-outline" onclick="showDetails('${x.id}')">Détails</button><button class="btn btn-primary" onclick="bookTrip('${x.id}')" ${x.seats<1?'disabled':''}>Réserver</button></div></article>`).join('');$('emptyTrips').classList.toggle('hidden',list.length>0)}
let detailsTripId=null;
function showDetails(id){
  const x=trips().find(t=>t.id===id);if(!x)return;detailsTripId=id;
  $('tripDetailsContent').innerHTML=`
    <div class="details-route"><span>${escapeHTML(x.from)}</span><span class="details-arrow">→</span><span>${escapeHTML(x.to)}</span></div>
    <div class="details-grid">
      <div><small>Date</small><b>${formatDate(x.date)}</b></div>
      <div><small>Heure de départ</small><b>${escapeHTML(x.time||'À confirmer')}</b></div>
      <div><small>Conducteur</small><b>${escapeHTML(x.driver)}</b></div>
      <div><small>Places disponibles</small><b>${x.seats}</b></div>
      <div><small>Contribution par passager</small><b>${Number(x.price).toFixed(2)} TND</b></div>
      <div><small>Véhicule</small><b>${escapeHTML(x.car||'Non précisé')}</b></div>
      ${x.distance?`<div><small>Distance estimée</small><b>${escapeHTML(x.distance)} km</b></div>`:''}
      ${x.duration?`<div><small>Durée estimée</small><b>${escapeHTML(x.duration)}</b></div>`:''}
    </div>`;
  $('detailsBookButton').disabled=x.seats<1;
  $('detailsBookButton').textContent=x.seats<1?'Complet':'Réserver une place';
  $('tripDetailsModal').classList.remove('hidden');
}
function closeTripDetails(){ $('tripDetailsModal').classList.add('hidden');detailsTripId=null; }
$('closeTripDetails').addEventListener('click',closeTripDetails);
$('tripDetailsModal').addEventListener('click',e=>{if(e.target===$('tripDetailsModal'))closeTripDetails()});
$('detailsBookButton').addEventListener('click',()=>{const id=detailsTripId;closeTripDetails();if(id)bookTrip(id);});
let pendingBookingTripId=null,bookingMap=null,bookingMarker=null,selectedPickup=null,leafletPromise=null;
function loadLeaflet(){
  if(window.L)return Promise.resolve(true);
  if(leafletPromise)return leafletPromise;
  leafletPromise=new Promise(resolve=>{
    const providers=['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
    let index=0;
    const tryNext=()=>{
      if(window.L){resolve(true);return;}
      if(index>=providers.length){resolve(false);return;}
      const script=document.createElement('script');script.src=providers[index++];script.onload=()=>resolve(!!window.L);script.onerror=tryNext;document.head.appendChild(script);
    };
    tryNext();
  });
  return leafletPromise;
}
function hasValidGPS(obj){return obj && obj.gpsLat!==null && obj.gpsLat!==undefined && obj.gpsLon!==null && obj.gpsLon!==undefined && Number.isFinite(Number(obj.gpsLat)) && Number.isFinite(Number(obj.gpsLon));}
function openBookingModal(trip){
  pendingBookingTripId=trip.id;selectedPickup=null;
  if(bookingMarker&&bookingMap){bookingMap.removeLayer(bookingMarker);bookingMarker=null;}
  $('bookingError').textContent='';$('pickupLocation').value=trip.from;
  $('bookingRouteLabel').textContent=`${trip.from} → ${trip.to} · ${formatDate(trip.date)} à ${trip.time}`;
  $('mapCoordinates').textContent='Chargement de la carte…';$('bookingModal').classList.remove('hidden');
  setTimeout(async()=>{
    const ready=await loadLeaflet();
    if(!ready){$('bookingError').textContent='Impossible de charger la carte. Vérifiez Internet puis rechargez la page.';$('mapCoordinates').textContent='Carte indisponible';return;}
    try{
      if(!bookingMap){
        bookingMap=L.map('bookingMap',{scrollWheelZoom:true}).setView([34.0,9.5],7);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(bookingMap);
        bookingMap.on('click',e=>setPickupPoint(e.latlng.lat,e.latlng.lng,'Point choisi sur la carte'));
      }
      requestAnimationFrame(()=>bookingMap.invalidateSize(true));
      setTimeout(()=>bookingMap&&bookingMap.invalidateSize(true),250);
      if(hasValidGPS(trip)){
        const lat=Number(trip.gpsLat),lon=Number(trip.gpsLon);
        bookingMap.setView([lat,lon],15);setPickupPoint(lat,lon,trip.gpsLabel||`Position GPS du conducteur – ${trip.from}`);
        $('mapCoordinates').textContent='Position GPS du conducteur chargée. Vous pouvez déplacer le marqueur.';return;
      }
      try{const point=await geocode(trip.from);bookingMap.setView([point.lat,point.lon],13);setPickupPoint(point.lat,point.lon,trip.from);}
      catch{bookingMap.setView([34.0,9.5],7);$('mapCoordinates').textContent='Carte prête : cliquez dessus pour choisir le lieu de rendez-vous.';}
    }catch(error){$('bookingError').textContent='Erreur lors de l’ouverture de la carte. Fermez puis réessayez.';console.error('Booking map error:',error);}
  },220);
}
function setPickupPoint(lat,lon,label){selectedPickup={lat:Number(lat),lon:Number(lon)};if(bookingMarker){bookingMarker.setLatLng([lat,lon])}else{bookingMarker=L.marker([lat,lon],{draggable:true}).addTo(bookingMap);bookingMarker.on('dragend',e=>{const p=e.target.getLatLng();selectedPickup={lat:p.lat,lon:p.lng};$('pickupLocation').value='Point déplacé sur la carte';$('mapCoordinates').textContent=`${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`})}$('pickupLocation').value=label||'Point choisi sur la carte';$('mapCoordinates').textContent=`${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`;}
function closeBookingModal(){ $('bookingModal').classList.add('hidden');pendingBookingTripId=null; }
function bookTrip(id){const x=trips().find(t=>t.id===id);if(!x){toast('Trajet introuvable. Actualisez la page.');return}if(x.seats<1){toast('Désolé, aucune place disponible.');return}const u=user();if(!u){toast('Connectez-vous pour réserver une place.');window.location.href='connexion.html';return}if(x.driver.toLowerCase()===u.name.toLowerCase()){toast('Vous ne pouvez pas réserver votre propre trajet.');return}if(bookings().some(b=>b.tripId===id&&b.passenger.toLowerCase()===u.name.toLowerCase())){toast('Vous avez déjà réservé ce trajet.');return}openBookingModal(x)}
$('closeBookingModal').addEventListener('click',closeBookingModal);$('cancelBookingModal').addEventListener('click',closeBookingModal);
$('useMyLocation').addEventListener('click',()=>{if(!bookingMap){$('bookingError').textContent='Attendez le chargement de la carte puis réessayez.';return}if(!navigator.geolocation){$('bookingError').textContent='La géolocalisation n’est pas prise en charge par ce navigateur.';return}$('bookingError').textContent='';navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude}=pos.coords;bookingMap.setView([latitude,longitude],15);setPickupPoint(latitude,longitude,'Ma position actuelle')},()=>{$('bookingError').textContent='Position indisponible. Autorisez la géolocalisation ou choisissez un point sur la carte.'},{enableHighAccuracy:true,timeout:10000});});
$('confirmBooking').addEventListener('click',()=>{const id=pendingBookingTripId;if(!id)return;const arr=trips(),x=arr.find(t=>t.id===id),u=user();if(!x||!u){$('bookingError').textContent='Impossible de confirmer cette réservation. Réessayez.';return}if(x.seats<1){$('bookingError').textContent='Il ne reste plus de place disponible.';return}if(!selectedPickup){$('bookingError').textContent='Choisissez un lieu de rendez-vous sur la carte.';return}if(bookings().some(b=>b.tripId===id&&b.passenger.toLowerCase()===u.name.toLowerCase())){$('bookingError').textContent='Vous avez déjà réservé ce trajet.';return}x.seats--;save(STORAGE_KEY,arr);const booking={id:'b'+Date.now(),tripId:id,passenger:u.name,driver:x.driver,from:x.from,to:x.to,date:x.date,time:x.time,price:x.price,pickupLocation:$('pickupLocation').value.trim()||'Point GPS du trajet',pickupLat:selectedPickup.lat,pickupLon:selectedPickup.lon,locationSource:x.gpsLat!=null?'GPS du conducteur':'Point confirmé sur la carte'};const bs=bookings();bs.push(booking);save(BOOK_KEY,bs);closeBookingModal();renderAll();toast(`Réservation confirmée pour ${u.name} ! Préparation du partage de localisation…`);$('reservations').scrollIntoView({behavior:'smooth'});setTimeout(()=>shareBookingLocation(booking.id),350);});

function cancelBooking(id){const bs=bookings(),b=bs.find(x=>x.id===id);if(!b)return;const ts=trips(),t=ts.find(x=>x.id===b.tripId);if(t){t.seats++;save(STORAGE_KEY,ts)}save(BOOK_KEY,bs.filter(x=>x.id!==id));renderAll();toast('Réservation annulée.')}
function deleteTrip(id){const ts=trips();save(STORAGE_KEY,ts.filter(x=>x.id!==id));renderAll();toast('Trajet supprimé.')}
function renderAccount(){
  const u=user(),mine=trips().filter(x=>u&&x.driver.toLowerCase()===u.name.toLowerCase()),mineB=bookings().filter(x=>u&&x.passenger.toLowerCase()===u.name.toLowerCase());
  $('accountTripCount').textContent=mine.length;
  $('accountBookingCount').textContent=mineB.length;
  $('accountSeatCount').textContent=mine.reduce((sum,x)=>sum+(Number(x.seats)||0),0);
  $('myTrips').innerHTML=mine.length?mine.map(x=>`<article class="account-trip-item">
    <div class="account-trip-route"><span>${escapeHTML(x.from)}</span><b aria-hidden="true">→</b><span>${escapeHTML(x.to)}</span></div>
    <div class="account-trip-meta"><span>▦ ${formatDate(x.date)} · ${escapeHTML(x.time||'Heure non précisée')}</span><span>♧ ${Number(x.seats)||0} place(s) disponible(s)</span>${x.price!==undefined?`<span>${Number(x.price).toFixed(2)} TND / passager</span>`:''}</div>
    <div class="account-trip-footer"><span class="account-status ${Number(x.seats)>0?'available':'full'}">${Number(x.seats)>0?'Places disponibles':'Complet'}</span><button onclick="deleteTrip('${x.id}')">Supprimer</button></div>
  </article>`).join(''):'<div class="account-empty"><span class="account-empty-icon">↗</span><b>Aucun trajet proposé</b><p>Publiez votre premier trajet et retrouvez-le ici.</p><a href="#proposer">Proposer un trajet →</a></div>';
  $('myBookings').innerHTML=mineB.length?mineB.map(x=>{
    const hasPoint=x.pickupLat!==null&&x.pickupLat!==undefined&&x.pickupLon!==null&&x.pickupLon!==undefined&&Number.isFinite(Number(x.pickupLat))&&Number.isFinite(Number(x.pickupLon));
    const lat=Number(x.pickupLat),lon=Number(x.pickupLon);
    const mapLink=hasPoint?`https://www.google.com/maps?q=${encodeURIComponent(lat)},${encodeURIComponent(lon)}`:'';
    const sharePanel=hasPoint?`<div class="reservation-share-card"><div class="share-card-icon" aria-hidden="true">⌖</div><div class="share-card-content"><span class="location-eyebrow">LIEU DE RENDEZ-VOUS</span><h4>Partager votre point de rencontre</h4><p class="location-name">${escapeHTML(x.pickupLocation||'Point choisi sur la carte')}</p><p class="location-coords">Coordonnées GPS : ${lat.toFixed(5)}, ${lon.toFixed(5)}</p><div class="location-actions"><button class="location-action primary" type="button" onclick="shareBookingLocation('${escapeHTML(x.id)}')">↗ Partager</button><a class="location-action whatsapp-share" href="https://wa.me/?text=${encodeURIComponent(`Mon lieu de rendez-vous pour ${x.from} → ${x.to} : ${x.pickupLocation||'Point de rendez-vous'}\n${mapLink}`)}" target="_blank" rel="noopener">WhatsApp</a><button class="location-action" type="button" onclick="copyBookingLocation('${escapeHTML(x.id)}')">Copier le lien</button><a class="location-action" href="${mapLink}" target="_blank" rel="noopener">Ouvrir dans Maps</a></div><small class="location-hint">Le partage envoie un lien de localisation cliquable, pas une capture d’écran de la carte.</small></div></div>`:'<div class="map-missing">Aucun point GPS enregistré pour cette réservation.</div>';
    return `<article class="booking-reservation-card"><div class="booking-reservation-head"><div><b>${escapeHTML(x.from)} <span>→</span> ${escapeHTML(x.to)}</b><small>${formatDate(x.date)} · ${escapeHTML(x.time||'')}</small></div><button class="cancel-booking-btn" onclick="cancelBooking('${escapeHTML(x.id)}')">Annuler</button></div><div class="booking-info"><small class="booking-pickup-label">Lieu sélectionné : ${escapeHTML(x.pickupLocation||'Non précisé')}</small>${sharePanel}</div></article>`;
  }).join(''):'<div class="account-empty"><span class="account-empty-icon">✓</span><b>Aucune réservation pour le moment</b><p>Les trajets que vous réservez apparaîtront ici.</p><a href="#trajets">Trouver un trajet →</a></div>';
}

function getBookingShareData(id){
  const booking=bookings().find(b=>b.id===id);
  if(!booking||!Number.isFinite(Number(booking.pickupLat))||!Number.isFinite(Number(booking.pickupLon)))return null;
  const lat=Number(booking.pickupLat),lon=Number(booking.pickupLon);
  const url=`https://www.google.com/maps?q=${lat},${lon}`;
  const text=`Lieu de rendez-vous CampusRide\nTrajet : ${booking.from} → ${booking.to}\nPoint : ${booking.pickupLocation||'Point de rendez-vous'}\nCoordonnées : ${lat.toFixed(6)}, ${lon.toFixed(6)}\nLocalisation : ${url}`;
  return {booking,lat,lon,url,text};
}
async function shareBookingLocation(id){
  const data=getBookingShareData(id);
  if(!data){toast('Aucune localisation disponible pour cette réservation.');return}
  try{
    if(navigator.share){await navigator.share({title:'Lieu de rendez-vous CampusRide',text:data.text,url:data.url});}
    else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.text);toast('Message et lien de localisation copiés. Partagez-les dans WhatsApp ou Messenger.');}
    else{window.prompt('Copiez ce message pour partager votre localisation :',data.text);}
  }catch(error){if(error.name!=='AbortError')toast('Le partage a échoué. Utilisez « Copier le lien » ou WhatsApp.');}
}
async function copyBookingLocation(id){
  const data=getBookingShareData(id);
  if(!data){toast('Aucune localisation disponible pour cette réservation.');return}
  try{await navigator.clipboard.writeText(data.text);toast('Lien et détails du rendez-vous copiés !');}
  catch{window.prompt('Copiez les informations de localisation :',data.text);}
}
function starsText(n){const value=Math.max(1,Math.min(5,Number(n)||0));return '★'.repeat(value)+'☆'.repeat(5-value)}
function formatReviewDate(d){if(!d)return '';return new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'})}
function renderReviewDriverOptions(){const select=$('reviewDriver');if(!select)return;const current=user()?.name||'';const names=[...new Set([...seedTrips.map(t=>t.driver),...trips().map(t=>t.driver)])].filter(n=>n.toLocaleLowerCase('fr')!==current.toLocaleLowerCase('fr')).sort((a,b)=>a.localeCompare(b,'fr'));const previous=select.value;select.innerHTML='<option value="">Choisir un conducteur</option>'+names.map(n=>`<option value="${escapeHTML(n)}">${escapeHTML(n)}</option>`).join('');if(names.includes(previous))select.value=previous;else select.value='';const wrap=$('reviewDriverWrap');if($('reviewType').value==='driver'&&!names.length){$('reviewError').textContent='Aucun conducteur disponible à évaluer avec ce profil.'}}
function renderReviews(){
  const list=reviews().slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const siteReviews=list.filter(r=>r.kind==='site'),driverReviews=list.filter(r=>r.kind==='driver');
  const avg=siteReviews.length?(siteReviews.reduce((sum,r)=>sum+Number(r.rating||0),0)/siteReviews.length).toFixed(1):'—';
  $('reviewSummary').innerHTML=`<span class="review-summary-site"><strong>${avg}/5</strong><span>Note moyenne du site · ${siteReviews.length} avis</span></span><span class="review-summary-drivers"><strong>${driverReviews.length}</strong><span>Avis sur les conducteurs</span></span>`;
  $('reviewList').innerHTML=list.map(r=>{
    const activeUser=user();
    const sameAuthor=activeUser?.name&&String(activeUser.name).trim().toLocaleLowerCase('fr')===String(r.author||'').trim().toLocaleLowerCase('fr');
    const authorPhoto=r.photo||(sameAuthor?activeUser.avatar:'');
    const photo=authorPhoto?`<img class="review-photo" src="${escapeHTML(authorPhoto)}" alt="Photo de ${escapeHTML(r.author)}" loading="lazy">`:`<div class="review-photo review-initial" aria-label="Profil de ${escapeHTML(r.author)}">${escapeHTML((r.author||'?').charAt(0).toUpperCase())}</div>`;
    const target=r.kind==='driver'?`Avis sur le conducteur ${escapeHTML(r.driver||'')}`:'Avis sur le site CampusRide';
    return `<article class="review-card"><div class="review-card-top">${photo}<div class="review-person"><b>${escapeHTML(r.author||'Utilisateur')}</b><small>${formatReviewDate(r.date)}</small></div></div><span class="review-type-pill">${target}</span><div class="stars" aria-label="Note ${Number(r.rating)} sur 5">${starsText(r.rating)}</div><blockquote>« ${escapeHTML(r.comment||'')} »</blockquote><small class="review-date">${r.demo?'Avis de démonstration':'Publié sur la plateforme'}</small></article>`;
  }).join('');
  renderReviewDriverOptions();
}
function addReview(e){
  e.preventDefault();$('reviewError').textContent='';$('reviewSuccess').classList.add('hidden');
  const current=user();
  if(!current?.name){
    $('reviewError').textContent='Connectez-vous pour publier un avis. Votre nom et votre photo de profil seront associés à votre commentaire.';
    toast('Veuillez vous connecter avant de publier un avis.');
    return;
  }
  const kind=$('reviewType').value,driver=kind==='driver'?$('reviewDriver').value:'';
  const comment=$('reviewComment').value.trim(),rating=Number($('reviewRating').value);
  if(comment.length<10){$('reviewError').textContent='Votre commentaire doit contenir au moins 10 caractères.';return}
  if(comment.length>300){$('reviewError').textContent='Votre commentaire ne peut pas dépasser 300 caractères.';return}
  const letters=comment.toLocaleLowerCase('fr').replace(/[^a-zà-ÿ]/gi,'');
  if(letters.length>=8){const counts={};for(const ch of letters)counts[ch]=(counts[ch]||0)+1;const maxRepeated=Math.max(...Object.values(counts));if(maxRepeated/letters.length>=0.8){$('reviewError').textContent='Merci de rédiger un commentaire compréhensible, sans répétition excessive de caractères.';return}}
  if(kind==='driver'&&!driver){$('reviewError').textContent='Choisissez un conducteur.';return}if(kind==='driver'&&driver.toLocaleLowerCase('fr')===current.name.toLocaleLowerCase('fr')){$('reviewError').textContent='Vous ne pouvez pas publier un avis sur vous-même en tant que conducteur.';renderReviewDriverOptions();return}
  const all=reviews();
  all.unshift({id:'r'+Date.now(),kind,driver,author:current.name,rating,comment,photo:current.avatar||null,date:new Date().toISOString().slice(0,10),demo:false});
  save(REVIEW_KEY,all);$('reviewForm').reset();$('reviewDriverWrap').classList.add('hidden');$('reviewCharCount').textContent='0';setReviewRating(5);renderReviews();$('reviewSuccess').classList.remove('hidden');toast('Merci ! Votre avis a été publié.');
}
$('reviewType').addEventListener('change',()=>{$('reviewDriverWrap').classList.toggle('hidden',$('reviewType').value!=='driver');$('reviewError').textContent='';renderReviewDriverOptions()});
const ratingLabels={1:'À améliorer',2:'Moyen',3:'Bien',4:'Très bien',5:'Excellent'};
function setReviewRating(value){
  $('reviewRating').value=String(value);
  $('ratingValue').textContent=`${value}/5 · ${ratingLabels[value]}`;
  document.querySelectorAll('.rating-star').forEach(button=>{
    const selected=Number(button.dataset.rating)<=value;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-checked',String(Number(button.dataset.rating)===value));
  });
}
document.querySelectorAll('.rating-star').forEach(button=>button.addEventListener('click',()=>setReviewRating(Number(button.dataset.rating))));
$('reviewComment').addEventListener('input',()=>{
  $('reviewCharCount').textContent=$('reviewComment').value.length;
  $('reviewSuccess').classList.add('hidden');
});
setReviewRating(5);
$('reviewForm').addEventListener('submit',addReview);
function renderAll(){renderTrips();renderAccount();renderReviews()}
$('searchForm').addEventListener('submit',async e=>{e.preventDefault();const from=$('searchFrom').value.trim(),to=$('searchTo').value.trim();$('filterFrom').value=from;$('filterTo').value=to;$('filterDate').value=$('searchDate').value;$('filterSeats').value=$('searchSeats').value;renderTrips();$('searchRouteResult').classList.remove('hidden');$('searchRouteTitle').textContent=`${from} → ${to}`;$('searchRouteText').textContent='Calcul de la distance et de la durée selon votre recherche…';$('trajets').scrollIntoView({behavior:'smooth'});try{const estimate=await getRouteEstimate(from,to);$('searchRouteText').textContent=`Distance routière estimée : ${estimate.distance} km · Durée estimée : ${estimate.duration}. Calcul effectué pour les villes saisies.`}catch(err){$('searchRouteText').textContent=err.message+' Les trajets disponibles restent affichés selon vos filtres.'}});$('swapCities').onclick=()=>{const a=$('searchFrom').value;$('searchFrom').value=$('searchTo').value;$('searchTo').value=a};['filterFrom','filterTo','filterDate','filterSeats'].forEach(id=>$(id).addEventListener('input',renderTrips));$('clearFilters').onclick=()=>{['filterFrom','filterTo','filterDate'].forEach(id=>$(id).value='');$('filterSeats').value='0';renderTrips()};
// Géocodage robuste : Nominatim en priorité, Photon en secours.
// Le cache local évite de redemander les coordonnées des mêmes villes.
const geocodeCache=new Map();
try{const saved=JSON.parse(localStorage.getItem('waselni_geocode_cache_v1')||'{}');Object.entries(saved).forEach(([k,v])=>geocodeCache.set(k,v))}catch{}
let lastNominatimRequest=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function fetchJson(url,options={},timeoutMs=15000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{const response=await fetch(url,{...options,signal:controller.signal});if(!response.ok)throw new Error(`HTTP ${response.status}`);return await response.json()}
  catch(error){if(error.name==='AbortError')throw new Error('Le service met trop de temps à répondre. Réessayez.');throw error}
  finally{clearTimeout(timer)}
}
async function geocodeWithNominatim(city){
  const elapsed=Date.now()-lastNominatimRequest;
  if(elapsed<1100)await wait(1100-elapsed);
  lastNominatimRequest=Date.now();
  const params=new URLSearchParams({format:'jsonv2',countrycodes:'tn',limit:'1',q:`${city}, Tunisia`});
  const data=await fetchJson(`https://nominatim.openstreetmap.org/search?${params}`,{headers:{'Accept':'application/json','Accept-Language':'fr'}});
  if(!Array.isArray(data)||!data.length)return null;
  return {lat:Number(data[0].lat),lon:Number(data[0].lon),label:data[0].display_name||city,provider:'Nominatim'};
}
async function geocodeWithPhoton(city){
  const params=new URLSearchParams({q:`${city}, Tunisia`,limit:'5',lang:'fr'});
  const data=await fetchJson(`https://photon.komoot.io/api/?${params}`,{headers:{'Accept':'application/json'}});
  const features=Array.isArray(data.features)?data.features:[];
  const match=features.find(f=>String(f.properties?.countrycode||'').toUpperCase()==='TN')||features[0];
  if(!match||!Array.isArray(match.geometry?.coordinates))return null;
  const [lon,lat]=match.geometry.coordinates;
  return {lat:Number(lat),lon:Number(lon),label:match.properties?.name||city,provider:'Photon'};
}
async function geocode(city){
  const clean=city.trim(),key=clean.toLocaleLowerCase('fr');
  if(!clean)throw new Error('Saisissez une ville.');
  if(geocodeCache.has(key))return geocodeCache.get(key);
  let point=null,primaryError=null;
  try{point=await geocodeWithNominatim(clean)}catch(error){primaryError=error}
  if(!point){
    try{point=await geocodeWithPhoton(clean)}catch(fallbackError){
      const reason=primaryError?.message||fallbackError?.message||'connexion indisponible';
      throw new Error(`Impossible de localiser « ${clean} » pour le moment (${reason}). Vérifiez votre connexion puis réessayez.`);
    }
  }
  if(!point||!Number.isFinite(point.lat)||!Number.isFinite(point.lon))throw new Error(`Ville introuvable en Tunisie : ${clean}. Vérifiez l’orthographe.`);
  geocodeCache.set(key,point);
  try{localStorage.setItem('waselni_geocode_cache_v1',JSON.stringify(Object.fromEntries(geocodeCache)))}catch{}
  return point;
}
async function getRouteEstimate(from,to){
  if(!from||!to)throw new Error('Saisissez une ville de départ et une destination.');
  if(from.trim().toLocaleLowerCase('fr')===to.trim().toLocaleLowerCase('fr'))throw new Error('Choisissez deux villes différentes.');
  const a=await geocode(from),b=await geocode(to);
  const url=`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false&alternatives=false&steps=false`;
  let data;
  try{data=await fetchJson(url,{headers:{'Accept':'application/json'}})}catch(error){throw new Error(`Le service de calcul d’itinéraire est indisponible : ${error.message}. Réessayez plus tard.`)}
  if(data.code!=='Ok'||!data.routes?.length)throw new Error('Aucun itinéraire routier trouvé entre ces deux villes.');
  const route=data.routes[0],km=(route.distance/1000).toFixed(1),mins=Math.round(route.duration/60),duration=mins>=60?`${Math.floor(mins/60)} h ${mins%60} min`:`${mins} min`;
  return {distance:km,duration,fromLabel:a.label,toLabel:b.label,provider:`${a.provider} / ${b.provider}`};
}
let calculatedRoute=null;
let offerGPSPoint=null;
async function calculateRoute(){const from=$('offerFrom').value.trim(),to=$('offerTo').value.trim();const btn=$('routeButton');btn.disabled=true;btn.textContent='Calcul…';$('offerError').textContent='';$('routeResult').querySelector('small').textContent='Recherche des villes et calcul de l’itinéraire…';try{calculatedRoute=await getRouteEstimate(from,to);$('routeResult').querySelector('small').textContent=`${calculatedRoute.distance} km · ${calculatedRoute.duration} (estimation routière)`;toast('Itinéraire calculé avec succès.');return calculatedRoute}catch(err){calculatedRoute=null;$('routeResult').querySelector('small').textContent='Calcul non disponible. Vérifiez les villes ou réessayez.';$('offerError').textContent=err.message;return null}finally{btn.disabled=false;btn.textContent='Calculer'}}
$('routeButton').addEventListener('click',calculateRoute);$('offerFrom').addEventListener('change',()=>calculatedRoute=null);$('offerTo').addEventListener('change',()=>calculatedRoute=null);
$('captureTripGPS').addEventListener('click',()=>{const status=$('tripGpsStatus'),button=$('captureTripGPS');if(!navigator.geolocation){status.textContent='La géolocalisation n’est pas prise en charge par ce navigateur.';return}button.disabled=true;status.textContent='Récupération de votre position GPS…';navigator.geolocation.getCurrentPosition(pos=>{offerGPSPoint={lat:pos.coords.latitude,lon:pos.coords.longitude,label:'Position GPS du conducteur'};status.textContent=`Position enregistrée : ${offerGPSPoint.lat.toFixed(5)}, ${offerGPSPoint.lon.toFixed(5)}. Elle sera jointe aux réservations.`;button.disabled=false;toast('Position GPS ajoutée au trajet.')},err=>{status.textContent=err.code===1?'Autorisez l’accès à votre position pour ajouter le GPS.':'Position GPS indisponible. Réessayez ou vérifiez les autorisations.';button.disabled=false},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})});
$('offerForm').addEventListener('submit',e=>{e.preventDefault();$('offerError').textContent='';const u=user(),driver=$('driverName').value.trim();if(!u){$('offerError').textContent='Connectez-vous avant de proposer un trajet.';return}if(driver.toLowerCase()!==u.name.toLowerCase()){ $('offerError').textContent='Pour cette démo, utilisez le même prénom que votre profil.';return}const date=$('offerDate').value;if(date<today){$('offerError').textContent='La date doit être aujourd’hui ou dans le futur.';return}const item={id:'t'+Date.now(),from:$('offerFrom').value.trim(),to:$('offerTo').value.trim(),date,time:$('offerTime').value,driver,seats:Number($('offerSeats').value),price:Number($('offerPrice').value),car:$('offerCar').value.trim(),distance:calculatedRoute?.distance||null,duration:calculatedRoute?.duration||null,gpsLat:offerGPSPoint?.lat??null,gpsLon:offerGPSPoint?.lon??null,gpsLabel:offerGPSPoint?.label||null};if(!item.from||!item.to||item.from.toLowerCase()===item.to.toLowerCase()){ $('offerError').textContent='Vérifiez les villes de départ et d’arrivée.';return}if(item.date<today){$('offerError').textContent='La date du trajet ne peut pas être dans le passé.';return}if(!Number.isInteger(item.seats)||item.seats<1||item.seats>8){$('offerError').textContent='Choisissez entre 1 et 8 places disponibles.';return}if(!Number.isFinite(item.price)||item.price<0){$('offerError').textContent='La contribution doit être un montant positif ou nul.';return}const arr=trips();arr.unshift(item);save(STORAGE_KEY,arr);$('publishSuccessDetails').textContent=`${item.from} → ${item.to} · ${formatDate(item.date)} à ${item.time}. Votre annonce est visible dans les trajets disponibles.`;$('publishSuccess').classList.remove('hidden');e.target.reset();$('offerDate').min=today;$('driverName').value=user()?.name||'';$('routeResult').querySelector('small').textContent='Renseignez les villes puis cliquez sur « Calculer ». ';calculatedRoute=null;offerGPSPoint=null;$('tripGpsStatus').textContent='Ajoutez le point GPS de départ pour le partager avec les passagers après réservation.';renderAll();toast('Votre trajet a été publié !');$('trajets').scrollIntoView({behavior:'smooth'})});
$('dismissPublishSuccess')?.addEventListener('click',()=>$('publishSuccess').classList.add('hidden'));
$('seePublishedTrip')?.addEventListener('click',()=>$('publishSuccess').classList.add('hidden'));
$('logoutButton')?.addEventListener('click',()=>{localStorage.removeItem(USER_KEY);applySavedProfile();renderAll();$('profileMenu').classList.remove('open');toast('Vous êtes déconnecté(e).')});applySavedProfile();
$('menuToggle').onclick=()=>$('mainNav').classList.toggle('open');document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>$('mainNav').classList.remove('open')));$('profileBtn').onclick=()=>{const open=$('profileMenu').classList.toggle('open');$('profileBtn').setAttribute('aria-expanded',String(open))};document.addEventListener('click',e=>{if(!$('profileMenu').contains(e.target)&&!$('profileBtn').contains(e.target)){$('profileMenu').classList.remove('open');$('profileBtn').setAttribute('aria-expanded','false')}});
renderAll();


// Barre de recherche flottante : reste accessible après avoir quitté le hero.
(function initStickySearch(){
  const original=document.getElementById('searchForm');
  const header=document.querySelector('.site-header');
  if(!original||!header)return;
  const shell=document.createElement('div');
  shell.className='sticky-search-shell';
  shell.setAttribute('aria-label','Recherche rapide de trajet');
  const clone=original.cloneNode(true);
  clone.id='stickySearchForm';
  clone.querySelectorAll('[id]').forEach(el=>{
    const oldId=el.id;
    el.id='sticky-'+oldId;
  });
  clone.classList.add('sticky-search-panel');
  shell.appendChild(clone);
  document.body.appendChild(shell);

  const pairs=[
    ['searchFrom','sticky-searchFrom'],
    ['searchTo','sticky-searchTo'],
    ['searchDate','sticky-searchDate'],
    ['searchSeats','sticky-searchSeats']
  ];
  const syncFromOriginal=()=>{
    pairs.forEach(([source,target])=>{
      const a=document.getElementById(source),b=document.getElementById(target);
      if(a&&b)b.value=a.value;
    });
  };
  const syncToOriginal=()=>{
    pairs.forEach(([source,target])=>{
      const a=document.getElementById(source),b=document.getElementById(target);
      if(a&&b)a.value=b.value;
    });
  };
  clone.addEventListener('submit',event=>{
    event.preventDefault();
    syncToOriginal();
    original.requestSubmit();
  });
  const stickySwap=clone.querySelector('#sticky-swapCities');
  if(stickySwap)stickySwap.addEventListener('click',()=>{
    const a=document.getElementById('sticky-searchFrom');
    const b=document.getElementById('sticky-searchTo');
    const value=a.value;a.value=b.value;b.value=value;
  });
  pairs.forEach(([source,target])=>{
    const a=document.getElementById(source),b=document.getElementById(target);
    if(a&&b){
      a.addEventListener('input',syncFromOriginal);
      a.addEventListener('change',syncFromOriginal);
      b.addEventListener('input',()=>{});
    }
  });
  const updateVisibility=()=>{
    // La recherche reste dans le hero au chargement, puis devient fixe
    // uniquement lorsque sa position d'origine passe sous la navbar.
    const headerHeight=header.getBoundingClientRect().height;
    shell.style.top=(headerHeight+8)+'px';
    const originalTop=original.getBoundingClientRect().top;
    shell.classList.toggle('is-visible', originalTop <= headerHeight+8);
  };
  window.addEventListener('scroll',updateVisibility,{passive:true});
  window.addEventListener('resize',updateVisibility);
  syncFromOriginal();
  updateVisibility();
})();
