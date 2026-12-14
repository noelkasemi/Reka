// katalog.martini.al shows the Martini catalogue at its root (index.html would otherwise win over a rewrite).
export const config={matcher:'/'};
export default function middleware(request){
 const url=new URL(request.url);
 if(url.hostname==='katalog.martini.al')return new Response(null,{headers:{'x-middleware-rewrite':new URL('/martini',url).href}});
}
