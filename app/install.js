/* PWA install prompt is only available on eligible secure browsers; never claim an installation occurred before confirmation. */
(()=>{'use strict';
const button=document.getElementById('installButton');
const status=document.getElementById('installStatus');
let installEvent=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true;
const show=(message)=>{status.textContent=message};
const isSecure=window.isSecureContext && (location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname));
if('serviceWorker' in navigator && isSecure){navigator.serviceWorker.register('./sw.js').catch(()=>{show('The app could not register its offline shell. Install may not be available on this host.')})}
function installed(){button.disabled=true;button.textContent='Nexus is installed';show('Nexus is installed on this device. Use the app icon to launch it.');}
if(standalone())installed();
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installEvent=event;if(!standalone())show('Installation is available. Choose Install Nexus to continue.');
});
window.addEventListener('appinstalled',()=>{installEvent=null;installed()});
button.addEventListener('click',async()=>{
 if(standalone()){installed();return;}
 if(installEvent){
   const prompt=installEvent;installEvent=null;
   try{
     await prompt.prompt();
     const result=await prompt.userChoice;
     if(result?.outcome==='accepted')show('Installation accepted. Find Nexus on your home screen or app launcher.');
     else show('Installation canceled. You can use your browser’s install option later.');
   }catch{show('Automatic installation is unavailable. Follow the instructions below.');}
   return;
 }
 document.getElementById('instructions').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 show(!isSecure?'Open this page using HTTPS or localhost to enable browser installation.':'This browser has not offered an install prompt. Follow the steps below to install manually.');
});
})();
