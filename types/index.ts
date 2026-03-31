export interface LinkedInPost {
  text: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  postedAt: string;
  postUrl?: string;
}

export interface ScoredPost extends LinkedInPost {
  engagementScore: number;
}

export interface GeneratedDraft {
  hook: string;
  content: string;
  topic: string;
}

export interface ImproveResult {
  improved: string;
  changes: string[];
}

export interface AnalysisResult {
  whatWorks: string[];
  whatDoesntWork: string[];
  hookPatterns: string[];
  structureInsights: string;
  topicInsights: string;
}

export interface DashboardStats {
  totalPosts: number;
  avgLikes: number;
  avgComments: number;
  topScore: number;
  topPost: ScoredPost | null;
}
