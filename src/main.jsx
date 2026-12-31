import{Component}from'react';
import{createRoot}from'react-dom/client';import App from'./App.jsx';import'./styles.css';
class Guard extends Component{state={bad:false};static getDerivedStateFromError(){return{bad:true}}render(){return this.state.bad?<p>Something broke. <button onClick={()=>location.reload()}>Reload</button></p>:this.props.children}}
createRoot(document.getElementById('root')).render(<Guard><App/></Guard>);

if('serviceWorker'in navigator&&import.meta.env.PROD)addEventListener('load',async()=>{try{
 await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;
 // Save what this first visit already loaded
 const c=await caches.open('ascii-v1');await c.addAll(['/',...performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.startsWith(location.origin))]);
}catch{}});
