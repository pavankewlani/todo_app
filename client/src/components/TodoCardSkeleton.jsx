export default function TodoCardSkeleton({ count = 4 }) {
    return (
        <div className="row">
            {[...Array(count)].map((_, i) => (
                <div className="col-md-6 mb-3" key={i}>
                    <div className="card p-3 shadow-sm">

                        <div className="skeleton title mb-2"></div>

                        <div className="d-flex justify-content-between align-items-center">
                            <div className="skeleton badge"></div>
                            <div className="skeleton-btn"></div>
                        </div>

                    </div>
                </div>
            ))}
        </div>
    );
}