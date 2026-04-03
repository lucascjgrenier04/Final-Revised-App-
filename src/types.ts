export type Gender = 'Male' | 'Female' | 'Non-binary' | 'Other';
export type Sobriety = 'Sober' | 'Social' | 'Regular';
export type RelationshipGoal = 'Long-term' | 'Short-term' | 'Casual' | 'Friendship' | 'Not sure';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  genderPreference: Gender[];
  agePreferenceMin: number;
  agePreferenceMax: number;
  interests: string[];
  hobbies: string[];
  location: string;
  employment: string;
  isSober: boolean; // Smoking/Drinking
  sobrietyPreference: Sobriety;
  relationshipGoal: RelationshipGoal;
  bio?: string;
  avatar?: string;
}

export interface Match {
  id: string;
  user: UserProfile;
  loveBugIntro: string;
  dateIdea: string;
  isDeleted: boolean;
}

export interface AppState {
  currentUser: UserProfile | null;
  matches: Match[];
  view: 'onboarding' | 'profile-setup' | 'browsing' | 'chat' | 'my-profile';
  selectedMatchId: string | null;
  hasAgreedToGuidelines: boolean;
}
