import React from 'react';
import ContactView from '@/components/ContactView';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getNgoFullSiteData } from '@/lib/ngo-tenant';

export async function generateMetadata(): Promise<Metadata> {
  const siteData = await getNgoFullSiteData();
  if (!siteData) return { title: 'Contact Us' };
  return {
    title: `Contact Us | ${siteData.ngo.name}`,
    description: `Connect with ${siteData.ngo.name}. Volunteer, partner, or reach our secretariat.`,
  };
}

export default async function RootContactPage() {
  const siteData = await getNgoFullSiteData();

  if (!siteData) {
    notFound();
  }

  const { ngo, settings } = siteData;

  return <ContactView ngo={ngo} settings={settings} />;
}
