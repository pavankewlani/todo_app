export default function Modal({ children, onClose }) {
    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
            style={{
                background: "rgba(0,0,0,0.5)",
                zIndex: 999
            }}
        >
            <div
                className="bg-white rounded-4 shadow p-4"
                style={{
                    width: "500px",
                    maxHeight: "90vh",
                    overflowY: "auto",
                    position: "relative"
                }}
            >
                {/* CLOSE BUTTON */}
                <button
                    className="btn btn-sm btn-danger"
                    style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px"
                    }}
                    onClick={onClose}
                >
                    ✖
                </button>

                {children}
            </div>
        </div>
    );
}