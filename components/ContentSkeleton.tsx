
// components/ContentSkeleton.tsx
import React from 'react';

const SkeletonElement: React.FC<{ className?: string }> = ({ className }) => {
  return <div className={`shimmer rounded-md ${className}`}></div>;
};

const ContentSkeleton: React.FC = () => {
  return (
    <div className="card p-6 sm:p-8 lg:p-10 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-start mb-6 border-b border-slate-200 pb-6 gap-4">
        <div className="w-3/4">
          <SkeletonElement className="h-10" />
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <SkeletonElement className="h-10 w-24" />
          <SkeletonElement className="h-10 w-24" />
        </div>
      </div>

      {/* Media section */}
      <div className="mb-8 p-4 bg-slate-50 rounded-lg">
        <SkeletonElement className="h-8 w-1/4 mb-4" />
        <SkeletonElement className="h-64 w-full" />
      </div>

      {/* Main Content */}
      <div className="space-y-4">
        <SkeletonElement className="h-6 w-full" />
        <SkeletonElement className="h-6 w-5/6" />
        <SkeletonElement className="h-6 w-full" />
        <SkeletonElement className="h-6 w-3/4" />
        <SkeletonElement className="h-6 w-full" />
      </div>

       {/* Sources */}
       <div className="mt-8 pt-6 border-t border-slate-200">
        <SkeletonElement className="h-7 w-1/3 mb-4" />
        <div className="space-y-3">
          <SkeletonElement className="h-5 w-full" />
          <SkeletonElement className="h-5 w-5/6" />
        </div>
       </div>

    </div>
  );
};

export default ContentSkeleton;
