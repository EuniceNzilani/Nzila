import React,{useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,ScrollView,Alert,ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
export default function AddNoteScreen({navigation,route,saveNote}){
 const [phone,setPhone]=useState(route.params?.phone||'');
 const [name,setName]=useState(route.params?.name||'');
 const [title,setTitle]=useState('');
 const [content,setContent]=useState('');
 const [isSaving,setIsSaving]=useState(false);
 const save=async()=>{
  if(isSaving)return;
  if(!phone.trim()||!content.trim()){Alert.alert('Missing details','Enter a phone number and conversation notes.');return;}
  setIsSaving(true);
  try{
   await saveNote({phone:phone.trim(),name:name.trim(),title:title.trim()||'Call notes',content:content.trim()});
   navigation.popToTop();
  }catch(error){
   Alert.alert('Could not save note',error.message||'Please try again.');
  }finally{
   setIsSaving(false);
  }
 };
 const field=(label,value,onChange,placeholder,multiline=false)=> <View className="mb-5"><Text className="text-slate-300 font-semibold mb-2">{label}</Text><TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#8992AA" multiline={multiline} textAlignVertical="top" keyboardType={label==='Phone number'?'phone-pad':'default'} className={`bg-[#1A2236] text-white rounded-2xl px-4 py-4 ${multiline?'min-h-[180px]':''}`}/></View>;
 return <SafeAreaView className="flex-1 bg-[#0B1020] px-5"><TouchableOpacity onPress={()=>navigation.goBack()} className="pt-5 pb-6"><Text className="text-violet-400 text-base">‹ Back</Text></TouchableOpacity>
 <ScrollView keyboardShouldPersistTaps="handled"><Text className="text-white text-3xl font-bold mb-2">New call note</Text><Text className="text-slate-400 mb-8">Save what matters from your conversation.</Text>
 {field('Phone number',phone,setPhone,'e.g. 0712345678')}{field('Contact name',name,setName,'Optional name')}{field('Title',title,setTitle,'What was the call about?')}{field('Conversation notes',content,setContent,'What did you discuss?',true)}
 <TouchableOpacity onPress={save} disabled={isSaving} className="bg-violet-600 rounded-2xl py-4 items-center mb-8 flex-row justify-center"><Text className="text-white font-bold text-base">{isSaving?'Saving...':'Save note'}</Text>{isSaving?<ActivityIndicator color="#fff" className="ml-3"/>:null}</TouchableOpacity></ScrollView></SafeAreaView>;
}
