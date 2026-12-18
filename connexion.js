const ACCOUNTS_KEY='campusride_accounts_v1';
const ACTIVE_USER_KEY='waselni_user_v1';
document.getElementById('loginYear').textContent=new Date().getFullYear();
if(new URLSearchParams(location.search).get('created')==='1')document.getElementById('createdNotice').hidden=false;
document.getElementById('standaloneLoginForm').addEventListener('submit',event=>{
  event.preventDefault();
  const identity=document.getElementById('authIdentity').value.trim().toLowerCase();
  const password=document.getElementById('authPassword').value;
  const error=document.getElementById('authError');
  let accounts=[];
  try{accounts=JSON.parse(localStorage.getItem(ACCOUNTS_KEY))||[]}catch{accounts=[]}
  const account=accounts.find(item=>(String(item.email||'').toLowerCase()===identity||String(item.username||'').toLowerCase()===identity)&&item.password===password);
  if(!account){error.textContent='Identifiant ou mot de passe incorrect. Vérifiez vos informations.';return;}
  localStorage.setItem(ACTIVE_USER_KEY,JSON.stringify({name:account.name,email:account.email,username:account.username,avatar:account.avatar||''}));
  window.location.href='index.html';
});
