import chaptersData from '../data/chapters.json';
import chapter01Data from '../data/chapter_01.json';
import chapter02Data from '../data/chapter_02.json';
import chapter03Data from '../data/chapter_03.json';
import chapter04Data from '../data/chapter_04.json';
import chapter05Data from '../data/chapter_05.json';
import type { Chapter, StoryBundle } from './types';

const chapterMap: Record<string, Chapter> = {
  chapter_01: chapter01Data as Chapter,
  chapter_02: chapter02Data as Chapter,
  chapter_03: chapter03Data as Chapter,
  chapter_04: chapter04Data as Chapter,
  chapter_05: chapter05Data as Chapter,
};

export function getStoryBundle(): StoryBundle {
  return chaptersData as StoryBundle;
}

export function getChapter(id: string): Chapter {
  const chapter = chapterMap[id];
  if (!chapter) {
    throw new Error(`Unknown chapter: ${id}`);
  }
  return chapter;
}

export function getNode(chapter: Chapter, nodeId: string) {
  const node = chapter.nodes.find((entry) => entry.id === nodeId);
  if (!node) {
    throw new Error(`Node ${nodeId} not found in ${chapter.id}`);
  }
  return node;
}
