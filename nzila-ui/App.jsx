import React, {useCallback, useEffect, useRef, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {PermissionsAndroid, Platform} from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import ConversationScreen from './src/screens/ConversationScreen';
import AddNoteScreen from './src/screens/AddNoteScreen';
import {createNote, getNotes} from './src/api';
import NzilaCall from '../modules/nzila-call/src';
import './global.css';

const Stack = createNativeStackNavigator();

export default function App(){
 const navigationRef=useRef(null);
 const [notes,setNotes] = useState([]);
 const [isLoading,setIsLoading] = useState(true);
 const [loadError,setLoadError] = useState('');
 const refreshNotes = useCallback(async()=>{
  setIsLoading(true);
  setLoadError('');
  try{
   setNotes(await getNotes());
  }catch(error){
   setLoadError(error.message||'Unable to load conversations.');
  }finally{
   setIsLoading(false);
  }
 },[]);
 const saveNote = async note => {
  const savedNote=await createNote(note);
  setNotes(old=>[savedNote,...old.filter(item=>item.id!==savedNote.id)]);
 };

 useEffect(()=>{
  if(Platform.OS!=='android')return;

  let subscription;
  (async()=>{
   await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
    PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
    ...(Platform.Version>=33?[PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS]:[]),
   ]);

   subscription=NzilaCall.addListener?.('onCallEvent',async event=>{
    if(event.state==='idle')return;
    if(event.state==='save'){
     try{
      await saveNote({phone:event.phone,title:event.title||'Call notes',content:event.content,name:''});
            NzilaCall.clearPendingCallNote?.();
     }catch(error){
      console.warn('Nzila could not save the call-overlay note:',error.message);
     }
     return;
    }
    if(event.state==='validation'){
     console.warn(event.message||'Call note is incomplete');
     return;
    }
    navigationRef.current?.navigate('AddNote',{phone:event.phone||'',name:''});
   });

   NzilaCall.startListener();
   const pending=NzilaCall.getPendingCall?.();
   if(pending?.state && pending.state!=='idle'){
    navigationRef.current?.navigate('AddNote',{phone:pending.phone||'',name:''});
   }
    const pendingNote=NzilaCall.getPendingCallNote?.();
    if(pendingNote?.content){
     try{
      await saveNote({...pendingNote,name:''});
      NzilaCall.clearPendingCallNote?.();
     }catch(error){
      console.warn('Nzila could not upload the pending call note:',error.message);
     }
    }
  })();

  return ()=>{
   subscription?.remove?.();
   NzilaCall.stopListener();
  };
 },[]);

 return (
  <SafeAreaProvider>
   <NavigationContainer ref={navigationRef}>
    <Stack.Navigator screenOptions={{headerShown:false,contentStyle:{backgroundColor:'#0B1020'}}}>
     <Stack.Screen name="Home">
      {(props) => (
       <HomeScreen
        {...props}
        notes={notes}
        isLoading={isLoading}
        loadError={loadError}
        refreshNotes={refreshNotes}
       />
      )}
     </Stack.Screen>
     <Stack.Screen name="Conversation">
      {(props) => <ConversationScreen {...props} notes={notes}/>} 
     </Stack.Screen>
     <Stack.Screen name="AddNote">
      {(props) => <AddNoteScreen {...props} saveNote={saveNote}/>} 
     </Stack.Screen>
    </Stack.Navigator>
   </NavigationContainer>
  </SafeAreaProvider>
 );
}
