
export enum Phase {
  INTRO = 'INTRO',
  Q1 = 'Q1',
  Q2 = 'Q2',
  Q3 = 'Q3',
  FINALE = 'FINALE',
  SUCCESS = 'SUCCESS'
}

export interface QuestionData {
  id: Phase;
  text: string;
  placeholder: string;
}
