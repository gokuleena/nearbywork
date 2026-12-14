import React,{useEffect,useState} from "react";
import {ActivityIndicator,Text,View,TouchableOpacity} from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import Login from "./src/screens/Login";
import Pay from "./src/screens/Pay";
import Home from "./src/screens/Home";
import Admin from "./src/screens/Admin";
import {todayIST,ui} from "./src/util";
import {T} from "./src/i18n";
import {askDelete} from "./src/deleteAccount";
export default function App(){
  const [user,setUser]=useState(undefined),[me,setMe]=useState(null),[adm,setAdm]=useState(null),[lang,setL]=useState("en");
  useEffect(()=>auth().onAuthStateChanged(setUser),[]);
  useEffect(()=>{
    if(!user){setMe(null);setAdm(null);return;}
    user.getIdTokenResult().then(r=>setAdm(!!r.claims.admin));
    return firestore().doc(`users/${user.uid}`).onSnapshot(s=>setMe(s.exists?{id:s.id,...s.data()}:{id:s.id,none:true}));
  },[user]);
  useEffect(()=>{if(me&&me.lang)setL(me.lang);},[me&&me.lang]);
  const setLang=l=>{setL(l);if(me&&!me.none)firestore().doc(`users/${me.id}`).update({lang:l}).catch(()=>{});};
  if(user===undefined||(user&&(!me||adm===null)))return <ActivityIndicator style={{flex:1}} size="large"/>;
  if(user&&adm)return <Admin/>;
  if(!user||me.none)return <Login lang={lang} setLang={setLang} user={user}/>;
  if(me.suspended)return <View style={[ui.c,{justifyContent:"center"}]}><Text style={{fontSize:17,textAlign:"center"}}>{T[lang].susp}</Text>
    <TouchableOpacity onPress={()=>askDelete(lang)}><Text style={{textAlign:"center",marginTop:20,color:"#dc2626"}}>{T[lang].del}</Text></TouchableOpacity>
    <TouchableOpacity onPress={()=>auth().signOut()}><Text style={{textAlign:"center",marginTop:16}}>{T[lang].out}</Text></TouchableOpacity></View>;
  if(me.paidOn!==todayIST())return <Pay lang={lang} setLang={setLang}/>;
  return <Home lang={lang} setLang={setLang} me={me}/>;
}
