'use strict';

// Firebase načítame až po otvorení rebríčka. Samotná jazda funguje aj bez siete.
(()=>{
  const panel=$('onlinePanel'),form=$('onlineForm'),account=$('onlineAccount');
  const email=$('onlineEmail'),password=$('onlinePassword'),submit=$('onlineSubmit');
  const list=$('onlineList'),status=$('onlineStatus'),own=$('onlineOwn');
  let session,context,pending,canSubmit=false;

  async function connect(){
    const base='https://www.gstatic.com/firebasejs/12.19.0/';
    const [{initializeApp},A,F]=await Promise.all([
      import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore-lite.js')
    ]);
    // FIREBASE-START
    // Verejná konfigurácia webovej aplikácie. Prístup k údajom riadi firestore.rules.
    const app=initializeApp({
      apiKey:'AIzaSyAGPd5FE3RIa9VXSQ1lujzL9kzbp00zdsY',
      authDomain:'frostline-339d8.firebaseapp.com',
      projectId:'frostline-339d8',appId:'1:645076266091:web:5d8f24225fc20bd9b1552e'
    });
    // Úložisko na github.io zdieľajú aj iné stránky toho istého vlastníka.
    // Prihlásenie patrí len otvorenej hre a neprežije obnovenie stránky.
    const auth=A.initializeAuth(app,{persistence:A.inMemoryPersistence}),db=F.getFirestore(app);
    // FIREBASE-END
    await auth.authStateReady();
    return {A,F,auth,db};
  }

  // Tá istá prezývka na každom zariadení, bez voľného textu a e-mailu v rebríčku.
  function alias(uid){
    let n=0;
    for(const c of uid)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
    const prefix=['Arctic','Polar','Silver','Snow','Ice','Solar','Moon','Alpine'];
    const animal=['Fox','Lynx','Wolf','Puma','Owl','Hawk','Panda','Otter'];
    return prefix[n%8]+animal[(n>>>3)%8]+' #'+String((n>>>6)%10000).padStart(4,'0');
  }
  function display(board,value){
    if(!board.escape)return num(value)+tr(' b.',' pts');
    const sec=Math.floor(value/1000);
    return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+tr(',','.')+String(value%1000).padStart(3,'0');
  }
  function better(board,best){
    return best===undefined||(board.escape?board.value<best:board.value>best);
  }
  function failure(error){
    switch(error.code){
      case 'auth/invalid-email':return tr('Skontroluj e-mail.','Check your email address.');
      case 'auth/weak-password':case 'auth/password-does-not-meet-requirements':
        return tr('Skús dlhšie heslo.','Try a longer password.');
      case 'auth/email-already-in-use':
        return tr('Skús sa prihlásiť alebo obnov heslo.','Try signing in or resetting your password.');
      case 'auth/invalid-credential':case 'auth/user-not-found':case 'auth/wrong-password':
        return tr('Skontroluj e-mail a heslo.','Check your email and password.');
      case 'auth/too-many-requests':case 'resource-exhausted':
        return tr('Priveľa pokusov. Skús to o chvíľu.','Too many requests. Try again later.');
      case 'permission-denied':case 'unauthenticated':
        return tr('Skontroluj overenie e-mailu alebo sa znova prihlás.','Check email verification or sign in again.');
      default:return tr('Spojenie sa nepodarilo. Skontroluj internet a skús to znova.',
        'Connection failed. Check your internet connection and try again.');
    }
  }
  function message(text){
    status.textContent=text;
    panel.scrollTop=0;
  }
  function showForm(create){
    form.dataset.create=String(create);
    password.autocomplete=create?'new-password':'current-password';
    password.minLength=create?8:1;
    password.value='';
  }
  function showAccount(user){
    form.hidden=!!user;
    account.hidden=!user;
    $('onlineAlias').textContent=user?alias(user.uid):'';
    $('onlineVerify').hidden=!user||user.emailVerified;
    if(user)form.reset();
  }
  function controls(busy){
    for(const node of panel.querySelectorAll('input,button:not(#onlineClose)'))node.disabled=busy;
    submit.disabled=busy||!canSubmit;
  }
  function showProfile(active){
    $('profileView').hidden=!active;
    $('boardView').hidden=active;
    $('profileTab').setAttribute('aria-pressed',String(active));
    $('boardTab').setAttribute('aria-pressed',String(!active));
    panel.scrollTop=0;
  }
  function clearBoard(){
    showProfile(false);
    if(context){context.loaded=false;context.profileReady=false;context.best=undefined}
    $('riderRows').replaceChildren();
    for(const id of ['riderLevel','riderXP','xpNext','riderRecords','riderMedals','onlineTarget'])$(id).textContent='';
    $('onlineTarget').hidden=$('raceHint').hidden=true;
    list.replaceChildren();
    $('onlineEmpty').hidden=submit.hidden=true;
    canSubmit=false;
    own.textContent='—';
  }
  function showTarget(board,results,uid,best){
    const target=$('onlineTarget');
    const place=results.findIndex(row=>row.id===uid);
    target.hidden=best===undefined;
    if(target.hidden)return;
    if(place===0){
      target.textContent=tr('Vedieš rebríček!','You lead the board!');
      return;
    }
    const rival=place<0?results.at(-1):results[place-1];
    if(!rival){target.hidden=true;return}
    const gap=Math.abs(rival.data().value-best)+1;
    target.textContent=tr('Predbehni ','Beat ')+alias(rival.id)+'  ·  '+
      (board.escape?'−'+decimal(gap/1000,3)+' s':'+'+num(gap)+tr(' b.',' pts'));
  }

  // Po štarte potrebujeme len prezývku a výsledok z otvorenej tabuľky.
  // Pri odvete platí rovnaký cieľ, aj keď je sieť už nedostupná.
  function raceTarget(name,value,escape){
    const target=display({escape},value);
    return {
      stats:()=>statRow(name,target),
      hud(r){
        const left=escape?Math.ceil((value-Math.round(r.seconds*1000))/100):value-r.score;
        if(r.rivalLeft===left)return;
        r.rivalLeft=left;
        const label=escape?(left<=0?tr('Čas vypršal','Time up'):decimal(left/10,1)+' s'):
          left<0?tr('Cieľ splnený','Target beaten'):'+'+num(left+1)+tr(' b.',' pts');
        hudText('runName',tr('Súper · ','Rival · ')+label);
      },
      result(r){
        if(escape&&r.avalanche.result!=='escaped')return this.stats();
        const delta=escape?value-Math.round(r.seconds*1000):r.score-value;
        const gap=escape?decimal(Math.abs(delta)/1000,3)+' s':num(Math.abs(delta))+tr(' b.',' pts');
        const text=delta===0?tr('Remíza','Tie'):delta>0?tr('Výhra o ','Won by ')+gap:tr('Strata ','Behind by ')+gap;
        return this.stats()+'<p class="raceResult'+(delta>0?' won':'')+'">'+text+'</p>';
      }
    };
  }

  // Profil zostavíme len na požiadanie z vlastných výsledkov. Opakované
  // prepnutie kariet v tom istom okne nepotrebuje ďalšie čítania.
  async function readProfile(board,{F,db,auth}){
    const uid=auth.currentUser.uid;
    const value=async id=>{
      if(id===board.id&&board.loaded)return board.best;
      const snapshot=await F.getDoc(F.doc(db,'boards',id,'entries',uid));
      return snapshot.data()?.value;
    };
    const rows=await Promise.all(courses.map((_,i)=>Promise.all([value('free-'+i),value('escape-'+i)])));
    if(context!==board||auth.currentUser?.uid!==uid)return;
    let records=0,medals=0;
    const body=$('riderRows');
    body.replaceChildren();
    rows.forEach(([points,time],i)=>{
      records+=Number(points!==undefined)+Number(time!==undefined);
      const count=courses[i].medals.filter(score=>points>=score).length;
      medals+=count;
      const row=body.insertRow();
      const name=document.createElement('th');
      name.scope='row';
      name.textContent=labelFor(courses[i].name);
      row.append(name);
      const score=row.insertCell();
      score.textContent=points===undefined?'—':num(points);
      if(count){
        score.dataset.medal=count;
        score.title=labelFor(['Bronz','Striebro','Zlato'][count-1]);
      }
      row.insertCell().textContent=time===undefined?'—':display({escape:true},time);
    });
    const xp=50*(records+medals),level=1+Math.floor(xp/250);
    $('riderLevel').textContent=tr('Úroveň ','Level ')+level;
    $('riderXP').textContent=num(xp)+' XP';
    $('xpFill').style.width=(level===10?100:xp%250/2.5)+'%';
    $('xpNext').textContent=level===10?tr('Najvyššia úroveň','Max level'):
      tr('Do ďalšej úrovne chýba ','Next level in ')+(250-xp%250)+' XP';
    $('riderRecords').textContent=records+' / '+(courses.length*2);
    $('riderMedals').textContent=medals+' / '+(courses.length*3);
    board.profileReady=true;
    showProfile(true);
  }
  async function readBoard(board,{F,db,auth}){
    const user=auth.currentUser;
    const entries=F.collection(db,'boards',board.id,'entries');
    const top=F.query(entries,F.orderBy('value',board.escape?'asc':'desc'),F.limit(10));
    const [results,mine]=await Promise.all([F.getDocs(top),F.getDoc(F.doc(entries,user.uid))]);
    if(context!==board||auth.currentUser?.uid!==user.uid)return;
    const best=mine.data()?.value;
    board.best=best;board.loaded=true;board.profileReady=false;
    showTarget(board,results.docs,user.uid,best);
    own.textContent=mine.exists()?display(board,best):'—';
    list.replaceChildren();
    $('raceHint').hidden=mode!=='menu'||results.empty;
    results.docs.forEach((doc,i)=>{
      const row=document.createElement('li');
      const name=alias(doc.id),score=doc.data().value;
      if(doc.id===user.uid)row.setAttribute('aria-current','true');
      for(const value of [i+1,name,display(board,score)]){
        const cell=document.createElement('span');
        cell.textContent=value;
        row.append(cell);
      }
      if(mode==='menu'&&Number.isSafeInteger(score)&&score>0){
        const button=document.createElement('button');
        button.type='button';
        button.textContent=tr('Štart','Race');
        button.setAttribute('aria-label',tr('Prekonať rekord ','Race the record of ')+name+' · '+display(board,score));
        button.onclick=()=>{
          if(!panel.open||context!==board||mode!=='menu'||lost||!board.loaded)return;
          rival=raceTarget(name,score,board.escape);
          panel.close();start();
        };
        row.append(button);
      }
      list.append(row);
    });
    $('onlineEmpty').hidden=!results.empty;
    submit.hidden=!board.value||!user.emailVerified;
    canSubmit=!submit.hidden&&better(board,best);
    submit.textContent=canSubmit?tr('Odoslať ','Submit ')+display(board,board.value):
      tr('Tvoj rekord je rovnaký alebo lepší','Your record is equal or better');
  }
  async function post(board,{F,db,auth}){
    const user=auth.currentUser;
    if(!user?.emailVerified||!board.value||!canSubmit)return;
    const ref=F.doc(db,'boards',board.id,'entries',user.uid);
    // Medzi načítaním tabuľky a kliknutím mohol hráč zlepšiť rekord inde.
    const saved=await F.runTransaction(db,async transaction=>{
      const previous=await transaction.get(ref);
      if(!better(board,previous.data()?.value))return false;
      transaction.set(ref,{value:board.value});
      return true;
    });
    return saved?tr('Nový online rekord!','New online best!'):tr('Lepší výsledok už máš uložený.','A better result is already saved.');
  }

  // Rozpracované prihlásenie môže dobehnúť po zatvorení okna. Výsledky patria
  // vždy tomu oknu a tej trati, z ktorej žiadosť prišla.
  async function perform(action){
    const board=context;
    if(!board)return;
    controls(true);
    message(tr('Pripájam…','Connecting…'));
    const previous=pending;
    const job=async()=>{
      if(previous)await previous;
      if(context!==board)return;
      try{
        session??=await connect();
        if(context!==board)return;
        session.auth.languageCode=language;
        const note=await action?.(board,session);
        if(context!==board)return;
        const user=session.auth.currentUser;
        showAccount(user);
        if(action===readProfile){message('');return}
        if(user)await readBoard(board,session);
        else clearBoard();
        if(context===board)message(note||'');
      }catch(error){
        if(context!==board)return;
        if(session)showAccount(session.auth.currentUser);
        message(failure(error));
      }finally{
        if(context===board)controls(false);
      }
    };
    pending=job();
    await pending;
  }
  function open(){
    if(panel.open||lost||!['menu','finish'].includes(mode)||!['free','escape'].includes(rideId))return;
    cancelRestart();keys.clear();
    const escape=escapeSelected;
    const value=mode==='finish'?(escape?Math.round(run.seconds*1000):run.score):0;
    context={escape,value,id:(escape?'escape-':'free-')+course};
    $('onlineContext').textContent=(escape?escapeName():'Freestyle')+' · '+labelFor(courses[course].name);
    clearBoard();showForm(false);
    form.hidden=account.hidden=true;
    $('onlineSecure').hidden=window.isSecureContext;
    panel.showModal();
    if(!window.isSecureContext){
      message(tr('Cez miestne HTTP môžeš jazdiť ako hosť. Na prihlásenie otvor hru cez HTTPS.',
        'Play as a guest over local HTTP. Open the game over HTTPS to sign in.'));
      return;
    }
    if(!navigator.onLine&&!session){
      message(tr('Si offline. Jazdiť môžeš aj bez účtu. Po pripojení znova otvor rebríček.',
        'You are offline. Play as a guest and reopen the leaderboard when connected.'));
      return;
    }
    perform();
  }
  $('onlineToggle').onclick=$('onlineFinish').onclick=open;
  $('onlineClose').onclick=()=>panel.close();
  panel.onclose=()=>{
    if(panel.open)return;
    context=null;
    form.reset();clearBoard();
    $('onlineAlias').textContent='';
    status.textContent='';
  };
  $('onlineSwitch').onclick=()=>{showForm(form.dataset.create!=='true');message('');email.focus()};
  form.onsubmit=e=>{
    e.preventDefault();
    if($('onlineAuth').disabled)return;
    const create=form.dataset.create==='true',address=email.value.trim(),pass=password.value;
    password.value='';
    perform(async(_,{A,auth})=>{
      if(!create){
        await A.signInWithEmailAndPassword(auth,address,pass);
        return;
      }
      const {user}=await A.createUserWithEmailAndPassword(auth,address,pass);
      await A.sendEmailVerification(user);
      return tr('Overovací odkaz je na ceste. Skontroluj aj spam.','Verification sent. Check your spam folder too.');
    });
  };
  $('onlineReset').onclick=()=>{
    if(!email.reportValidity())return;
    const address=email.value.trim();
    perform(async(_,{A,auth})=>{
      try{await A.sendPasswordResetEmail(auth,address)}
      catch(error){if(error.code!=='auth/user-not-found')throw error}
      return tr('Ak účet existuje, v e-maile nájdeš odkaz na obnovu hesla.',
        'If the account exists, check your email for a password reset link.');
    });
  };
  $('onlineSignOut').onclick=()=>perform(async(_,{A,auth})=>{
    await A.signOut(auth);showForm(false);
  });
  $('onlineResend').onclick=()=>perform(async(_,{A,auth})=>{
    await A.sendEmailVerification(auth.currentUser);
    return tr('Nový overovací odkaz je na ceste.','New verification email sent.');
  });
  $('onlineCheck').onclick=()=>perform(async(_,{A,auth})=>{
    await A.reload(auth.currentUser);
    await A.getIdToken(auth.currentUser,true);
    return auth.currentUser.emailVerified?tr('E-mail je overený.','Email verified.'):
      tr('E-mail ešte nie je overený.','Email is not verified yet.');
  });
  $('profileTab').onclick=()=>{
    if(context?.profileReady)showProfile(true);
    else perform(readProfile);
  };
  $('boardTab').onclick=()=>showProfile(false);
  $('onlineRefresh').onclick=()=>perform();
  submit.onclick=()=>perform(post);
})();
