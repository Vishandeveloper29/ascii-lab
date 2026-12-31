import{Component}from'react';
import{createRoot}from'react-dom/client';import App from'./App.jsx';import'./styles.css';
class Guard extends Component{state={bad:false};static getDerivedStateFromError(){return{bad:true}}render(){return this.state.bad?<p>Something broke. <button onClick={()=>location.reload()}>Reload</button></p>:this.props.children}}
createRoot(document.getElementById('root')).render(<Guard><App/></Guard>);
