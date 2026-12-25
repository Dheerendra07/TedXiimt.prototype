import { FACULTY_ADVISOR_2025, TEAM_MEMBERS_2025 } from './TEDx2025';
import { TEAM_TIER_LABELS } from './teamData';

const file = (url) => url.split('/').pop().replace(/\.\w+$/, '').toLowerCase();

export const CREW = TEAM_MEMBERS_2025.map((member) => ({
  slug: member.id.replace('team-', ''),
  name: member.name,
  role: member.role,
  domain: member.domain,
  area: TEAM_TIER_LABELS[member.domain],
  bio: member.bio,
  linkedin: member.linkedin,
  photo: `/img/team-${file(member.photo_url)}.webp`,
}));

export const ADVISORS = FACULTY_ADVISOR_2025;
