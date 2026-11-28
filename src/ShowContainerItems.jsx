import { useEffect, useRef, useState } from "react";
import { ApplicationHeader } from "./ApplicationHeader.jsx";
import ScanFormText from "./ScanFormText.jsx";
import { api } from "./api.jsx";
import { InlineMessage } from "./InlineMessage.jsx";
import { Form } from "./Form.jsx";
import { ActiveContainerAddOn } from "./ActiveContainerAddOn.jsx";

function ScanContainer({ setMessage, formData, setFormData, setStage }) {

    function onSubmit({ container }) {
        api.post('get-container-products/', {
            container: container
        })
            .then(response => {
                if (response.data.message) {
                    setMessage({ message: response.data.message, type: response.data.type })
                } else {
                    setMessage({})
                }
                setFormData({ container, products: response.data.products, totalCount: response.data.total_count })
                setStage(1)
            })
    }

    return <Form submitCallback={onSubmit} className={'scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
            Scan container
        </label>
        <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

function ShowContainerContent({ setMessage, formData, setFormData }) {
    function onSubmit({ container }) {
        api.post('get-container-products/', {
            container: container
        })
            .then(response => {
                if (response.data.message) {
                    setMessage({ message: response.data.message, type: response.data.type })
                } else {
                    setMessage({})
                }

                setFormData({ products: response.data.products, totalCount: response.data.total_count, container })
            })
            .catch(error => {
            })
    }

    const { products } = formData

    return < div className="d-flex flex-column mh-100" style={{ minHeight: 0 }
    }>
        <div className="w-100 d-flex flex-column pb-3 flex-shrink-0 bg-body-tertiary">
            <Form submitCallback={onSubmit} className={'align-self-center w-100 flex-grow-1 scanwrap'}>
                <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                    Scan container
                </label>
                <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
                    defaultValue={''} autoComplete={'off'} autoFocus={true} />
            </Form>
        </div>
        <div className="table-responsive m-2 flex-grow-1" style={{ minHeight: 0, maxHeight: '70vh' }}>
            <table className="table table-striped">
                <thead className="sticky-top">
                    <tr>
                        <th scope="col">Index</th>
                        <th scope="col">Name</th>
                        <th scope="col">Base ID</th>
                        <th scope="col">Count</th>
                        <th scope="col">Damaged?</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((v, i) => <tr>
                        <td>{i + 1}</td>
                        <td>{v.name}</td>
                        <td>{v.id}</td>
                        <td>{v.count}</td>
                        <td>{v.damaged ? 'true' : 'false'}</td>
                    </tr>)}
                </tbody>
            </table>
        </div>
    </div >


    return <div className="mvh-100 vw-100 d-flex flex-column" >
        <div className="w-100 d-flex flex-column p-2 ps-4 pe-4 flex-shrink-0 bg-body-tertiary">
            <Form submitCallback={onSubmit} className={'flex-grow-1 scan-wrap'}>
                <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                    Scan container
                </label>
                <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
                    defaultValue={''} autoComplete={'off'} autoFocus={true} />
            </Form>
        </div>

        <div className="table-responsive m-1" style={{ maxHeight: '80vw', overflowY: 'auto' }}>
            <table className="table table-striped">

            </table>
        </div>

        <div className="w-100 d-flex flex-column justify-content-center mt-3 border-top border-2 ">
            <div className="text-center">Total products: {Number(formData.totalCount || 0)}</div>
        </div>
    </div>
}

const Stages = [
    ScanContainer,
    ShowContainerContent
]

export default function ShowContainerItems({ user }) {

    const [formData, setFormData] = useState({})
    const [stage, setStage] = useState(0)
    const [inlineMessage, setInlineMessage] = useState({})

    const Component = Stages[stage] || 'div'

    return <div className="vw-100 vh-100">
        <ApplicationHeader header={'Show container items'} operationStatus={'primary'} user={user} displayOptionsMenu={true}>
        </ApplicationHeader>
        {!!inlineMessage.message && <InlineMessage message={inlineMessage.message} type={inlineMessage.type} setMessage={setInlineMessage} />}
        <ActiveContainerAddOn container={formData.container} />
        <Component setFormData={setFormData} setMessage={setInlineMessage} formData={formData} setStage={setStage} />
    </div>
}