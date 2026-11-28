import React, { useState } from "react";
import { ApplicationHeader } from "./ApplicationHeader.jsx";
import { api } from "./api.jsx";
import { InlineMessage } from "./InlineMessage.jsx";
import { Form } from "./Form.jsx";

function MVDScanContainers({ formData, setStage, setFormData, setMessage, message, onScannedAllContainers }) {
    const [containers, setContainers] = useState([])

    function submit({ container }) {
        if (container.startsWith('ts') || container.startsWith('cs')) {
            if (!containers.some(c => c == container)) {
                setContainers(containers.concat([container]))
            }

            setMessage({})
        } else {
            setMessage({ message: 'Scanned invalid code !', type: 'danger' })
        }
    }

    if (containers.length == 0) {
        return <Form submitCallback={submit} className={'scan-wrap position-fixed translate-middle top-50 start-50'}>
            <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                Scan container
            </label>
            <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
                defaultValue={''} autoComplete={'off'} autoFocus={true} />
        </Form>
    }

    return <div className="d-flex flex-column h-100 flex-grow-1" style={{ minHeight: 0 }}>
        <div className="table-responsive m-1 flex-grow-1" style={{ minHeight: 0 }}>
            <table className="table table-striped">
                <thead className="sticky-top">
                    <tr>
                        <th scope="col">Index</th>
                        <th scope="col">Name</th>
                    </tr>
                </thead>
                <tbody>
                    {containers.map((v, i) => <tr>
                        <td>{i + 1}</td>
                        <td>{v}</td>
                    </tr>)
                    }
                </tbody>
            </table>

        </div>
        <div className="w-100 d-flex flex-column p-2 ps-4 pe-4 flex-shrink-0 bg-body-tertiary">
            <Form submitCallback={submit} className={'align-self-center w-100 flex-grow-1 my-wrap'}>
                <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                    Scan container
                </label>
                <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
                    defaultValue={''} autoComplete={'off'} autoFocus={true} />
            </Form>
            <button className="btn btn-primary position-relative text-center fs-4 w-100" onClick={() => onScannedAllContainers(containers)}>Scanned all containers</button>
        </div>
    </div>
}

function ScanDropzone({ setStage, formData, setMessage }) {
    async function submit({ dropzone }) {
        await api.post('move-dropzone/', {
            'containers': formData.containers,
            'dropzone': dropzone
        })

        setStage(0)
        setMessage({ message: `Moved containers to ${dropzone}`, type: 'success' })
    }

    return <Form submitCallback={submit} className={'scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
            Scan dropzone
        </label>
        <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'dropzone'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

const Stages = [
    MVDScanContainers,
    ScanDropzone
]

export function MoveToDropzone({ user }) {
    const [stage, setStage] = useState(0)
    const [formData, setFormData] = useState({})
    const [message, setMessage] = useState({ type: '' })
    const Component = Stages[stage]

    return <div className="d-flex flex-column vh-100 fs-4" style={{ maxHeight: '100vh' }}>
        <ApplicationHeader header="Move to dropzone" user={user} displayOptionsMenu={true} operationStatus="primary">
        </ApplicationHeader>
        {message.message && <InlineMessage message={message.message} type={message.type} />}
        <Component message={message} setMessage={setMessage} setFormData={setFormData} formData={formData} setStage={setStage}
            onScannedAllContainers={containers => { setFormData({ ...formData, containers }); setStage(1); }} />
    </div>
}