import React, { useState } from "react";
import { ApplicationHeader } from "./ApplicationHeader.jsx";
import { api } from "./api.jsx";
import { InlineMessage } from "./InlineMessage.jsx";
import { Form } from "./Form.jsx";
import ScanContainersFullscreen from "./ScanContainerFullScreenComponent.jsx";

function MVDScanContainers({ setMessage, onScannedAllContainers }) {
    return <ScanContainersFullscreen onScannedAllContainers={onScannedAllContainers} onValidCodeScanned={() => setMessage({})} onInvalidCodeScanned={() => setMessage({ message: 'Invalid container code', type: 'error' })} />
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
        {message.message && <InlineMessage message={message.message} type={message.type} setMessage={setMessage} />}
        <Component message={message} setMessage={setMessage} setFormData={setFormData} formData={formData} setStage={setStage}
            onScannedAllContainers={containers => { setFormData({ ...formData, containers }); setStage(1); }} />
    </div>
}