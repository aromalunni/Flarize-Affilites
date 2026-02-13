// Loading Components
// Reusable loading states for all pages

export function LoadingSpinner({ size = 'md', color = 'orange' }: { size?: 'sm' | 'md' | 'lg', color?: string }) {
    const sizeClasses = {
        sm: 'h-5 w-5 border-2',
        md: 'h-10 w-10 border-2',
        lg: 'h-16 w-16 border-4'
    };

    const colorClass = color === 'orange' ? 'border-[#EFAC35]' : `border-${color}-500`;

    return (
        <div className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClass} border-t-transparent`}></div>
    );
}

export function LoadingPage({ message = 'Loading...' }: { message?: string }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-gray-600 font-medium">{message}</p>
            </div>
        </div>
    );
}

export function LoadingSkeleton({ className = '', count = 1 }: { className?: string, count?: number }) {
    return (
        <>
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
            ))}
        </>
    );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number, cols?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, rowIdx) => (
                <div key={rowIdx} className="flex gap-4">
                    {Array.from({ length: cols }).map((_, colIdx) => (
                        <LoadingSkeleton key={colIdx} className="h-12 flex-1" />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function CardSkeleton() {
    return (
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
    );
}

export function StatCardSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 animate-pulse">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    </div>
                    <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
            ))}
        </div>
    );
}

export function ButtonLoader() {
    return (
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    );
}

// Error States
export function ErrorState({ message = 'Something went wrong', onRetry }: { message?: string, onRetry?: () => void }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Error</h3>
                <p className="text-gray-600 mb-6">{message}</p>
                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="btn bg-[#EFAC35] text-white hover:bg-[#D99A2B] px-6 py-3 rounded-lg"
                    >
                        Try Again
                    </button>
                )}
            </div>
        </div>
    );
}

// Empty States
export function EmptyState({
    icon,
    title = 'No data',
    description = 'No items found',
    action
}: {
    icon?: React.ReactNode,
    title?: string,
    description?: string,
    action?: React.ReactNode
}) {
    return (
        <div className="text-center py-12">
            {icon && <div className="flex justify-center mb-4">{icon}</div>}
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-gray-600 mb-6">{description}</p>
            {action}
        </div>
    );
}
