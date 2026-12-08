import {Router} from 'express';
import mongoose from 'mongoose';
import Note from '../models/Note.js';
import {normalizePhone} from '../utils/phone.js';
const router=Router();
const present=n=>({id:String(n._id),phone:n.phone,name:n.name,title:n.title,content:n.content,date:n.createdAt,updatedAt:n.updatedAt});
const validId=id=>mongoose.isValidObjectId(id);
router.get('/',async(req,res,next)=>{
 try {
  const phone=req.query.phone ? normalizePhone(req.query.phone) : null;
  if(req.query.phone && !phone)return res.status(400).json({error:'Invalid phone number'});
  const search=typeof req.query.search==='string'?req.query.search.trim().slice(0,100):'';
  const filter=phone?{phone}:{};
  // Escape regex meta characters to treat the search as plain text.
  if(search){const safe=search.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');filter.$or=[{name:{$regex:safe,$options:'i'}},{phone:{$regex:safe,$options:'i'}},{title:{$regex:safe,$options:'i'}}];}
  const limit=Math.min(Math.max(Number.parseInt(req.query.limit,10)||100,1),200);
  const notes=await Note.find(filter).sort({createdAt:-1}).limit(limit).lean();
  res.json(notes.map(present));
 }catch(err){next(err)}
});
router.get('/:id',async(req,res,next)=>{
 try {if(!validId(req.params.id))return res.status(400).json({error:'Invalid note ID'});
  const note=await Note.findById(req.params.id).lean();if(!note)return res.status(404).json({error:'Note not found'});res.json(present(note));
 }catch(err){next(err)}
});
router.post('/',async(req,res,next)=>{
 try{
  const {phone,name='',title='Call notes',content}=req.body||{};
  const normalized=normalizePhone(phone);
  if(!normalized||typeof content!=='string'||!content.trim()||content.length>10000||typeof name!=='string'||name.length>100||typeof title!=='string'||title.length>160)
   return res.status(400).json({error:'Valid phone and content are required; check field lengths'});
  const note=await Note.create({phone:normalized,name,title:title.trim()||'Call notes',content});res.status(201).json(present(note));
 }catch(err){next(err)}
});
router.patch('/:id',async(req,res,next)=>{
 try{
  if(!validId(req.params.id))return res.status(400).json({error:'Invalid note ID'});
  const allowed=['name','title','content'];const update={};
  for(const key of allowed)if(Object.hasOwn(req.body||{},key)){
   const val=req.body[key];const max=key==='content'?10000:key==='title'?160:100;
   if(typeof val!=='string'||val.length>max||(key==='content'&&!val.trim()))return res.status(400).json({error:`Invalid ${key}`});
   update[key]=val.trim();
  }
  if(!Object.keys(update).length)return res.status(400).json({error:'No valid fields to update'});
  const note=await Note.findByIdAndUpdate(req.params.id,update,{new:true,runValidators:true}).lean();
  if(!note)return res.status(404).json({error:'Note not found'});res.json(present(note));
 }catch(err){next(err)}
});
router.delete('/:id',async(req,res,next)=>{
 try{if(!validId(req.params.id))return res.status(400).json({error:'Invalid note ID'});
  const deleted=await Note.findByIdAndDelete(req.params.id);if(!deleted)return res.status(404).json({error:'Note not found'});res.status(204).send();
 }catch(err){next(err)}
});
export default router;
