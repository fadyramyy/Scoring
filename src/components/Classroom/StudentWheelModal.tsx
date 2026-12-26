import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCw, Dices, Sparkles, RefreshCw, UserMinus } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../../types';

interface StudentWheelModalProps {
  presentStudents: Student[];
  className: string;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#6366F1',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#06B6D4',
  '#F97316',
  '#3B82F6',
];

const getSliceColor = (index: number, total: number): string => {
  if (total > 1 && index === total - 1 && index % PRESET_COLORS.length === 0) {
    return PRESET_COLORS[1];
  }
  return PRESET_COLORS[index % PRESET_COLORS.length];
};

const getLabelStyle = (count: number): { font: string; maxChars: number } => {
  if (count <= 8) return { font: '800 14px Quicksand, sans-serif', maxChars: 16 };
  if (count <= 16) return { font: '800 12.5px Quicksand, sans-serif', maxChars: 15 };
  if (count <= 24) return { font: '800 11px Quicksand, sans-serif', maxChars: 13 };
  return { font: '800 9.5px Quicksand, sans-serif', maxChars: 11 };
};

const truncateLabel = (name: string, maxChars: number): string => {
  const trimmed = name.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars - 1)}…`;
};

export const StudentWheelModal: React.FC<StudentWheelModalProps> = ({
  presentStudents,
  className,
  onClose,
}) => {
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [chosenStudent, setChosenStudent] = useState<Student | null>(null);
  const [rotationAngle, setRotationAngle] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spinTimeoutRef = useRef<number | null>(null);

  const wheelStudents = presentStudents.filter((s) => !excludedIds.includes(s.id));

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 15;

    ctx.clearRect(0, 0, width, height);

    if (wheelStudents.length === 0) return;

    const { font, maxChars } = getLabelStyle(wheelStudents.length);

    if (wheelStudents.length === 1) {
      const student = wheelStudents[0];
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = PRESET_COLORS[0];
      ctx.fill();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = font;
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 4;
      ctx.fillText(truncateLabel(student.name, maxChars), radius - 20, 5);
      ctx.restore();
    } else {
      const sliceAngle = (2 * Math.PI) / wheelStudents.length;

      wheelStudents.forEach((student, index) => {
        const startAngle = index * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Draw Slice
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = getSliceColor(index, wheelStudents.length);
        ctx.fill();
        ctx.lineWidth = wheelStudents.length > 20 ? 1.5 : 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Draw Student Name
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = font;
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 4;
        ctx.fillText(truncateLabel(student.name, maxChars), radius - 18, 4);
        ctx.restore();
      });
    }

    // Draw Outer Rim
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#4338CA';
    ctx.stroke();

    // Draw Center Peg
    ctx.beginPath();
    ctx.arc(centerX, centerY, 28, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#10B981';
    ctx.stroke();

    ctx.fillStyle = '#4338CA';
    ctx.font = '800 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎯', centerX, centerY + 1);
  };

  useEffect(() => {
    drawWheel();
  }, [wheelStudents.map((s) => `${s.id}:${s.name}`).join('|')]);

  const spinWheel = () => {
    if (spinning || wheelStudents.length === 0) return;

    setSpinning(true);
    setChosenStudent(null);

    const winnerIndex = Math.floor(Math.random() * wheelStudents.length);
    const winner = wheelStudents[winnerIndex];

    const sliceDeg = 360 / wheelStudents.length;
    const targetSliceCenterDeg = winnerIndex * sliceDeg + sliceDeg / 2;
    const normalizedFinal = (((270 - targetSliceCenterDeg) % 360) + 360) % 360;
    const currentMod = ((rotationAngle % 360) + 360) % 360;
    const delta = (normalizedFinal - currentMod + 360) % 360;
    const fullSpins = (5 + Math.floor(Math.random() * 4)) * 360;

    setRotationAngle(rotationAngle + fullSpins + delta);

    spinTimeoutRef.current = window.setTimeout(() => {
      spinTimeoutRef.current = null;
      setSpinning(false);
      setChosenStudent(winner);

      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.55 },
        colors: ['#10B981', '#6366F1', '#F59E0B', '#FBBF24', '#06B6D4'],
      });
    }, 4500);
  };

  const handleExcludeStudent = (studentId: string) => {
    setExcludedIds((prev) => (prev.includes(studentId) ? prev : [...prev, studentId]));
  };

  const handleResetAll = () => {
    if (spinning) return;
    setExcludedIds([]);
    setChosenStudent(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/60 backdrop-blur-md p-4 selection:bg-amber-400">
      <div className="w-full max-w-lg bg-[#F6F2FF] border-2 border-indigo-100 rounded-3xl p-6 card-shadow relative overflow-hidden flex flex-col items-center">
        {/* Background Accents */}
        <div className="absolute -top-10 -right-10 w-36 h-36 bg-emerald-200/40 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-indigo-200/40 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="w-full flex items-center justify-between pb-4 mb-2 border-b-2 border-indigo-100 relative gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Dices className="w-7 h-7 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-extrabold text-indigo-950 font-display leading-tight truncate">
                Student Picker Wheel
              </h2>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                  {wheelStudents.length} Attending
                </span>
                <span className="text-[11px] font-bold text-indigo-400 truncate">
                  {className}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {excludedIds.length > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                disabled={spinning}
                className="px-2.5 py-2 bg-white hover:bg-indigo-50 disabled:opacity-50 text-indigo-700 border-2 border-indigo-100 rounded-2xl text-xs font-extrabold flex items-center gap-1 transition-colors cursor-pointer"
                title="Bring all attending students back onto the wheel"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset All ({presentStudents.length})</span>
                <span className="sm:hidden">Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-indigo-400 hover:text-rose-600 rounded-2xl hover:bg-indigo-50 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Empty State */}
        {presentStudents.length === 0 ? (
          <div className="w-full py-12 px-6 text-center bg-white border-2 border-indigo-100 rounded-3xl my-3 shadow-sm">
            <div className="text-4xl mb-3">🙋‍♂️</div>
            <h3 className="text-lg font-extrabold text-indigo-950 mb-1.5">
              No Attending Students Yet
            </h3>
            <p className="text-sm font-semibold text-indigo-600 leading-relaxed">
              Mark attending students as present first using <strong>+ ADD STUDENT</strong>, then spin this wheel to pick one randomly!
            </p>
          </div>
        ) : wheelStudents.length === 0 ? (
          <div className="w-full py-10 px-6 text-center bg-white border-2 border-indigo-100 rounded-3xl my-3 shadow-sm space-y-4">
            <div className="text-4xl">✅</div>
            <h3 className="text-lg font-extrabold text-indigo-950">
              All Attending Students Removed
            </h3>
            <button
              type="button"
              onClick={handleResetAll}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm rounded-2xl inline-flex items-center gap-1.5 transition-all tactile-btn cursor-pointer shadow-md"
            >
              <RefreshCw className="w-4 h-4" /> Reset All ({presentStudents.length})
            </button>
          </div>
        ) : (
          /* SPIN WHEEL VIEW */
          <div className="w-full flex flex-col items-center justify-center my-2 relative">
            {/* Pointer Indicator at Top */}
            <div className="relative mb-[-12px] z-10">
              <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-emerald-500 filter drop-shadow-md" />
            </div>

            {/* Canvas Wheel */}
            <div className="relative p-2 bg-white rounded-full border-4 border-indigo-200 shadow-xl overflow-hidden">
              <canvas
                ref={canvasRef}
                width={320}
                height={320}
                className="transition-transform duration-[4500ms] ease-out rounded-full"
                style={{ transform: `rotate(${rotationAngle}deg)` }}
              />
            </div>

            {/* Winner Announcement Banner */}
            {chosenStudent && (
              <div className="mt-4 p-3.5 bg-emerald-500 border-2 border-emerald-600 rounded-2xl text-center shadow-lg w-full text-white">
                <p className="text-xs uppercase font-black tracking-widest flex items-center justify-center gap-1 text-emerald-50">
                  <Sparkles className="w-4 h-4 text-amber-300" /> CHOSEN STUDENT! <Sparkles className="w-4 h-4 text-amber-300" />
                </p>

                <div className="flex items-center justify-center gap-3 mt-2">
                  {chosenStudent.avatar_url ? (
                    <img
                      src={chosenStudent.avatar_url}
                      alt={chosenStudent.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white text-emerald-600 border-2 border-emerald-200 flex items-center justify-center font-black text-xl shadow-sm shrink-0">
                      {chosenStudent.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <h3 className="text-2xl font-black tracking-tight truncate">
                    {chosenStudent.name}
                  </h3>
                </div>

                {wheelStudents.length > 1 && !excludedIds.includes(chosenStudent.id) && (
                  <button
                    type="button"
                    onClick={() => handleExcludeStudent(chosenStudent.id)}
                    className="mt-3 px-3.5 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Remove from next spin
                  </button>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="w-full flex gap-3 mt-4">
              <button
                type="button"
                onClick={spinWheel}
                disabled={spinning}
                className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-black text-base rounded-2xl shadow-lg shadow-emerald-500/30 transition-all tactile-btn cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
                <span>{spinning ? 'Spinning...' : 'SPIN STUDENT WHEEL!'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
