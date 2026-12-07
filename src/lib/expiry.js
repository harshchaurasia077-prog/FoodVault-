const DAY=86400000
export const startOfDay=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x}
export const daysLeft=iso=>Math.round((startOfDay(iso)-startOfDay(new Date()))/DAY)
export function status(iso){const d=daysLeft(iso)
 if(d<0)return{key:'expired',label:'Expired',cls:'bg-red-50 text-red-700 border-red-200'}
 if(d===0)return{key:'today',label:'Expiring Today',cls:'bg-orange-50 text-orange-700 border-orange-200'}
 if(d<=3)return{key:'soon',label:'Expiring Soon',cls:'bg-amber-50 text-amber-700 border-amber-200'}
 return{key:'fresh',label:'Fresh',cls:'bg-mint text-forest border-green-200'}}
export const remaining=iso=>{const d=daysLeft(iso);return d<0?`${-d}d overdue`:d===0?'Today':d===1?'Tomorrow':`${d} days`}
