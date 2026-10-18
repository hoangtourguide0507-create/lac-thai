import React from 'react';
import { LEGAL_DOCUMENTS } from '../data/legal.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export interface LegalPageProps {
  docType: 'chinh-sach' | 'quy-dinh';
}

export const LegalPage: React.FC<LegalPageProps> = ({ docType }) => {
  const doc =
    docType === 'chinh-sach' ? LEGAL_DOCUMENTS.policy : LEGAL_DOCUMENTS.terms;
  const headingTitle =
    docType === 'chinh-sach' ? 'Chính Sách Bảo Mật' : 'Quy Định Chung';

  useDocumentMeta({
    title: `${headingTitle} | Nhà hàng Lạc Thái`,
    description: doc.subtitle,
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 space-y-8">
      <header className="border-b border-[#C9A96E]/20 pb-6">
        <span className="text-xs font-semibold tracking-[0.2em] text-[#C9A96E] uppercase">
          Cập nhật lần cuối: {doc.lastUpdated}
        </span>
        <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-normal text-[#F3EDE2]">
          {headingTitle}
        </h1>
        <p className="mt-2 text-sm text-[#F3EDE2]/80">{doc.subtitle}</p>
      </header>

      <div className="space-y-6">
        {doc.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-[24px] border border-[#C9A96E]/20 bg-[#0A100E] p-6 space-y-3"
          >
            <h2 className="font-serif text-xl font-normal text-[#C9A96E]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-[#F3EDE2]/85"
              >
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
};
