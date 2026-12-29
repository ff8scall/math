import React, { useRef } from 'react';
import styles from './Scene.module.css';

const SWEEP_FROM = 30;

const Shape = ({ item, className, ...rest }) => {
    const props = { className: `${styles[item.style] ?? ''} ${className ?? styles[`fill-${item.fill}`] ?? ''}`, ...rest };
    switch (item.t) {
        case 'line': return <line x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} {...props} />;
        case 'rect': return <rect x={item.x} y={item.y} width={item.w} height={item.h} {...props} />;
        case 'poly': return <polygon points={item.p.map((point) => point.join()).join(' ')} {...props} />;
        case 'ellipse': return <ellipse cx={item.x} cy={item.y} rx={item.rx} ry={item.ry} {...props} />;
        case 'path': return <path d={item.d} {...props} />;
        case 'text': return <text x={item.x} y={item.y} fontSize={item.size} textAnchor={item.anchor} className={`${styles.text} ${item.bold ? styles.strong : ''} ${item.tone === 'help' ? styles.helpText : ''}`}>{item.s}</text>;
        default: return null;
    }
};

const centreOf = (item) => [item.x + (item.w ?? 0) / 2, item.y + (item.h ?? 0) / 2];

// The plain picture, without anything to touch
export const Picture = ({ w, h, items, label = '문제 그림' }) => (
    <svg viewBox={`0 0 ${w} ${h}`} className={styles.svg} role="img" aria-label={label}>
        {items.map((item, i) => <Shape key={i} item={item} />)}
    </svg>
);

// A picture drawn from data. Items with a part number can be painted ('parts')
// or given a height ('heights'). aids: { isHinted, isDone }
const Scene = ({ problem, response, onChange, aids = {} }) => {
    const { figure, input } = problem;
    const mode = useRef(null);
    const isHeights = input === 'heights';
    const painted = input === 'parts' && Array.isArray(response) ? response : [];
    const count = figure.items.filter((item) => item.part !== undefined).length;
    const isSweeping = count >= SWEEP_FROM && !isHeights;

    const tap = (index) => {
        if (isHeights) onChange((current) => current.map((value, i) => (i === index ? (value + 1) % (figure.max + 1) : value)));
        else onChange((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index].sort((a, b) => a - b)));
    };
    const paint = (index, isOn) => onChange((current) => {
        if (current.includes(index) === isOn) return current;
        return isOn ? [...current, index].sort((a, b) => a - b) : current.filter((i) => i !== index);
    });

    const partProps = (item) => ({
        'data-part': item.part,
        role: isHeights ? 'button' : 'checkbox',
        ...(isHeights ? {} : { 'aria-checked': painted.includes(item.part) }),
        'aria-label': isHeights ? `${item.label}: ${response[item.part]}` : item.label,
        tabIndex: 0,
        onKeyDown: (event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            tap(item.part);
        },
        ...(isSweeping
            ? { onPointerDown: (event) => {
                event.currentTarget.releasePointerCapture?.(event.pointerId);
                mode.current = !painted.includes(item.part);
                paint(item.part, mode.current);
            } }
            : { onClick: () => tap(item.part) }),
    });
    // Many small squares are painted by moving over them
    const sweep = isSweeping && onChange && {
        onPointerMove: (event) => {
            if (event.buttons === 0 || mode.current === null) return;
            const index = document.elementFromPoint(event.clientX, event.clientY)?.getAttribute('data-part');
            if (index != null) paint(Number(index), mode.current);
        },
        onPointerUp: () => { mode.current = null; },
        onPointerLeave: () => { mode.current = null; },
    };

    const shown = [...figure.items, ...((aids.isHinted || aids.isDone) && figure.help ? figure.help : []), ...(aids.isDone && figure.after ? figure.after : [])];
    if (shown.length === 0) return null;
    return (
        <div className={styles.scene} style={{ '--mm': `${figure.mm}mm`, '--px': `${figure.px}px` }}>
            <svg
                viewBox={`0 0 ${figure.w} ${figure.h}`}
                className={`${styles.svg} ${isSweeping && onChange ? styles.sweep : ''}`}
                role={onChange && count ? 'group' : 'img'}
                aria-label={figure.alt ?? `${problem.name} 그림`}
                {...sweep}
            >
                {shown.map((item, i) => {
                    if (item.part === undefined) return <Shape key={i} item={item} />;
                    const isOn = painted.includes(item.part);
                    const className = `${isOn ? styles['fill-mark'] : styles[`fill-${item.fill}`]} ${onChange ? styles.tappable : ''}`;
                    const shape = <Shape key={i} item={item} className={className} {...(onChange && partProps(item))} />;
                    if (!isHeights || !response?.[item.part]) return shape;
                    const [x, y] = centreOf(item);
                    return <React.Fragment key={i}>{shape}<text x={x} y={y} fontSize="20" textAnchor="middle" className={`${styles.text} ${styles.strong} ${styles.overlay}`}>{response[item.part]}</text></React.Fragment>;
                })}
            </svg>
        </div>
    );
};

export default Scene;
