// 모달 활성화 시 body 스크롤을 잠그는 훅.
// 여러 모달이 동시에 열려도 카운터로 관리하여 마지막 모달이 닫힐 때만 풀린다.
import { useEffect } from 'react';

let lockCount = 0;
let savedOverflow = '';
let savedPaddingRight = '';

function applyLock() {
  if (lockCount === 0) {
    // 스크롤바 자리만큼 padding으로 보정 → 배경 흔들림 방지
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    savedOverflow = document.body.style.overflow;
    savedPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
    }
  }
  lockCount++;
}

function releaseLock() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = savedOverflow;
    document.body.style.paddingRight = savedPaddingRight;
  }
}

export default function useBodyScrollLock(active) {
  useEffect(() => {
    if (!active) return;
    applyLock();
    return releaseLock;
  }, [active]);
}
