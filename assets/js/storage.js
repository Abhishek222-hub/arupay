window.Store={
 get(key,fallback=null){try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v)}catch{return fallback}},
 set(key,value){localStorage.setItem(key,JSON.stringify(value))},
 remove(key){localStorage.removeItem(key)},
 cart(){return this.get("apay_cart",[])},
 saveCart(c){this.set("apay_cart",c)},
 user(){return this.get("apay_user",null)},
 transactions(){return this.get("apay_transactions",[])},
 saveTransactions(t){this.set("apay_transactions",t)}
};
