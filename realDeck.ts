// ضيف كروتك الحقيقية هنا.
// أي لعبة ليها كروت هنا بتستخدمها بدل المحتوى التجريبي.
import type { Card } from '../types/game.ts';

export const REAL_CARDS: Card[] = [
  // خمن اللاعب:
  // { id: 'my-g1', game: 'guess', category: '…', question: 'مين اللاعب ده؟', hints: ['…', '…', '…'], answer: '…', difficulty: 'متوسط' },
  // خمسة في عشرة:
  // { id: 'my-f1', game: 'five', category: '…', question: '٥ …', answer: 'أمثلة مقبولة (اختياري)', difficulty: 'سهل' },
  // حقيقة ولا ؟!:
  // { id: 'my-t1', game: 'truth', category: '…', question: '…', truth: true, explanation: '…', difficulty: 'سهل' },
  // اسمه إيه:
  // { id: 'my-n1', game: 'name', category: '…', question: '…', answer: '…', hint: '…', difficulty: 'سهل' },
];
