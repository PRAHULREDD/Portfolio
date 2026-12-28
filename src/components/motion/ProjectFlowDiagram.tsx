import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface FlowNode {
  label: string;
  metric?: string;
}

interface ProjectFlowDiagramProps {
  nodes: FlowNode[];
  accent?: 'ember' | 'neutral';
}

/**
 * Architectural horizontal signal-flow diagram for dark optical chamber sections.
 */
export default function ProjectFlowDiagram({
  nodes,
  accent = 'ember',
}: ProjectFlowDiagramProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="my-5" role="region" aria-label="Architecture pipeline flow">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {nodes.map((node, i) => {
          const isLast = i === nodes.length - 1;
          const boxClass = isLast
            ? accent === 'ember'
              ? 'bg-[#D93814]/15 border-[#FF5526]/50'
              : 'bg-[#161A22] border-[#F4F2ED]/40'
            : 'bg-[#101319] border-white/[0.09]';

          const labelClass = isLast
            ? accent === 'ember'
              ? 'text-[#FF5526]'
              : 'text-[#F4F2ED]'
            : 'text-[#848A99]';

          return (
            <React.Fragment key={node.label}>
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0.2, y: 12, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  type: 'spring',
                  bounce: 0,
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : i * 0.055,
                }}
                className={`relative flex-shrink-0 border rounded-lg px-3 py-2 text-center min-w-[82px] transition-colors ${boxClass}`}
              >
                {isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                      accent === 'ember' ? 'bg-[#FF5526]' : 'bg-[#F4F2ED]'
                    }`}
                  />
                )}
                <div className={`text-xs font-mono font-semibold tracking-wider ${labelClass}`}>
                  {node.label}
                </div>
                {node.metric && (
                  <div
                    className={`text-xs font-bold mt-0.5 metric-nums ${
                      isLast
                        ? accent === 'ember'
                          ? 'text-[#FF5526]'
                          : 'text-[#F4F2ED]'
                        : 'text-[#F4F2ED]'
                    }`}
                  >
                    {node.metric}
                  </div>
                )}
              </motion.div>

              {i < nodes.length - 1 && (
                <svg
                  width="24"
                  height="12"
                  viewBox="0 0 24 12"
                  aria-hidden="true"
                  className="flex-shrink-0"
                >
                  <line
                    x1="1"
                    y1="6"
                    x2="18"
                    y2="6"
                    stroke={accent === 'ember' ? 'rgba(255, 85, 38, 0.6)' : 'rgba(178, 182, 194, 0.45)'}
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    points="15,2.5 20.5,6 15,9.5"
                    fill="none"
                    stroke={accent === 'ember' ? '#FF5526' : '#B2B6C2'}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
