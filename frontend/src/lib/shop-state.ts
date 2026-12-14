"use client";
import { useSyncExternalStore } from "react";
type StoreState={cart:Record<string,number>;favorites:string[]};
const emptyState:StoreState={cart:{},favorites:[]};
let state=emptyState;const listeners=new Set<()=>void>();let loaded=false;
function emit(){for(const listener of listeners)listener()}
function load(){if(loaded||typeof window==="undefined")return;loaded=true;try{state={cart:JSON.parse(localStorage.getItem("khatoon-cart")??"{}"),favorites:JSON.parse(localStorage.getItem("khatoon-favorites")??"[]")};}catch{state=emptyState}}
function subscribe(listener:()=>void){load();listeners.add(listener);return()=>listeners.delete(listener)}
function getSnapshot(){return state}function getServerSnapshot(){return emptyState}
function update(next:StoreState){state=next;if(typeof window!=="undefined"){localStorage.setItem("khatoon-cart",JSON.stringify(state.cart));localStorage.setItem("khatoon-favorites",JSON.stringify(state.favorites));}emit()}
export function useShopState(){const current=useSyncExternalStore(subscribe,getSnapshot,getServerSnapshot);return {cart:current.cart,favorites:current.favorites,add:(id:string)=>update({...state,cart:{...state.cart,[id]:(state.cart[id]??0)+1}}),changeQuantity:(id:string,delta:number)=>update({...state,cart:{...state.cart,[id]:Math.max(0,(state.cart[id]??0)+delta)}}),toggleFavorite:(id:string)=>update({...state,favorites:state.favorites.includes(id)?state.favorites.filter(item=>item!==id):[...state.favorites,id]})}}
