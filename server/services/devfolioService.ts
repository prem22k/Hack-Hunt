import axios from 'axios';
import { NormalizedHackathon } from '../types';

// The endpoint behind devfolio.co/hackathons. It returns exact dates, so no headless browser is needed.
const DEVFOLIO_API_URL = 'https://api.devfolio.co/api/search/hackathons';
const LISTS = ['application_open', 'upcoming'];
const PAGE_SIZE = 100;

export interface DevfolioHackathon {
  name?: string;
  slug?: string;
  tagline?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_online?: boolean;
  location?: string | null;
  city?: string | null;
  country?: string | null;
  cover_img?: string | null;
  private?: boolean;
  themes?: Array<{ name?: string }> | null;
  prizes?: unknown[] | null;
}

export const normalizeDevfolio = (item: DevfolioHackathon): NormalizedHackathon | null => {
  const title = item.name?.trim();
  if (!title || !item.slug || !item.starts_at || !item.ends_at || item.private) return null;

  const hackathon: NormalizedHackathon = {
    title,
    organizer: 'Devfolio',
    description: item.tagline?.trim() || `${title} — hosted on Devfolio`,
    startDate: new Date(item.starts_at),
    endDate: new Date(item.ends_at),
    mode: item.is_online ? 'online' : 'offline',
    isPaid: false,
    skills: (item.themes ?? []).map((theme) => theme.name).filter((name): name is string => !!name),
    registrationUrl: `https://${item.slug}.devfolio.co/`,
    source: 'devfolio',
    location: item.is_online
      ? 'Online'
      : item.location?.trim() || [item.city, item.country].filter(Boolean).join(', ') || 'Venue on Devfolio'
  };

  if (item.prizes?.length) hackathon.prize = 'See details';
  if (item.cover_img) hackathon.imageUrl = item.cover_img;

  return hackathon;
};

export const scrapeDevfolio = async (): Promise<NormalizedHackathon[]> => {
  const hackathons: NormalizedHackathon[] = [];

  for (const type of LISTS) {
    try {
      const response = await axios.post(
        DEVFOLIO_API_URL,
        { type, from: 0, size: PAGE_SIZE },
        { timeout: 15000 }
      );
      for (const hit of response.data?.hits?.hits ?? []) {
        const hackathon = normalizeDevfolio(hit._source);
        if (hackathon) hackathons.push(hackathon);
      }
    } catch (error) {
      console.error(`Error fetching Devfolio ${type} hackathons:`, error);
    }
  }

  console.log(`Found ${hackathons.length} Devfolio hackathons.`);

  return hackathons;
};
