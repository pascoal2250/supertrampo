export interface Professional {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  location: string;
  rating: number;
  rankingPoints: number;
  hourlyRate: number;
  avatar: string;
  status: 'online' | 'offline';
  badges: string[];
}

export type JobStatus = 'pending' | 'accepted' | 'awaiting_payment' | 'paid' | 'completed';

export interface Job {
  id: string;
  clientId: string;
  clientName: string;
  professionalId: string;
  professionalName: string;
  totalPrice: number;
  commission: number; // 5% platform share
  professionalCut: number; // 95% share
  description: string;
  status: JobStatus;
  date: string;
  pixCode?: string;
}

export interface Referral {
  id: string;
  referredName: string;
  referredSpecialty: string;
  joinedDate: string;
  earningsGenerated: number;
  refBonus: number; // 2% referral bounty code
}

export interface Message {
  id: string;
  sender: 'client' | 'professional';
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  professionalId: string;
  clientId: string;
  clientName: string;
  messages: Message[];
}

export interface AppState {
  userRole: 'client' | 'professional' | 'admin';
  userEmail: string;
  referralCode: string;
  referralBalance: number;
  acceptedTerms: boolean;
  professionals: Professional[];
  jobs: Job[];
  chats: ChatSession[];
  referrals: Referral[];
  totalPlatformEarnings: number;
}
