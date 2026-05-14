import { useState } from 'react';
import { useQuote } from '../context/QuoteContext.jsx';
import { fmt } from '../utils/format.js';
import DataUploadDialog from './DataUploadDialog.jsx';
import GerberUploadDialog from './GerberUploadDialog.jsx';

export default function TopBar() {
  const { derived } = useQuote();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [gerberOpen, setGerberOpen] = useState(false);

  const scrollToQuote = () => {
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">F</div>
            FACTOR <span className="brand-sub">/ PCB 견적 시스템</span>
          </div>
          <div className="topbar-right">
            <button
              className="btn-topbar-link"
              onClick={() => setGerberOpen(true)}
            >
              거버 업로드
            </button>
            <button
              className="btn-topbar-link"
              onClick={() => setUploadOpen(true)}
            >
              기준 데이터
            </button>
            <div className="live-total">
              <span className="lt-label">현재 견적</span>
              <span className="lt-value">₩{fmt(derived.grand)}</span>
            </div>
            <button className="btn-quote" onClick={scrollToQuote}>
              견적서 보기 →
            </button>
          </div>
        </div>
      </div>
      <DataUploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} />
      <GerberUploadDialog open={gerberOpen} onClose={() => setGerberOpen(false)} />
    </>
  );
}
