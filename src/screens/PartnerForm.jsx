import React from 'react';
import { Page, Part } from '../ui/Page';
import ApplyForm from '../ui/ApplyForm';

const FIELDS = [
  { name: 'companyName', label: 'Company or organisation', required: true, autoComplete: 'organization' },
  { name: 'companyWebsite', label: 'Website', type: 'url', placeholder: 'https://' },
  { name: 'contactPerson', label: 'Your name', required: true, autoComplete: 'name' },
  { name: 'designation', label: 'Your role', required: true, autoComplete: 'organization-title' },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel' },
  { name: 'industry', label: 'Industry', required: true },
  { name: 'companySize', label: 'Company size', required: true, options: ['1-10 employees', '11-50 employees', '51-200 employees', '201-1000 employees', '1000+ employees'] },
  { name: 'sponsorshipTier', label: 'Package you’d like', required: true, options: ['Title Sponsor', 'Gold Sponsor', 'Silver Sponsor', 'Bronze Sponsor', 'Custom Package'] },
  { name: 'budget', label: 'Budget', options: ['₹10,000 - ₹25,000', '₹25,000 - ₹50,000', '₹50,000 - ₹1,00,000', '₹1,00,000 - ₹2,50,000', '₹2,50,000+'] },
  { name: 'previousSponsorship', label: 'Have you sponsored events before?', wide: true, required: true, options: ['First time sponsor', 'Sponsored 1-3 events', 'Sponsored 4-10 events', 'Regular event sponsor'] },
  { name: 'sponsorshipGoals', label: 'What would you like to get out of it?', as: 'textarea', wide: true, required: true },
  { name: 'additionalRequirements', label: 'Anything else?', as: 'textarea', wide: true },
];

const PartnerForm = () => (
  <Page title="Become a partner" lede="Tell us who you are and what you’d like to do together.">
    <Part title="Your details" note="It takes about three minutes."><ApplyForm kind="Sponsor" inquiryType="sponsorship" fields={FIELDS} submit="Send application" thanks="The partnerships team will write to you by email." /></Part>
  </Page>
);

export default PartnerForm;
