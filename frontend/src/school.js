import brand from '../schools/brand.json';

export const school = {
  id: brand.id,
  name: brand.name,
  tagline: 'CRECHE, NURSERY, PRIMARY & SECONDARY SCHOOL',
  address: '30 Hussein Mansur Crescent',
  phones: '+2348103668136, +2347013303424',
  email: 'academybrighthills@gmail.com',
  motto: 'Grooming Talents for a Brighter Future',
  template: 'brightHills',
  theme: { primary: '#2e7d32', accent: '#2e7d32', paper: '#ffffff' },
  admPlaceholder: 'A, BHA/1',
  backupPrefix: 'bright-hills-backup',
  termFields: ['term', 'session', 'open', 'resumed', 'vacated', 'resumption', 'date'],
  currency: '',
  marks: { a: 20, b: 20, e: 60, total: 100 },
  grades: [
    [70, 'A', 'Excellent', '70-100'],
    [60, 'B', 'Very Good', '60-69'],
    [50, 'C', 'Good', '50-59'],
    [40, 'D', 'Credit', '40-49'],
    [30, 'E', 'Fair', '30-39'],
    [0, 'F', 'Poor', 'Below 30'],
  ],
  behaviour: ['Attentiveness', 'Honesty', 'Neatness', 'Cooperation with others', 'Attitude to Academic work'],
  features: {
    signature: false,
    fees: false,
    subjectPosition: false,
    attendanceLabel: 'Days attended',
    showPosition: 'setting',
    statusLevels: ['secondary'],
  },
};

function paint() {
  if (school.theme?.primary) document.documentElement.style.setProperty('--ac', school.theme.primary);
  document.title = school.name ? `${school.name} · Results` : 'Results';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', school.theme?.primary || '#2e7d32');
}

export function applySchool(config) {
  for (const key of Object.keys(school)) delete school[key];
  Object.assign(school, config);
  paint();
  return school;
}

export function applyBrand(config) {
  Object.assign(school, { id: config.id, name: config.name, theme: config.theme || {} });
  paint();
  return school;
}

export const BUILD_SCHOOL = import.meta.env.VITE_SCHOOL || brand.id;
export const hasFullSettings = () => true;
export const hasStatus = level => (school.features.statusLevels || []).includes(level);
export const loadBrand = async () => school;
export const ensureSchool = async () => school;

paint();
