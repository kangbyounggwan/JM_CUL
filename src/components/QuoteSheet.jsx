import { useQuote } from '../context/QuoteContext.jsx';
import { fmt, todayKR } from '../utils/format.js';

export default function QuoteSheet() {
  const { state, update, derived } = useQuote();

  const visible = derived.items;

  const exportJson = () => {
    const data = {
      timestamp: new Date().toISOString(),
      state,
      grandTotal: derived.grand,
      items: derived.items,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'factor-quote-' + Date.now() + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="quote-section" id="quote">
      <div className="quote-divider">
        <hr />
        <span className="label">Quote Sheet · 종합 견적서</span>
        <hr />
      </div>

      <div className="quote-paper">
        {/* Header */}
        <div className="quote-head">
          <div>
            <h2>견적서</h2>
            <div className="quote-co">FACTOR · PCB Cost Estimator</div>
          </div>
          <div className="quote-meta">
            <div className="row">
              <span>견적번호</span>
              <span className="v">FT-2026-0513-001</span>
            </div>
            <div className="row">
              <span>견적일자</span>
              <span className="v">{todayKR()}</span>
            </div>
            <div className="row">
              <span>유효기간</span>
              <span className="v">발행일로부터 30일</span>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div className="quote-customer">
          <div>
            <h3>공급자 (Supplier)</h3>
            <div className="name">FACTOR</div>
            <div className="sub">
              대전광역시 · 개인사업자
              <br />
              대표 강병관 · factor.ai
            </div>
          </div>
          <div>
            <h3>수요자 (Customer)</h3>
            <div className="name" contentEditable suppressContentEditableWarning>
              [고객사명 입력]
            </div>
            <div className="sub" contentEditable suppressContentEditableWarning>
              담당자: __________
              <br />
              연락처: __________
            </div>
          </div>
        </div>

        {/* Spec summary */}
        <div className="spec-summary">
          <div className="spec-item">
            <div className="label">제품 구조</div>
            <div className="value">
              {derived.isMulti ? '다층' : '양면'}{' '}
              <span className="unit">{derived.isMulti ? `${state.layer}L` : '2L'}</span>
            </div>
          </div>
          <div className="spec-item">
            <div className="label">판넬 두께</div>
            <div className="value">
              {state.thickness}
              <span className="unit">mm</span>
            </div>
          </div>
          <div className="spec-item">
            <div className="label">발주 수량</div>
            <div className="value">
              {state.pcsQty.toLocaleString()}
              <span className="unit">EA</span>
            </div>
          </div>
          <div className="spec-item">
            <div className="label">표면처리</div>
            <div className="value">{state.surface}</div>
          </div>
        </div>

        {/* Cost table */}
        <table className="cost-table">
          <thead>
            <tr>
              <th>공정</th>
              <th>사양 / 비고</th>
              <th className="num">단가 (원)</th>
              <th className="num">수량</th>
              <th className="num">금액 (원)</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((it, i) => (
              <tr key={i} className={it.total === 0 ? 'row-tbd' : ''}>
                <td>
                  <div className="item-name">{it.name}</div>
                  {it.vendor && <div className="item-vendor">{it.vendor}</div>}
                </td>
                <td>
                  <div className="item-spec">{it.spec}</div>
                </td>
                <td className="num">{it.unit ? fmt(it.unit) : '-'}</td>
                <td className="num">{it.qty ? it.qty.toLocaleString() : '-'}</td>
                <td className="num">
                  <strong>{fmt(it.total)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="subtotal">
              <td colSpan="4">소계 (Cost Subtotal)</td>
              <td className="num">{fmt(derived.subtotal)}</td>
            </tr>
            <tr>
              <td colSpan="4">
                부가세 (Tax){' '}
                <input
                  type="number"
                  className="num-input"
                  value={state.taxRate}
                  step="0.1"
                  style={{ width: 60, marginLeft: 8 }}
                  onChange={e => update('taxRate', Number(e.target.value) || 0)}
                />{' '}
                %
              </td>
              <td className="num">{fmt(derived.tax)}</td>
            </tr>
            <tr>
              <td colSpan="4">
                마진 (Margin){' '}
                <input
                  type="number"
                  className="num-input"
                  value={state.marginRate}
                  step="0.1"
                  style={{ width: 60, marginLeft: 8 }}
                  onChange={e => update('marginRate', Number(e.target.value) || 0)}
                />{' '}
                %
              </td>
              <td className="num">{fmt(derived.margin)}</td>
            </tr>
            <tr className="grand">
              <td colSpan="4">총 합계 (Grand Total)</td>
              <td className="num">₩ {fmt(derived.grand)}</td>
            </tr>
          </tfoot>
        </table>

        {/* Footer */}
        <div className="quote-footer">
          <div>
            <h4>결제 조건</h4>
            공급가액의 50% 선급 · 잔금 납품 후 30일 이내
            <br />
            세금계산서 발행 · 부가세 별도
          </div>
          <div>
            <h4>유의 사항</h4>
            본 견적은 거버데이터 기준 자동 산출 결과이며,
            <br />
            실제 단가는 업체 협의에 따라 변동될 수 있습니다.
          </div>
        </div>

        <div className="quote-actions">
          <button className="btn btn-secondary" onClick={() => window.print()}>
            인쇄
          </button>
          <button className="btn btn-secondary" onClick={exportJson}>
            JSON 내보내기
          </button>
          <button
            className="btn btn-primary"
            onClick={() => alert('PDF 출력은 인쇄 → PDF 저장으로 가능합니다.')}
          >
            PDF 저장
          </button>
        </div>
      </div>
    </section>
  );
}
