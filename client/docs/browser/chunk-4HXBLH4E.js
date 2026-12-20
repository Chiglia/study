function l(n,f){for(let o=n.length-1;o>0;o--){let r=Math.floor(f()*(o+1));[n[o],n[r]]=[n[r],n[o]]}return n}export{l as a};
