// Small copies of the two school configs for tests (the real ones live in backend/schools/).
export const BH = {
  id: 'bright-hills', name: 'Bright Hills Academy', tagline: 'CRECHE, NURSERY, PRIMARY & SECONDARY SCHOOL', address: '30 Hussein Mansur Crescent', phones: '+234810', email: 'a@b.c', motto: 'Grooming Talents for a Brighter Future',
  template: 'brightHills', theme: { primary: '#2e7d32', accent: '#2e7d32', paper: '#ffffff' }, admPlaceholder: 'A, BHA/1', backupPrefix: 'bright-hills-backup', termFields: ['term', 'session', 'open', 'resumed', 'vacated', 'resumption', 'date'], currency: '',
  marks: { a: 20, b: 20, e: 60, total: 100 },
  grades: [[70, 'A', 'Excellent', '70-100'], [60, 'B', 'Very Good', '60-69'], [50, 'C', 'Good', '50-59'], [40, 'D', 'Credit', '40-49'], [30, 'E', 'Fair', '30-39'], [0, 'F', 'Poor', 'Below 30']],
  behaviour: ['Attentiveness', 'Honesty', 'Neatness', 'Cooperation with others', 'Attitude to Academic work'],
  features: { signature: false, fees: false, subjectPosition: false, attendanceLabel: 'Days attended', showPosition: 'setting', statusLevels: ['secondary'] },
};
export const TC = {
  ...BH, id: 'treasure-crest', name: 'Treasure Crest Standard Academy', tagline: '', address: 'Plot 8 Abdullaziz Street', phones: '08168520302', motto: 'Raising Treasures for God & Humanity',
  template: 'treasureCrest', theme: { primary: '#780404', accent: '#c9971c', paper: '#fdfbee' }, currency: '₦',
  grades: [[91, 'A', 'Excellent', '91 - 100'], [71, 'B+', 'Very Good', '71 - 90'], [60, 'B', 'Very Good', '60 - 70'], [50, 'C', 'Good', '50 - 59'], [40, 'D', 'Pass', '40 - 49'], [30, 'E', 'Fair', '30 - 39'], [0, 'F', 'Fail', 'BELOW 30']],
  features: { signature: true, fees: true, subjectPosition: true, attendanceLabel: 'Times absent', showPosition: 'setting', statusLevels: [] },
};
