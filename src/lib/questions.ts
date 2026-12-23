// The questions on the home page. Each is settled by one claim, found by topic and position;
// the grade is checked at build time so an edit to the notes cannot quietly move a claim.
import type { Grade } from './grades';
import type { Lang } from './i18n';

export type Question = { slug: string; index: number; grade: Grade; answer: boolean; text: Record<Lang, string> };

export const QUESTIONS: Question[] = [
  { slug: 'effort-load-rest', index: 1, grade: 'B', answer: false, text: { en: 'You have to train to failure to grow.', ja: '限界まで追い込まないと、筋肉は増えない。' } },
  { slug: 'effort-load-rest', index: 3, grade: 'A', answer: true, text: { en: 'Light weights can build as much muscle as heavy ones.', ja: '軽い重量でも、重い重量と同じだけ筋肉がつく。' } },
  { slug: 'supplements', index: 5, grade: 'D', answer: false, text: { en: 'BCAAs help even if you eat enough protein.', ja: 'タンパク質が足りていても、BCAAは飲んだ方がいい。' } },
  { slug: 'retraining', index: 0, grade: 'B', answer: true, text: { en: 'Muscle lost in a few months off comes back fast.', ja: '数か月休んで落ちた筋肉は、すぐ戻る。' } },
  { slug: 'volume-frequency', index: 3, grade: 'A', answer: false, text: { en: 'Same weekly sets, more days: more muscle.', ja: '週のセット数が同じなら、回数を分けるほど筋肉がつく。' } },
  { slug: 'supplements', index: 0, grade: 'A', answer: true, text: { en: 'Creatine works, even for trained lifters.', ja: 'クレアチンは、経験者にも効く。' } },
  { slug: 'adherence-logging', index: 3, grade: 'C', answer: false, text: { en: 'Miss one day and the habit is broken.', ja: '1日サボると、習慣は崩れる。' } },
  { slug: 'effort-load-rest', index: 4, grade: 'B', answer: false, text: { en: 'Five minutes of rest builds more than two.', ja: 'セット間は、2分より5分休む方が筋肉がつく。' } },
  { slug: 'legs', index: 3, grade: 'B', answer: true, text: { en: 'Young lifters can keep their muscle on a ninth of the work.', ja: '若い人は、量を9分の1に減らしても筋肉を保てる。' } },
  { slug: 'energy-balance', index: 0, grade: 'C', answer: false, text: { en: 'The bigger the bulk, the more muscle you gain.', ja: '食べる量を増やすほど、筋肉も増える。' } },
  { slug: 'appetite', index: 9, grade: 'B', answer: false, text: { en: 'Training makes you hungry enough to eat it all back.', ja: '運動すると腹が減って、使った分だけ食べてしまう。' } },
  { slug: 'range-of-motion', index: 2, grade: 'C', answer: true, text: { en: 'Muscles grow more when trained in a stretched position.', ja: '筋肉は、伸びた姿勢で鍛える方が育つ。' } },
];
