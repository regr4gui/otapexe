import { services } from '@/lib/services';
import { TextLink } from '@/components/site';
export function ServiceCard({service,index}:{service:typeof services[number];index:number}) {
 const Icon=service.icon;
 return <article className="service-card"><div className="card-top"><span className="icon-box"><Icon size={25} strokeWidth={1.6}/></span><span className="card-number">0{index+1}</span></div><h3>{service.title}</h3><p>{service.description}</p><TextLink href={`/services#${service.id}`}>Learn more</TextLink></article>;
}
