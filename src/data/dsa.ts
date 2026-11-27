/** Public problem-solving profiles shown in the DSA app. Stats are fetched at build time and daily in CI. */
export interface PracticeProfiles {
  leetcode?: string;
  codeforces?: string;
  codechef?: string;
}

export const practiceProfiles: PracticeProfiles = {
  leetcode: 'vinay_kumar_vangala',
  codeforces: 'vinaykumarvangala',
  codechef: 'vvinaykumar',
};

// MentorPick (@25315a6632-vinay_kumar) renders its profile in the browser and has no public data endpoint, so it is not shown.
