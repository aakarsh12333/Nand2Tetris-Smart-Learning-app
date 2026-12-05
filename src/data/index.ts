import { CHAPTER_1 } from './chapter1';
import { CHAPTER_2 } from './chapter2';
import { CHAPTER_3 } from './chapter3';
import { CHAPTER_4 } from './chapter4';
import { StudyChapter, StudyTopic } from '../types/study';

export const CHAPTERS: StudyChapter[] = [CHAPTER_1, CHAPTER_2, CHAPTER_3, CHAPTER_4];

export const ALL_TOPICS: StudyTopic[] = CHAPTERS.flatMap((ch) => ch.topics);

export function getTopicById(id: string): StudyTopic | undefined {
  return ALL_TOPICS.find((t) => t.id === id);
}

export function getChapterById(id: number): StudyChapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}
