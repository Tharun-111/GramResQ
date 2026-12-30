import { randomBytes,createHash } from 'node:crypto';
import { MongoClient } from 'mongodb';
import { initial,DomainError } from './domain.js';
const HOUR=3600000;
const digest=t=>createHash('sha256').update(t).digest('hex');
function key(token){if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))throw new DomainError('Start a fictional exercise first.',401);return digest(token);}
const fresh=()=>({state:initial(),version:0,expiresAt:new Date(Date.now()+HOUR)});
export class MemoryStore{
  mode='memory';docs=new Map();
  async create(){for(const [k,d] of this.docs)if(d.expiresAt<=new Date())this.docs.delete(k);if(this.docs.size>=500)throw new DomainError('Demo capacity reached; try again later.',503);const token=randomBytes(32).toString('hex');this.docs.set(digest(token),fresh());return token;}
  lookup(token){const doc=this.docs.get(key(token));if(!doc||doc.expiresAt<=new Date())throw new DomainError('Exercise expired. Start another.',401);return doc;}
  async read(token){return structuredClone(this.lookup(token).state);}
  async mutate(token,fn){const doc=this.lookup(token),state=structuredClone(doc.state),result=fn(state);this.docs.set(key(token),{...doc,state,version:doc.version+1});return result;}
  async close(){}
}
export class MongoStore{
  mode='mongo';
  constructor(collection,client){this.collection=collection;this.client=client;}
  async init(){await this.collection.createIndex({expiresAt:1},{expireAfterSeconds:0});}
  async create(){const token=randomBytes(32).toString('hex');await this.collection.insertOne({_id:digest(token),...fresh()});return token;}
  async lookup(token){const doc=await this.collection.findOne({_id:key(token),expiresAt:{$gt:new Date()}});if(!doc)throw new DomainError('Exercise expired. Start another.',401);return doc;}
  async read(token){return (await this.lookup(token)).state;}
  async mutate(token,fn){for(let n=0;n<5;n++){const doc=await this.lookup(token),state=structuredClone(doc.state),result=fn(state);const updated=await this.collection.updateOne({_id:doc._id,version:doc.version,expiresAt:{$gt:new Date()}},{$set:{state},$inc:{version:1}});if(updated.modifiedCount===1)return result;}throw new DomainError('Concurrent change; please retry.',409);}
  async close(){await this.client.close();}
}
export async function makeStore(uri=process.env.MONGODB_URI){if(!uri)return new MemoryStore();const client=new MongoClient(uri,{serverSelectionTimeoutMS:5000});try{await client.connect();const store=new MongoStore(client.db(process.env.MONGODB_DB||'gramresq').collection('exerciseSessions'),client);await store.init();return store;}catch(e){await client.close();throw e;}}
