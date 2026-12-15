import React, { useEffect, useRef, useState } from 'react';
import { Link2, Maximize2, Minimize2 } from 'lucide-react';
import PageHeader from '../common/PageHeader';
import styles from './Tools.module.css';

const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
};

// The heading, the big-screen mode for classrooms and the "copy link" button.
// getShareCode returns the part after # that brings the current work back.
const ToolFrame = ({ lead, shareLabel = '링크 복사', getShareCode, children }) => {
    const [isBig, setIsBig] = useState(false);
    const [link, setLink] = useState(null);
    const frame = useRef(null);

    useEffect(() => {
        if (!isBig) return undefined;
        const onKey = (event) => {
            if (event.key === 'Escape') setIsBig(false);
        };
        // The browser's own way out of full screen (Esc, swipe) closes the mode too
        const onChange = () => {
            if (!document.fullscreenElement) setIsBig(false);
        };
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKey);
        document.addEventListener('fullscreenchange', onChange);
        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('fullscreenchange', onChange);
        };
    }, [isBig]);

    const toggleBig = () => {
        if (isBig) {
            if (document.fullscreenElement) document.exitFullscreen();
        } else {
            // iPhones have no full screen for pages; the fixed layout still fills the window
            frame.current.requestFullscreen?.().catch(() => {});
        }
        setIsBig(!isBig);
    };

    const share = async () => {
        const url = `${window.location.origin}${window.location.pathname}#${getShareCode()}`;
        setLink({ url, isCopied: await copyText(url) });
    };

    return (
        <div className={styles.page}>
            <PageHeader />
            <p className={styles.lead}>{lead}</p>
            <div ref={frame} className={isBig ? styles.frameBig : styles.frame}>
                <div className={styles.topBar}>
                    <button type="button" onClick={share}><Link2 size={18} aria-hidden="true" /> {shareLabel}</button>
                    <button type="button" onClick={toggleBig} aria-pressed={isBig}>
                        {isBig ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
                        {isBig ? ' 원래 크기' : ' 큰 화면'}
                    </button>
                </div>
                <div role="status">
                    {link && (
                        <div className={styles.shared}>
                            <span>{link.isCopied ? '링크를 복사했어요. 붙여 넣어 보내세요.' : '아래 주소를 복사해 보내세요.'}</span>
                            {!link.isCopied && <input readOnly value={link.url} aria-label="공유 주소" onFocus={(e) => e.target.select()} />}
                            <button type="button" onClick={() => setLink(null)}>닫기</button>
                        </div>
                    )}
                </div>
                {children}
            </div>
        </div>
    );
};

export default ToolFrame;
