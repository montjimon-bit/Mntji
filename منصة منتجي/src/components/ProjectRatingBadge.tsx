import React from 'react';
import {
  Star,
} from 'lucide-react';
import { ProjectRatingStats } from '../data/mockProjectRatings';

interface ProjectRatingBadgeProps {
  stats: ProjectRatingStats;
  onOpenRateModal?: () => void;
  variant?: 'card' | 'compact' | 'hero';
}

export const ProjectRatingBadge: React.FC<ProjectRatingBadgeProps> = ({
  stats,
  onOpenRateModal,
  variant = 'card',
}) => {
  const { averageRating, totalRatings, recommendationRate } = stats;

  // Render 5 stars based on rating
  const renderStars = (size: string = 'w-4 h-4') => {
    return (
      <div className="flex items-center gap-0.5" dir="ltr">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const isFull = averageRating >= starIndex;
          const isHalf = !isFull && averageRating >= starIndex - 0.5;
          return (
            <span key={starIndex} className="relative inline-block">
              <Star
                className={`${size} ${
                  isFull
                    ? 'fill-gold text-gold'
                    : isHalf
                    ? 'fill-gold text-gold'
                    : 'fill-ink-2 text-ink-2'
                }`}
              />
            </span>
          );
        })}
      </div>
    );
  };

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 bg-raised border border-line px-2.5 py-1 rounded-lg text-xs">
        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-gold text-gold" />
          <span className="font-semibold text-gold tabular-nums">{averageRating.toFixed(1)}</span>
        </div>
        <span className="text-gold text-xs font-medium">({totalRatings} تقييم)</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-ink-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="text-xl font-medium text-ink tabular-nums">{averageRating.toFixed(1)}</span>
        {renderStars('w-4 h-4')}
        <span>({totalRatings} تقييم مسجل)</span>
        {recommendationRate > 0 && <span>{recommendationRate}% يوصون بالاستثمار</span>}
      </div>
      {onOpenRateModal && (
        <button
          type="button"
          onClick={onOpenRateModal}
          className="text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer"
        >
          قيّم المشروع أو اقرأ الآراء
        </button>
      )}
    </div>
  );
};
