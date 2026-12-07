export type ArticleData = {
  title: string;
  description: string;
  date: string;
  lastModified: string;
  category: ArticleType;
  wordCount: number;
  readingTime: string;
  draft: boolean;
  socialImage?: {
    url: string;
    alt: string;
    width: number;
    height: number;
  };
  pangramVerified: boolean;
  pangramHistoryUrl?: string;
};

export enum ArticleType {
  TECHNOLOGY = 'Technology',
  SCIENCE = 'Science',
  ETHICS = 'Ethics',
  LANGUAGE = 'Language',
  CHARITY = 'Charity',
  COMEDY = 'Comedy',
  GAMING = 'Gaming',
  FILM = 'Film',
  FAMILY = 'Family',
  POETRY = 'Poetry',
  POLITICS = 'Politics',
  MISC = 'Misc',
}
