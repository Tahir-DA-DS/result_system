// Live preview while typing. The server calculates the official totals and grades.
import { school } from '../school.js';

export const maxOf = key => school.marks[key];
export const totalOf = r => (r && (r.a != null || r.b != null || r.e != null)) ? (r.a || 0) + (r.b || 0) + (r.e || 0) : null;
export const gradeOf = total => total == null ? '' : school.grades.find(g => total >= g[0])[1];
export const isComplete = r => !!r && r.a != null && r.b != null && r.e != null;
