/**
 * Practice profiles for the DSA Lab practice log. Counts come only from a build-time
 * fetch of these profiles; nothing is entered by hand.
 */
export interface PracticeProfiles {
  leetcode?: string;
  geeksforgeeks?: string;
  codeforces?: string;
}

// TODO(owner): add a LeetCode, GeeksforGeeks or Codeforces handle to enable the practice log.
export const practiceProfiles: PracticeProfiles = {};
