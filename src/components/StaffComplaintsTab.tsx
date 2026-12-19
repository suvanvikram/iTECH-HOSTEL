import { CSSProperties, useState } from 'react';
import { Check } from 'lucide-react';
import {
  COMPLAINT_STATUSES,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  formatDateTime,
  getPriorityRank,
} from '../types';

interface StaffComplaintsTabProps {
  complaints: Complaint[];
  onUpdateComplaint: (
    complaintId: string,
    status: ComplaintStatus,
    remark: string
  ) => void;
  onViewPhoto: (src: string, title: string) => void;
}

type PriorityFilter = 'All' | ComplaintPriority;

function getPriorityColor(priority: ComplaintPriority): string {
  if (priority === 'High') return 'text-[#D9384A]';
  if (priority === 'Medium') return 'text-amber-700';
  return 'text-[#647087]';
}

function getStatusColor(status: ComplaintStatus): string {
  switch (status) {
    case 'Resolved':
      return 'text-emerald-700';
    case 'In progress':
      return 'text-[#1A2D62]';
    case 'Under review':
      return 'text-amber-700';
    case 'Rejected':
      return 'text-[#D9384A]';
    default:
      return 'text-[#647087]';
  }
}

export function StaffComplaintsTab({
  complaints,
  onUpdateComplaint,
  onViewPhoto,
}: StaffComplaintsTabProps) {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [drafts, setDrafts] = useState<
    Record<string, { status: ComplaintStatus; remark: string }>
  >({});
  const [savedId, setSavedId] = useState<string | null>(null);

  const counts = {
    All: complaints.length,
    High: complaints.filter((c) => c.priority === 'High').length,
    Medium: complaints.filter((c) => c.priority === 'Medium').length,
    Low: complaints.filter((c) => c.priority === 'Low').length,
  };

  const sorted = [...complaints]
    .filter((c) => priorityFilter === 'All' || c.priority === priorityFilter)
    .sort((a, b) => {
      const rankDiff = getPriorityRank(a.priority) - getPriorityRank(b.priority);
      if (rankDiff !== 0) return rankDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const getDraft = (cmp: Complaint) =>
    drafts[cmp.id] ?? { status: cmp.status, remark: cmp.remark };

  const updateDraft = (
    cmp: Complaint,
    patch: Partial<{ status: ComplaintStatus; remark: string }>
  ) => {
    const current = getDraft(cmp);
    setDrafts((prev) => ({
      ...prev,
      [cmp.id]: { ...current, ...patch },
    }));
  };

  const handleSave = (cmp: Complaint) => {
    const draft = getDraft(cmp);
    onUpdateComplaint(cmp.id, draft.status, draft.remark.trim());
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[cmp.id];
      return next;
    });
    setSavedId(cmp.id);
    window.setTimeout(() => {
      setSavedId((curr) => (curr === cmp.id ? null : curr));
    }, 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
        <div>
          <h2 className="text-lg font-bold text-[#1A2D62]">
            Complaints Queue (Sorted by Priority)
          </h2>
          <p className="text-sm text-[#647087] mt-0.5">
            High: Electrical &amp; Plumbing · Medium: Food · Low: Cleanliness &amp; Other
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200/90 rounded-2xl shadow-xs self-start sm:self-auto">
          {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setPriorityFilter(level)}
              className={`btn-press px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                priorityFilter === level
                  ? 'bg-[#1A2D62] text-white shadow-xs'
                  : 'text-[#647087] hover:text-[#1A2D62]'
              }`}
            >
              {level} ({counts[level]})
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="surface-card rounded-3xl py-14 text-center">
          <p className="text-sm font-semibold text-[#1A2D62]">No complaints in this view</p>
          <p className="text-sm text-[#647087] mt-1">
            Switch the priority filter to see other hostel requests.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((cmp, idx) => {
            const draft = getDraft(cmp);
            const hasChanges =
              draft.status !== cmp.status || draft.remark !== cmp.remark;

            return (
              <article
                key={cmp.id}
                style={{ '--stagger': Math.min(idx, 6) } as CSSProperties}
                className="stagger-item surface-card rounded-3xl p-5 sm:p-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Complaint details */}
                  <div className="lg:col-span-7 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className={`font-semibold ${getPriorityColor(cmp.priority)}`}>
                        {cmp.priority} priority
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-medium text-[#1B2438]">{cmp.category}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className={`font-semibold ${getStatusColor(cmp.status)}`}>
                        {cmp.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#1A2D62]">{cmp.title}</h3>
                    <p className="text-sm text-[#1B2438]/90 leading-relaxed">
                      {cmp.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#647087] pt-1">
                      <span className="font-semibold text-[#1B2438]">{cmp.studentName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{cmp.studentId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cmp.room}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDateTime(cmp.createdAt)}</span>
                    </div>

                    {cmp.photoDataUrl && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => onViewPhoto(cmp.photoDataUrl!, cmp.title)}
                          className="btn-press group inline-flex items-center gap-3 text-xs font-semibold text-[#D9384A] hover:text-[#B62839] cursor-pointer"
                        >
                          <img
                            src={cmp.photoDataUrl}
                            alt={`Attachment for ${cmp.title}`}
                            className="w-16 h-16 rounded-xl object-cover border border-slate-200 transition-transform duration-200 group-hover:scale-105"
                          />
                          <span className="underline underline-offset-2">
                            View attached photo
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Staff action controls */}
                  <div className="lg:col-span-5 lg:border-l lg:border-slate-100 lg:pl-6 space-y-3">
                    <div>
                      <label
                        htmlFor={`cmp-status-${cmp.id}`}
                        className="block text-xs font-medium text-[#1B2438] mb-1"
                      >
                        Update status
                      </label>
                      <select
                        id={`cmp-status-${cmp.id}`}
                        value={draft.status}
                        onChange={(e) =>
                          updateDraft(cmp, {
                            status: e.target.value as ComplaintStatus,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] min-h-[42px]"
                      >
                        {COMPLAINT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`cmp-remark-${cmp.id}`}
                        className="block text-xs font-medium text-[#1B2438] mb-1"
                      >
                        Staff remark
                      </label>
                      <textarea
                        id={`cmp-remark-${cmp.id}`}
                        rows={2}
                        value={draft.remark}
                        onChange={(e) => updateDraft(cmp, { remark: e.target.value })}
                        placeholder="Add an update note for the student..."
                        className="w-full px-3.5 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] resize-y"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSave(cmp)}
                        disabled={!hasChanges}
                        className="btn-press px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200 disabled:text-[#647087] disabled:cursor-not-allowed rounded-xl min-h-[42px] cursor-pointer shadow-xs"
                      >
                        Save Update
                      </button>

                      {savedId === cmp.id && (
                        <span className="animate-pop inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          Update saved
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
