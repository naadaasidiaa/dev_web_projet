const ACCOUNT_KEY='campusride_accounts_v1';
const ACTIVE_USER_KEY='waselni_user_v1';
const readAccounts=()=>{try{return JSON.parse(localStorage.getItem(ACCOUNT_KEY))||[]}catch{return[]}};
document.getElementById('signupYear').textContent=new Date().getFullYear();
document.getElementById('signupForm').addEventListener('submit',event=>{
  event.preventDefault();
  const name=document.getElementById('signupName').value.trim();
  const username=document.getElementById('signupUsername').value.trim();
  const email=document.getElementById('signupEmail').value.trim().toLowerCase();
  const password=document.getElementById('signupPassword').value;
  const confirm=document.getElementById('signupConfirm').value;
  const error=document.getElementById('signupError');
  error.textContent='';
  if(password.length<6){error.textContent='Le mot de passe doit contenir au moins 6 caractères.';return;}
  if(password!==confirm){error.textContent='Les deux mots de passe ne correspondent pas.';return;}
  const accounts=readAccounts();
  if(accounts.some(a=>a.email.toLowerCase()===email)){error.textContent='Cette adresse e-mail possède déjà un compte.';return;}
  if(accounts.some(a=>a.username.toLowerCase()===username.toLowerCase())){error.textContent='Cet identifiant est déjà utilisé.';return;}
  accounts.push({name,username,email,password,createdAt:new Date().toISOString()});
  localStorage.setItem(ACCOUNT_KEY,JSON.stringify(accounts));
  window.location.href='connexion.html?created=1';
});
