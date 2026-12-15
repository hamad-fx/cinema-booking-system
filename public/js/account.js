/** Member 5: registration, login, logout and safe UI state. */
import {api,esc} from './api.js';
export function showAccount(state,nav,notify,afterAuth){
  document.getElementById('app').innerHTML=`<section class="auth-box panel"><span class="eyebrow">WELCOME TO CINEVERSE</span><h1 id="auth-title">Sign In</h1><p class="muted" id="auth-desc">Log in to book tickets and view reservations.</p><div class="actions"><button class="secondary" id="login-tab">Sign In</button><button class="secondary" id="signup-tab">Create Account</button></div><form id="auth-form"><div id="name-field" class="field hidden"><label for="auth-name">Full Name</label><input id="auth-name" name="name" placeholder="Your name" maxlength="80"></div><div class="field"><label for="auth-email">Email</label><input type="email" name="email" id="auth-email" required placeholder="you@example.com"></div><div class="field"><label for="auth-password">Password</label><input type="password" name="password" id="auth-password" required minlength="8" placeholder="At least 8 characters"></div><div class="actions"><button class="primary" type="submit" id="auth-submit">Sign In →</button></div></form><p class="muted small">Passwords are hashed on the server. Never use a real payment card on this demo.</p></section>`;
  let register=false;
  const toggle=value=>{register=value;document.getElementById('name-field').classList.toggle('hidden',!register);document.getElementById('auth-name').required=register;document.getElementById('auth-title').textContent=register?'Create Your Account':'Sign In';document.getElementById('auth-submit').textContent=register?'Create Account →':'Sign In →';};
  document.getElementById('signup-tab').onclick=()=>toggle(true);document.getElementById('login-tab').onclick=()=>toggle(false);
  document.getElementById('auth-form').onsubmit=async e=>{e.preventDefault();const btn=document.getElementById('auth-submit');btn.disabled=true;const f=new FormData(e.target);try{const data=await api(register?'/auth/register':'/auth/login',register?{name:f.get('name'),email:f.get('email'),password:f.get('password')}:{email:f.get('email'),password:f.get('password')});state.user=data.user;const fav=await api('/favorites');state.favorites=fav.movie_ids;notify(`Welcome, ${state.user.name}!`);afterAuth();}catch(err){notify(err.message);btn.disabled=false;}};
}

export function showProfile(state,nav,notify){
  if(!state.user){
    nav('login');
    return;
  }

  document.getElementById('app').innerHTML=`
    <section class="panel auth-box">
      <span class="eyebrow">YOUR CINEVERSE ACCOUNT</span>
      <h1>My Profile</h1>
      <p class="muted">Manage your personal information and password.</p>

      <h2>Personal Information</h2>
      <form id="profile-form">
        <div class="field">
          <label for="profile-name">Full Name</label>
          <input id="profile-name" name="name" required minlength="2" maxlength="80" value="${esc(state.user.name)}">
        </div>
        <div class="field">
          <label for="profile-email">Email</label>
          <input type="email" id="profile-email" name="email" required maxlength="180" value="${esc(state.user.email)}">
        </div>
        <div class="actions">
          <button class="primary" type="submit" id="profile-submit">Save Changes</button>
        </div>
      </form>

      <hr>

      <h2>Change Password</h2>
      <form id="password-form">
        <div class="field">
          <label for="current-password">Current Password</label>
          <input type="password" id="current-password" name="current_password" required>
        </div>
        <div class="field">
          <label for="new-password">New Password</label>
          <input type="password" id="new-password" name="new_password" required minlength="8" maxlength="128">
        </div>
        <div class="actions">
          <button class="primary" type="submit" id="password-submit">Change Password</button>
        </div>
      </form>
    </section>`;

  document.getElementById('profile-form').onsubmit=async e=>{
    e.preventDefault();
    const btn=document.getElementById('profile-submit');
    btn.disabled=true;
    const f=new FormData(e.target);

    try{
      const result=await api('/profile',{
        name:f.get('name'),
        email:f.get('email')
      });

      state.user=result.user;
      notify('Profile updated successfully!');
      nav('profile');
    }catch(err){
      notify(err.message);
      btn.disabled=false;
    }
  };

  document.getElementById('password-form').onsubmit=async e=>{
    e.preventDefault();
    const btn=document.getElementById('password-submit');
    btn.disabled=true;
    const f=new FormData(e.target);

    try{
      await api('/profile/password',{
        current_password:f.get('current_password'),
        new_password:f.get('new_password')
      });

      e.target.reset();
      notify('Password changed successfully!');
      btn.disabled=false;
    }catch(err){
      notify(err.message);
      btn.disabled=false;
    }
  };
}
