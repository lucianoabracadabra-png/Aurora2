import React from 'react';
export type ItemFormTab='base'|'stats'|'quality'|'notes';
export function ItemFormTabs({activeTab,onChange,bodyRef,label,idPrefix}:{activeTab:ItemFormTab;onChange:(tab:ItemFormTab)=>void;bodyRef:React.RefObject<HTMLDivElement|null>;label:string;idPrefix:string}){
return (
              <div
                className="cosmic-segmented px-4 sm:px-6 py-2 border-b border-white/10 bg-black/45 grid grid-cols-4 gap-1.5 shrink-0"
                role="tablist"
                aria-label={label}
                onKeyDown={event=>{const order:ItemFormTab[]=['base','stats','quality','notes'];let next=order.indexOf(activeTab);if(event.key==='ArrowRight')next=(next+1)%order.length;else if(event.key==='ArrowLeft')next=(next+order.length-1)%order.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=order.length-1;else return;event.preventDefault();onChange(order[next]);if(bodyRef.current)bodyRef.current.scrollTop=0;document.getElementById(idPrefix+'-'+order[next])?.focus()}}
              >
                {([
                  { id: 'base', label: 'BASE' },
                  { id: 'stats', label: 'STATS' },
                  { id: 'quality', label: 'PA' },
                  { id: 'notes', label: 'EXTRAS' },
                ] as const).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive?0:-1}
                      id={idPrefix+'-'+tab.id}
                      aria-controls={idPrefix+'-panel'}
                      onClick={() => {
                        onChange(tab.id);
                        if (bodyRef.current) {
                          bodyRef.current.scrollTop = 0;
                        }
                      }}
                      className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
);
}
