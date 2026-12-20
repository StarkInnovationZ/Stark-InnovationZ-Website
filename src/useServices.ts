import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';

/* The Firestore "services" collection is the single source of truth for
   every service list on the site (hero, forms, footer, counts).
   Add / remove a service there and the whole site follows. */
export interface ServiceItem { title: string; description: string; image: string }

/* Bundled photos (public domain / CC0, sources in public/assets/services/CREDITS.txt).
   A service can override its photo with an "Image" field in Firestore. */
const DEFAULT_IMAGE: Record<string, string> = {
  'Hardware': '/assets/services/hardware.jpg',
  'Website Development': '/assets/services/website-development.jpg',
  'App Development': '/assets/services/app-development.jpg',
  '3D Design': '/assets/services/3d-design.jpg',
  'CAD Design': '/assets/services/3d-design.jpg',
  '3D Printing': '/assets/services/3d-printing.jpg',
  'Documentation': '/assets/services/documentation.jpg',
  'Poster Design': '/assets/services/poster-design.jpg',
  'Hands-on Training': '/assets/services/hands-on-training.jpg',
  'Education & Training': '/assets/services/education-training.jpg',
};
export const serviceImage = (title: string, override?: string) => (override || '').trim() || DEFAULT_IMAGE[title] || '';

let cache: Promise<ServiceItem[]> | null = null;

/* fetched once per page load, shared by every component */
export function loadServices(): Promise<ServiceItem[]> {
  if (!cache) {
    cache = getDocs(query(collection(db, 'services'), orderBy('Priority', 'asc')))
      .then(snap =>
        snap.docs
          .map(d => {
            const title = String(d.data().Title || '').trim();
            return { title, description: String(d.data().Description || ''), image: serviceImage(title, d.data().Image) };
          })
          .filter(s => s.title)
      )
      .catch(err => { cache = null; throw err; });
  }
  return cache;
}

export function useServices(): ServiceItem[] {
  const [services, setServices] = useState<ServiceItem[]>([]);
  useEffect(() => {
    let alive = true;
    loadServices()
      .then(s => { if (alive) setServices(s); })
      .catch(err => console.error('Error loading services:', err));
    return () => { alive = false; };
  }, []);
  return services;
}

/* compact name for tight spots (marquee, icon tiles) */
export function shortName(title: string): string {
  return title
    .replace('Website', 'Web')
    .replace('Development', 'Dev')
    .replace('Documentation', 'Docs')
    .replace('Education & Training', 'Education')
    .replace('Hands-on Training', 'Training');
}

const EMOJI: Record<string, string> = {
  'Hardware': '🔧', 'Website Development': '🌐', 'App Development': '📱',
  '3D Design': '🧊', 'CAD Design': '📐', '3D Printing': '🖨️', 'Documentation': '📄',
  'Patent Documentation': '🛡️', 'Poster Design': '🎨',
  'Hands-on Training': '🛠️', 'Education & Training': '🎓',
};
/* a service added later in Firestore without an entry here still shows, with a neutral mark */
export const serviceEmoji = (title: string) => EMOJI[title] ?? '✦';

/* line icon per service — used by the hero board and the home carousel */
import { Cpu, Globe, Smartphone, Box, Printer, FileText, Shield, ImageIcon, GraduationCap, Wrench, Sparkles } from 'lucide-react';
import type { ElementType } from 'react';

const ICON: Record<string, ElementType> = {
  'Hardware': Cpu, 'Website Development': Globe, 'App Development': Smartphone,
  '3D Design': Box, 'CAD Design': Box, '3D Printing': Printer, 'Documentation': FileText,
  'Patent Documentation': Shield, 'Poster Design': ImageIcon,
  'Hands-on Training': Wrench, 'Education & Training': GraduationCap,
};
export const serviceIcon = (title: string): ElementType => ICON[title] ?? Sparkles;
