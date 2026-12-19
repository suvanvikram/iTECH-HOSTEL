import { CSSProperties, ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  ImagePlus,
  MessageSquareWarning,
  MoreHorizontal,
  Sparkles,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { compressImageFile } from '../data/seed';
import {
  COMPLAINT_CATEGORIES,
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  formatDateTime,
  getPriorityForCategory,
} from '../types';

interface StudentComplaintsTabProps {
  complaints: Complaint[];
  onSubmitComplaint: (data: {
    title: string;
    description: string;
    category: ComplaintCategory;
    photoDataUrl: string | null;
  }) => void;
  onViewPhoto: (src: string, title: string) => void;
}

const CATEGORY_ICONS: Record<ComplaintCategory, typeof Droplets> = {
  Plumbing: Droplets,
  Electrical: Zap,
  Cleanliness: Sparkles,
  Food: Utensils,
  Other: MoreHorizontal,
};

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

function getPriorityColor(priority: ComplaintPriority): string {
  if (priority === 'High') return 'text-[#D9384A]';
  if (priority === 'Medium') return 'text-amber-700';
  return 'text-[#647087]';
}

export function StudentComplaintsTab({
  complaints,
  onSubmitComplaint,
  onViewPhoto,
}: StudentComplaintsTabProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Plumbing');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const computedPriority = getPriorityForCategory(category);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      setErrorKey((k) => k + 1);
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      setPhotoDataUrl(dataUrl);
      setPhotoName(file.name);
    } catch {
      setError('Could not process the selected image.');
      setErrorKey((k) => k + 1);
    } finally {
      setUploading(false);
    }
  };

  const clearPhoto = () => {
    setPhotoDataUrl(null);
    setPhotoName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!title.trim()) {
      setError('Please enter a short complaint title.');
      setErrorKey((k) => k + 1);
      return;
    }
    if (!description.trim()) {
      setError('Please describe the issue.');
      setErrorKey((k) => k + 1);
      return;
    }

    onSubmitComplaint({
      title: title.trim(),
      description: description.trim(),
      category,
      photoDataUrl,
    });

    setTitle('');
    setDescription('');
    setCategory('Plumbing');
    clearPhoto();
    setNotice('Complaint submitted and assigned to hostel staff.');
  };

  const sortedComplaints = [...complaints].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Submit form card */}
      <section className="lg:col-span-5 surface-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#D9384A] flex items-center justify-center shrink-0">
            <MessageSquareWarning className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1A2D62]">Submit Complaint</h2>
            <p className="text-xs text-[#647087]">Auto-prioritized for hostel maintenance</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="cmp-title"
              className="block text-sm font-medium text-[#1B2438] mb-1.5"
            >
              Title
            </label>
            <input
              id="cmp-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Broken desk switch"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all min-h-[44px]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="block text-sm font-medium text-[#1B2438]">Category</span>
              <span className="text-xs text-[#647087]">
                Priority:{' '}
                <span className={`font-semibold ${getPriorityColor(computedPriority)}`}>
                  {computedPriority}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {COMPLAINT_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat];
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`btn-press flex flex-col items-center justify-center gap-1 py-2.5 px-2 text-xs font-semibold rounded-xl border cursor-pointer min-h-[60px] ${
                      selected
                        ? 'bg-[#1A2D62] border-[#1A2D62] text-white shadow-[0_6px_14px_-6px_rgba(26,45,98,0.5)]'
                        : 'bg-[#F8FAFC] border-slate-200 text-[#1B2438] hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${selected ? 'text-white' : 'text-[#647087]'}`} />
                    <span className="truncate max-w-full">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="cmp-desc"
              className="block text-sm font-medium text-[#1B2438] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="cmp-desc"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Describe the location and problem clearly..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="cmp-photo"
              className="block text-sm font-medium text-[#1B2438] mb-1.5"
            >
              Photo upload <span className="text-[#647087] font-normal">(optional)</span>
            </label>
            <input
              ref={fileInputRef}
              id="cmp-photo"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />

            {!photoDataUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="btn-press w-full flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium text-[#1A2D62] bg-[#F8FAFC] border border-dashed border-slate-300 rounded-xl hover:bg-[#1A2D62]/[0.04] hover:border-[#1A2D62]/40 min-h-[52px] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#647087]" />
                <span>{uploading ? 'Processing image...' : 'Attach a photo'}</span>
              </button>
            ) : (
              <div className="animate-scale-in border border-slate-200 rounded-xl p-2.5 bg-[#F8FAFC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={photoDataUrl}
                    alt="Complaint upload preview"
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200"
                  />
                  <span className="text-xs font-medium text-[#1B2438] truncate">{photoName}</span>
                </div>
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label="Remove attached photo"
                  className="btn-press p-1.5 text-[#647087] hover:text-[#D9384A] hover:bg-red-50 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              key={errorKey}
              role="alert"
              className="animate-shake px-3.5 py-2.5 text-sm font-medium text-[#C81E2E] bg-red-50 border border-red-200 rounded-xl"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="animate-pop flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="btn-press w-full px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] disabled:bg-slate-300 disabled:from-slate-300 disabled:to-slate-300 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9384A] focus-visible:ring-offset-2 min-h-[46px] cursor-pointer shadow-[0_8px_20px_-8px_rgba(217,56,74,0.55)]"
          >
            Submit Complaint
          </button>
        </form>
      </section>

      {/* Submitted complaints list card */}
      <section className="lg:col-span-7 surface-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-4 pb-4 mb-2 border-b border-slate-100">
          <h2 className="text-lg font-bold text-[#1A2D62]">Your Complaints</h2>
          <span className="text-sm text-[#647087] tabular-nums whitespace-nowrap">
            {complaints.length} submitted
          </span>
        </div>

        {sortedComplaints.length === 0 ? (
          <div className="py-14 text-center border border-dashed border-slate-200 rounded-2xl mt-3">
            <p className="text-sm font-semibold text-[#1A2D62]">No complaints submitted</p>
            <p className="text-sm text-[#647087] mt-1 max-w-xs mx-auto">
              Report an electrical, plumbing, food, or cleanliness issue using the form.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedComplaints.map((cmp, idx) => (
              <article
                key={cmp.id}
                style={{ '--stagger': Math.min(idx, 6) } as CSSProperties}
                className="stagger-item py-5 first:pt-3 last:pb-1 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold text-[#1A2D62]">{cmp.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#647087] mt-1">
                      <span className="font-medium text-[#1B2438]">{cmp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${getPriorityColor(cmp.priority)}`}>
                        {cmp.priority} priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDateTime(cmp.createdAt)}</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${getStatusColor(
                      cmp.status
                    )}`}
                  >
                    {cmp.status}
                  </span>
                </div>

                <p className="text-sm text-[#1B2438]/90 leading-relaxed">{cmp.description}</p>

                {cmp.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onViewPhoto(cmp.photoDataUrl!, cmp.title)}
                    className="btn-press group inline-flex items-center gap-3 text-xs font-semibold text-[#D9384A] hover:text-[#B62839] pt-1 cursor-pointer"
                  >
                    <img
                      src={cmp.photoDataUrl}
                      alt={`Attachment for ${cmp.title}`}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="underline underline-offset-2">View attached photo</span>
                  </button>
                )}

                {cmp.remark && (
                  <div className="bg-[#F3F5FA] rounded-xl px-4 py-3 text-xs text-[#1B2438] leading-relaxed">
                    <span className="font-semibold text-[#1A2D62]">Staff remark: </span>
                    {cmp.remark}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
