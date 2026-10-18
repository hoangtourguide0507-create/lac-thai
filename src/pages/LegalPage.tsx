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
    <div className="pb-28 pt-20 lg:pt-28">
      <header className="container-narrow text-center">
        <span className="eyebrow">Cập nhật lần cuối: {doc.lastUpdated}</span>
        <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl">
          {headingTitle}
        </h1>
        <span className="rule mx-auto mt-8" />
        <p className="mx-auto mt-8 max-w-xl text-[15px] leading-[1.85] text-[#F3EDE2]/65">
          {doc.subtitle}
        </p>
      </header>

      <div className="container-narrow mt-20">
        <div className="mx-auto max-w-[680px] border-t border-[#F3EDE2]/10">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="border-b border-[#F3EDE2]/10 py-12">
              <h2 className="font-serif text-2xl text-[#F3EDE2]">{sec.heading}</h2>
              <div className="mt-5 space-y-5">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[15px] leading-[1.9] text-[#F3EDE2]/70">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
