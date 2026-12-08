import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import notesRouter from './routes/notes.js';
const backendDir=dirname(fileURLToPath(import.meta.url));
dotenv.config({path:resolve(backendDir,'atlas-credentials.env')});
dotenv.config({path:resolve(backendDir,'.env')});
const {MONGODB_URI,API_KEY}=process.env;
if(!MONGODB_URI||!API_KEY||API_KEY==='replace-with-a-long-random-secret'){
 console.error('Configure MONGODB_URI and a secure API_KEY in .env');process.exit(1);
}
const app=express();app.disable('x-powered-by');app.use(helmet());app.use(cors());app.use(express.json({limit:'32kb'}));
app.use('/api',rateLimit({windowMs:15*60*1000,limit:300,standardHeaders:'draft-7',legacyHeaders:false}));
app.get('/health',(_req,res)=>res.json({status:'ok'}));
// For private local development only: production apps must use user authentication and HTTPS.
app.use('/api',(req,res,next)=>{
 const key=req.get('x-api-key');if(key!==API_KEY)return res.status(401).json({error:'Unauthorized'});next();
});
app.use('/api/notes',notesRouter);
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'Internal server error'});});
try{await mongoose.connect(MONGODB_URI);console.log('MongoDB connected');
 const port=Number(process.env.PORT)||5000;
 app.listen(port,'0.0.0.0',()=>console.log(`NZILA API listening on port ${port}`));
}catch(err){console.error('MongoDB connection failed:',err.message);process.exit(1)}
