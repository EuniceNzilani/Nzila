import React,{useCallback,useState} from 'react';
import {Alert} from 'react-native';
import {NavigationContainer,useFocusEffect} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import ConversationScreen from './src/screens/ConversationScreen';
import AddNoteScreen from './src/screens/AddNoteScreen';
import {getNotes,createNote} from './src/api';
import './global.css';
const Stack=createNativeStackNavigator();
function Screens(){
 const [notes,setNotes]=useState([]);
 const refresh=useCallback(async()=>{try{setNotes(await getNotes())}catch(e){Alert.alert('Unable to load notes',e.message)}},[]);
 useFocusEffect(useCallback(()=>{refresh()},[refresh]));
 const saveNote=async(note)=>{await createNote(note);await refresh();};
 return <Stack.Navigator screenOptions={{headerShown:false,contentStyle:{backgroundColor:'#0B1020'}}}>
  <Stack.Screen name="Home">{props=><HomeScreen {...props} notes={notes}/>}</Stack.Screen>
  <Stack.Screen name="Conversation">{props=><ConversationScreen {...props} notes={notes}/>}</Stack.Screen>
  <Stack.Screen name="AddNote">{props=><AddNoteScreen {...props} saveNote={saveNote}/>}</Stack.Screen>
 </Stack.Navigator>;
}
export default function App(){return <SafeAreaProvider><NavigationContainer><Screens/></NavigationContainer></SafeAreaProvider>}
