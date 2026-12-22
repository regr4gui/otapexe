'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export function Logo() {
  return <span className="logo-crop"><Image src="/image.png" alt="OTAPEXE" width={1500} height={500} priority /></span>;
}
export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const normalizedPath = path && path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  useEffect(() => setOpen(false), [path]);
  return <header className="header"><div className="container header-inner"><Link href="/" aria-label="OTAPEXE home"><Logo /></Link><nav className="desktop-nav" aria-label="Main navigation">{[['Home','/'],['Services','/services'],['About us','/about'],['Contact','/contact']].map(([label,url]) => <Link key={url} href={url} className={normalizedPath === url ? 'active' : ''} aria-current={normalizedPath === url ? 'page' : undefined}>{label}</Link>)}</nav><Link href="/contact" className="button button-small header-cta">Let’s talk <ArrowUpRight size={16}/></Link><button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button></div>{open && <nav className="mobile-nav" aria-label="Mobile navigation">{[['Home','/'],['Services','/services'],['About us','/about'],['Contact','/contact']].map(([label,url]) => <Link key={url} href={url} className={normalizedPath === url ? 'active' : ''} aria-current={normalizedPath === url ? 'page' : undefined}>{label}</Link>)}</nav>}</header>;
}
export function Footer() {
  return <footer><div className="container footer-grid"><div><Link href="/" aria-label="OTAPEXE home"><Logo/></Link><p>Your partner in operational excellence.<br/>Built on trust. Focused on progress.</p></div><div><h3>Explore</h3><Link href="/">Home</Link><Link href="/services">Our services</Link><Link href="/about">About OTAPEXE</Link></div><div><h3>Let’s connect</h3><a href="mailto:info@otapexe.com">info@otapexe.com <ArrowUpRight size={14}/></a><p>Serving clients across Europe<br/>and internationally.</p></div><div className="footer-note"><span className="eyebrow">A BETTER WAY FORWARD</span><p>Ambition, meet<br/>execution.</p></div></div><div className="container footer-bottom"><span>© 2026 OTAPEXE. All rights reserved.</span><div><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms</Link><button onClick={() => {localStorage.removeItem('otapexe-cookie-choice'); window.dispatchEvent(new Event('cookie-preferences'));}}>Cookie preferences</button></div></div></footer>;
}
export function Reveal({children, className = ''}: {children: React.ReactNode; className?: string}) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : {opacity:0, y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true, amount:0.12}} transition={{duration:0.5}}>{children}</motion.div>;
}
export function CTA() {
  return <section className="cta-section"><div className="container cta-inner"><div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>Let’s move your business forward.</h2><p>Bring us your challenges. Together, we’ll turn them into opportunities.</p></div><Link href="/contact" className="button button-white">Let’s discuss your project <ArrowUpRight size={18}/></Link></div></section>;
}
export function CookieNotice() {
  const [visible,setVisible] = useState(false);
  useEffect(() => { const check = () => setVisible(!localStorage.getItem('otapexe-cookie-choice')); check(); window.addEventListener('cookie-preferences',check); return () => window.removeEventListener('cookie-preferences',check); },[]);
  if (!visible) return null;
  function choose(value:string) {localStorage.setItem('otapexe-cookie-choice',value);setVisible(false);}
  return <aside className="cookie-notice" aria-label="Cookie notice"><div><strong>A little transparency.</strong><p>We use only essential storage for your privacy preference. No advertising or analytics cookies. <Link href="/privacy">Read our policy</Link>.</p></div><button className="button button-small" onClick={() => choose('essential')}>Essential only</button><button className="cookie-dismiss" aria-label="Dismiss cookie notice" onClick={() => choose('dismissed')}><X size={18}/></button></aside>;
}
export function Section({id,children,className=''}:{id?:string;children:React.ReactNode;className?:string}) {return <section id={id} className={`section ${className}`}><div className="container">{children}</div></section>;}
export function TextLink({href,children}:{href:string;children:React.ReactNode}) {return <Link href={href} className="text-link">{children}<ArrowRight size={17}/></Link>;}
