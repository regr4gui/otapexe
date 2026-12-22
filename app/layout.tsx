import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Header, Footer, CookieNotice } from '@/components/site';
const inter = Inter({ subsets: ['latin'], display:'swap' });
export const metadata: Metadata = {
  metadataBase:new URL('https://otapexe.com'),
  title:{default:'OTAPEXE | Operational Excellence & Business Consulting',template:'%s | OTAPEXE'},
  description:'Outsourcing, contract management, and management consulting for industry and service companies. Your partner across Europe and internationally.',
  openGraph:{type:'website',locale:'en_GB',siteName:'OTAPEXE',title:'OTAPEXE | Your partner in operational excellence',description:'Optimize your operations. Secure your partnerships. Accelerate your growth.',images:[{url:'/image.png',width:1500,height:500,alt:'OTAPEXE'}]},
  twitter:{card:'summary_large_image',images:['/image.png']},
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body className={inter.className}><a href="#main" className="skip-link">Skip to content</a><Header/><main id="main">{children}</main><Footer/><CookieNotice/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'OTAPEXE',url:'https://otapexe.com',logo:'https://otapexe.com/image.png',email:'info@otapexe.com',description:'Outsourcing, Contract Management and Management Consulting for industry and service companies.',areaServed:['Europe','International']})}}/></body></html>;
}
