import mongoose from 'mongoose';
const noteSchema = new mongoose.Schema({
  phone: {type:String,required:true,index:true},
  name: {type:String,default:'',trim:true,maxlength:100},
  title: {type:String,default:'Call notes',trim:true,maxlength:160},
  content: {type:String,required:true,trim:true,maxlength:10000}
},{timestamps:true});
noteSchema.index({phone:1,createdAt:-1});
export default mongoose.model('Note',noteSchema);
