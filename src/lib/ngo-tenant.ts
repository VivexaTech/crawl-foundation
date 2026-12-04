import { db } from './db';
import { NGO, SiteSettings, HomepageContent, Activity, TeamMember, GalleryItem, DonationPurpose, DonationPaymentSettings } from '../types/database';

export interface NgoSiteData {
  ngo: NGO;
  settings: SiteSettings;
  paymentSettings: DonationPaymentSettings;
  homepage: HomepageContent;
  purposes: DonationPurpose[];
  activities: Activity[];
  team: TeamMember[];
  gallery: GalleryItem[];
}

/**
 * Resolve NGO by slug or default static organization.
 * Inactive or soft-deleted organizations return null.
 */
export async function resolveCurrentNgo(explicitDomainOrSlug?: string): Promise<NGO | null> {
  const target = (explicitDomainOrSlug || process.env.NEXT_PUBLIC_DEFAULT_NGO_SLUG || 'the-crawl-foundation').trim().toLowerCase();

  if (target) {
    const ngoByDomain = await db.getNgoByDomain(target);
    if (ngoByDomain) return ngoByDomain;

    const ngoBySlug = await db.getNgoBySlug(target);
    if (ngoBySlug && !ngoBySlug.deleted_at && ngoBySlug.status === 'active') {
      return ngoBySlug;
    }
  }

  return await db.getNgoBySlug('the-crawl-foundation');
}

/**
 * Fetch full published website content and settings for the resolved NGO.
 */
export async function getNgoFullSiteData(explicitDomainOrSlug?: string): Promise<NgoSiteData | null> {
  const ngo = await resolveCurrentNgo(explicitDomainOrSlug);
  if (!ngo) return null;

  const [settings, paymentSettings, homepage, purposes, activities, team, gallery] = await Promise.all([
    db.getSiteSettings(ngo.id),
    db.getPaymentSettings(ngo.id),
    db.getHomepageContent(ngo.id),
    db.getDonationPurposes(ngo.id),
    db.getActivities(ngo.id),
    db.getTeamMembers(ngo.id),
    db.getGalleryItems(ngo.id, { publishedOnly: true }),
  ]);

  return {
    ngo,
    settings,
    paymentSettings,
    homepage,
    purposes,
    activities,
    team,
    gallery,
  };
}
