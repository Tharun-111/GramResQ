import { createApp } from './app.js';
import { makeStore } from './store.js';
const store=await makeStore();
const server=createApp(store).listen(Number(process.env.PORT||5000),'0.0.0.0',()=>console.log('GramResQ fictional exercise ready on port',server.address().port,'—',store.mode));
for(const event of ['SIGTERM','SIGINT'])process.on(event,()=>server.close(async()=>{await store.close();process.exit(0);}));
