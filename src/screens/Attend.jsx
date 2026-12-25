import React from 'react';
import { Page, Part } from '../ui/Page';
import ApplyForm from '../ui/ApplyForm';
import { useEdition } from '../context/EditionContext';
import { editionPhase } from '../app/edition';

const FIELDS = [
  { name: 'fullName', label: 'Your name', required: true, autoComplete: 'name' },
  { name: 'age', label: 'Age', type: 'number', min: 1, max: 120, required: true },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel' },
  { name: 'profession', label: 'What do you do?', required: true, placeholder: 'Student, teacher, engineer' },
  { name: 'organization', label: 'School, college or workplace', autoComplete: 'organization' },
  { name: 'city', label: 'City', required: true, autoComplete: 'address-level2' },
  { name: 'interests', label: 'Topics you like', required: true, placeholder: 'Science, art, startups' },
  { name: 'tedExperience', label: 'Been to a TEDx event before?', required: true, options: ['First time attendee', 'Attended 1-2 events', 'Attended 3-5 events', 'Regular attendee'] },
  { name: 'hearAboutUs', label: 'How did you hear about us?', required: true, options: ['Social Media', 'Website', 'Friend/Colleague', 'University', 'Previous Event', 'Other'] },
  { name: 'motivation', label: 'Why do you want to come?', as: 'textarea', wide: true, required: true },
  { name: 'dietaryRestrictions', label: 'Food we should know about', placeholder: 'Vegetarian, vegan, allergies' },
  { name: 'accessibilityNeeds', label: 'Accessibility needs' },
  { name: 'additionalComments', label: 'Anything else?', as: 'textarea', wide: true },
];

const Attend = () => {
  const { phase } = editionPhase(useEdition().activeEdition);
  return (
    <Page title="Register to attend" lede={phase === 'upcoming' ? 'Save your place in the hall.' : 'There’s no date for the next edition yet. Send your details now and the team will have them.'}>
      <Part title="About you" note="This is a request, not a ticket."><ApplyForm kind="Attendee" inquiryType="ticketing" fields={FIELDS} submit="Send registration" thanks="The team has your details and will write to you by email." /></Part>
    </Page>
  );
};

export default Attend;
