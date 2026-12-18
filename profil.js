const ACTIVE_USER_KEY='waselni_user_v1';
const ACCOUNTS_KEY='campusride_accounts_v1';
const $=id=>document.getElementById(id);
let activeUser=null, pendingAvatar='';
try{activeUser=JSON.parse(localStorage.getItem(ACTIVE_USER_KEY)||'null')}catch{}
if(!activeUser){
  window.location.href='connexion.html';
}else{
  $('profileName').value=activeUser.name||'';
  $('profileUsername').value=activeUser.username||'';
  $('profileEmail').value=activeUser.email||'';
  $('avatarPreview').src=activeUser.avatar||'assets/default-avatar.svg';
}
$('avatarInput').addEventListener('change',event=>{
  const file=event.target.files && event.target.files[0];
  if(!file)return;
  $('profileNotice').textContent='';
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)){
    $('profileNotice').textContent='Choisissez une image JPG, PNG ou WEBP.';
    event.target.value='';
    return;
  }
  if(file.size>5*1024*1024){
    $('profileNotice').textContent='La photo ne doit pas dépasser 5 Mo.';
    event.target.value='';
    return;
  }
  const reader=new FileReader();
  reader.onerror=()=>{$('profileNotice').textContent='La lecture de la photo a échoué. Réessayez.';};
  reader.onload=()=>{
    const image=new Image();
    image.onerror=()=>{$('profileNotice').textContent='Impossible de lire cette image.';};
    image.onload=()=>{
      const canvas=document.createElement('canvas');
      const max=240,scale=Math.min(1,max/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      const context=canvas.getContext('2d');
      if(!context){$('profileNotice').textContent='Votre navigateur ne peut pas traiter cette image.';return;}
      context.drawImage(image,0,0,canvas.width,canvas.height);
      pendingAvatar=canvas.toDataURL('image/jpeg',.72);
      $('avatarPreview').src=pendingAvatar;
      $('saveProfile').disabled=false;
      $('profileNotice').textContent='Aperçu prêt. Cliquez sur « Enregistrer la photo ».';
    };
    image.src=reader.result;
  };
  reader.readAsDataURL(file);
});
$('profileForm').addEventListener('submit',event=>{
  event.preventDefault();
  if(!pendingAvatar||!activeUser)return;
  const previousAvatar=activeUser.avatar||'';
  activeUser.avatar=pendingAvatar;
  try{
    const accounts=JSON.parse(localStorage.getItem(ACCOUNTS_KEY)||'[]');
    const index=accounts.findIndex(a=>a.email===activeUser.email);
    if(index>=0){
      accounts[index].avatar=pendingAvatar;
      localStorage.setItem(ACCOUNTS_KEY,JSON.stringify(accounts));
    }
    localStorage.setItem(ACTIVE_USER_KEY,JSON.stringify(activeUser));
    $('profileNotice').textContent='Votre photo de profil a été enregistrée.';
    $('saveProfile').disabled=true;
    pendingAvatar='';
  }catch(error){
    activeUser.avatar=previousAvatar;
    $('profileNotice').textContent='Espace de stockage insuffisant. Choisissez une image plus petite.';
  }
});
