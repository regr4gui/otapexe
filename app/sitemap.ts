import { MetadataRoute } from 'next';
export default function sitemap():MetadataRoute.Sitemap{return ['','/services','/about','/contact','/privacy','/terms'].map(path=>({url:`https://otapexe.com${path}`,lastModified:new Date('2026-12-22'),changeFrequency:path===''?'monthly':'yearly',priority:path===''?1:path==='/services'?.9:.6}));}
