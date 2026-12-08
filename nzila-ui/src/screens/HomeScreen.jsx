import React,{useCallback,useMemo,useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {View,Text,TextInput,TouchableOpacity,FlatList} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
export default function HomeScreen({navigation,notes,isLoading,loadError,refreshNotes}){
 const [search,setSearch]=useState('');
 useFocusEffect(useCallback(()=>{refreshNotes()},[refreshNotes]));
 const contacts=useMemo(()=>{
  const map=new Map();
  [...notes].sort((a,b)=>new Date(b.date)-new Date(a.date)).forEach(n=>{if(!map.has(n.phone))map.set(n.phone,n)});
  return [...map.values()].filter(n=>`${n.name} ${n.phone}`.toLowerCase().includes(search.toLowerCase()));
 },[notes,search]);
 return <SafeAreaView className="flex-1 bg-[#0B1020] px-5">
  <View className="pt-8 pb-6"><Text className="text-violet-400 font-bold tracking-[4px]">NZILA</Text><Text className="text-white text-3xl font-bold mt-3">Your conversations</Text><Text className="text-slate-400 mt-2">Keep the important details from every call.</Text></View>
  <TextInput value={search} onChangeText={setSearch} placeholder="Search name or phone number" placeholderTextColor="#8992AA" className="bg-[#1A2236] rounded-2xl px-4 py-4 text-white mb-6"/>
  <View className="flex-row justify-between items-center mb-3"><Text className="text-white font-semibold text-lg">Recent contacts</Text><Text className="text-slate-400">{contacts.length}</Text></View>
    {loadError?<View className="mb-4"><Text className="text-rose-300 mb-3">{loadError}</Text><TouchableOpacity onPress={refreshNotes}><Text className="text-violet-400 font-semibold">Try again</Text></TouchableOpacity></View>:null}
    <FlatList data={contacts} keyExtractor={item=>item.phone} ListEmptyComponent={<Text className="text-slate-400 mt-6">{isLoading?'Loading conversations...':'No conversations found. Add your first note.'}</Text>} renderItem={({item})=><TouchableOpacity onPress={()=>navigation.navigate('Conversation',{phone:item.phone,name:item.name})} className="bg-[#171F32] rounded-2xl p-4 mb-3 flex-row items-center">
   <View className="bg-violet-600 w-12 h-12 rounded-full items-center justify-center mr-4"><Text className="text-white font-bold text-lg">{(item.name||'?')[0].toUpperCase()}</Text></View>
   <View className="flex-1"><Text className="text-white font-semibold text-base">{item.name||item.phone}</Text><Text className="text-slate-400 mt-1">{item.phone}</Text><Text className="text-slate-500 mt-1" numberOfLines={1}>{item.title}</Text></View><Text className="text-violet-400 text-xl">›</Text>
  </TouchableOpacity>}/>
  <TouchableOpacity onPress={()=>navigation.navigate('AddNote',{})} className="bg-violet-600 rounded-2xl py-4 items-center mb-5"><Text className="text-white font-bold text-base">+ Add call note</Text></TouchableOpacity>
 </SafeAreaView>;
}
