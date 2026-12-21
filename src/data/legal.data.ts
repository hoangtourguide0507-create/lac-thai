import legal from '../content/legal.json';

export interface LegalDocumentContent {
  id: 'policy' | 'terms';
  route: '/chinh-sach' | '/quy-dinh';
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

/** Edited from /admin (Pháp lý) or src/content/legal.json. */
export const LEGAL_DOCUMENTS = legal as Record<'policy' | 'terms', LegalDocumentContent>;
