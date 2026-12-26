// The choices in Edit profile. A fixed list keeps the Discover filter tidy.
export const DEPARTMENTS = [
  'Agriculture',
  'Arts and Design',
  'Business',
  'Computing',
  'Education',
  'Engineering',
  'Health Sciences',
  'Hospitality',
  'Humanities',
  'Law',
  'Media and Communication',
  'Medicine',
  'Public Service',
  'Science',
  'Social Sciences',
  'Sports',
  'Trades',
  'Other',
];

export const LEVELS = [
  'Waiting for university',
  'University student',
  'National service',
  'Postgraduate student',
  'Working',
  'Running a business',
  'Retired',
];

export const toOptions = (names: string[]) => names.map((name) => ({ id: name, name }));
