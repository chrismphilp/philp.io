export type ArticleData = {
  title: string;
  description: string;
  published: string;
  updated: string;
  category: ArticleType;
  wordCount: number;
  readingLabel: string;
  draft: boolean;
  pangramVerified: boolean;
  pangramHistoryUrl?: string;
};

export enum ArticleType {
  TECHNOLOGY = 'Technology',
  PHOTOGRAPHY = 'Photography',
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
