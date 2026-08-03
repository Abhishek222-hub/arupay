window.Auth={
  registeredUsers(){ return Store.get('apay_registered_users',[]); },
  register(name,email,password){
    name=String(name||'').trim(); email=String(email||'').trim().toLowerCase(); password=String(password||'');
    if(!name||!email||password.length<6) return {ok:false,message:'Please complete all fields.'};
    const users=this.registeredUsers();
    if(users.some(u=>u.email.toLowerCase()===email)) return {ok:false,message:'This email is already registered.'};
    const user={id:'USR'+Date.now().toString().slice(-8),name,email,password,role:'customer',createdAt:new Date().toISOString()};
    users.push(user); Store.set('apay_registered_users',users); return {ok:true,user};
  },
  login(email,password){
    email=String(email||'').trim().toLowerCase(); password=String(password||'');
    const user=this.registeredUsers().find(u=>u.email.toLowerCase()===email && u.password===password);
    if(!user) return {ok:false,message:'Invalid email or password. Register first if you are a new customer.'};
    const session={id:user.id,name:user.name,email:user.email,role:'customer'}; Store.set('apay_user',session); return {ok:true,user:session};
  },
  merchantLogin(email,password){
    if(email.trim().toLowerCase()==='merchant@apay.test' && password==='123456'){
      const user={id:'MERCHANT-001',name:'A₹Pay Merchant',email:'merchant@apay.test',role:'merchant'}; Store.set('apay_user',user); return {ok:true,user};
    }
    return {ok:false,message:'Invalid merchant credentials.'};
  },
  logout(){Store.remove('apay_user'); location.href=(window.APP_ROOT||'')+'index.html';},
  user(){return Store.get('apay_user',null)},
  require(){return this.requireCustomer()},
  requireCustomer(){const u=this.user(); if(!u||u.role!=='customer'){location.href=(window.APP_ROOT||'')+'login.html?next='+encodeURIComponent(location.pathname+location.search);return null;} return u;},
  requireMerchant(){const u=this.user(); if(!u||u.role!=='merchant'){location.href=(window.APP_ROOT||'')+'merchant/login.html';return null;} return u;}
};
