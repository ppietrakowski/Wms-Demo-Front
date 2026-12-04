
export default function ShowModal({ title, children, buttons, id }) {
    return <div className="modal fade" id={id} data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="staticBackdropLabel" aria-hidden="true">
        <div className="modal-dialog  modal-dialog-centered">
            <div className="modal-content">
                <div className="modal-header">
                    <h5 className="modal-title" id="staticBackdropLabel">{title}</h5>
                </div>
                <div className="modal-body">
                    {children}

                </div>
                <div className="modal-footer d-flex justify-content-center">
                    {buttons}
                </div>
            </div>
        </div>
    </div>
}