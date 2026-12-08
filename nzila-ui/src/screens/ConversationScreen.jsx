import React from 'react';
import {View,Text,TouchableOpacity,FlatList} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
export default function ConversationScreen({navigation,route,notes}){
 const {phone,name}=route.params;
 const history=notes.filter(n=>n.phone===phone).sort((a,b)=>new Date(b.date)-new Date(a.date));
 return <SafeAreaView className="flex-1 bg-[#0B1020] px-5">
  <TouchableOpacity onPress={()=>navigation.goBack()} className="pt-5 pb-6"><Text className="text-violet-400 text-base">‹ Back</Text></TouchableOpacity>
  <Text className="text-white text-3xl font-bold">{name||phone}</Text><Text className="text-slate-400 mt-2 mb-8">{phone} · {history.length} notes</Text>
  <Text className="text-white font-semibold text-lg mb-4">Conversation history</Text>
  <FlatList data={history} keyExtractor={n=>n.id} renderItem={({item})=><View className="bg-[#171F32] rounded-2xl p-5 mb-4"><Text className="text-violet-400 text-xs mb-2">{new Date(item.date).toLocaleString()}</Text><Text className="text-white text-lg font-bold mb-2">{item.title}</Text><Text className="text-slate-300 leading-6">{item.content}</Text></View>}/>
  <TouchableOpacity onPress={()=>navigation.navigate('AddNote',{phone,name})} className="bg-violet-600 rounded-2xl py-4 items-center mb-5"><Text className="text-white font-bold text-base">+ Add new conversation</Text></TouchableOpacity>
 </SafeAreaView>;
}
