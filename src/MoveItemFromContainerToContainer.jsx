import { useState } from "react";
import { ApplicationHeader } from "./ApplicationHeader.jsx";
import ScanFormText from "./ScanFormText.jsx";
import ShowModal from "./ShowModal";
import { InlineMessage } from "./InlineMessage.jsx";
import { api } from "./api.jsx";
import apiGetMessage from './apiGetMessage.jsx'
import { Form } from "./Form.jsx";

const MOVE_MODE_SINGLE = 0
const MOVE_MODE_ALL_PRODUCT = 1
const MOVE_MODE_ALL_CONTAINER = 2
const MOVE_CLEAR_CONTAINER = 3

function ChangeModeButton({ text, currentMode, targetMode, setMode, setMessage }) {
    function changeMode() {
        if (currentMode != targetMode) {
            setMessage({ message: `Changed mode to '${text}'`, type: 'success' })
            setMode(targetMode)
        }
    }

    return <button className="btn m-1 btn-secondary d-flex justify-content-between" data-bs-dismiss="modal" onClick={e => changeMode()}>
        {text}
        {
            (currentMode == targetMode) ?
                (<span class="badge rounded-pill bg-dark">
                    Active
                    <span class="visually-hidden">unread messages</span>
                </span>)
                :
                (<div></div>)
        }

    </button>
}


function ScanSourceContainer({ setFormData, setMessage, advanceStage }) {

    function onSubmitContainer({ container }) {
        setFormData({ sourceContainer: container })
        advanceStage()
    }

    return <Form submitCallback={onSubmitContainer} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan source container id
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

function ScanProduct({ setFormData, formData, setMessage, advanceStage }) {
    function checkHasProduct({ product }) {
        api.post(`stow-get-product/`, {
            product_code: product,
            container: formData.sourceContainer,
        }).
            then(response => {
                product = response.data.product
                setFormData({ ...formData, product: response.data.product })
                advanceStage()
            })
            .catch(e => {
                setMessage({ message: e.toString(), type: 'error' })
            })
    }

    return <Form submitCallback={checkHasProduct} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan product from source container
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'product'} maxLength={13}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}


function ScanProductDestinationContainer({ setFormData, setMessage, formData, moveMode, advanceStage }) {

    function doMoveToContainer({ destinationContainer }) {
        const count = (moveMode == MOVE_MODE_ALL_PRODUCT) ? formData.product.count : 1
        api.post('stow-item/', {
            container: formData.sourceContainer,
            products: [{ id: formData.product.id, count }],
            target_bin: destinationContainer
        })
            .then(response => {
                setMessage({ message: `Moved ${formData.product.id}x${count} to ${destinationContainer}`, type: 'success' })
                setFormData({});
                advanceStage();
            })
            .catch(e => setMessage({ message: apiGetMessage(e), type: 'danger' }))
    }

    return <Form submitCallback={doMoveToContainer} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan destination container id
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'destinationContainer'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}


function ScanDestinationContainer({ setFormData, setMessage, formData, moveMode, advanceStage }) {

    function doMoveToContainer({ destinationContainer }) {
        api.post('get-container-products/', {
            container: formData.sourceContainer
        })
            .then(async v => {

                await api.post('stow-item/', {
                    container: formData.sourceContainer,
                    products: v.data.products.map(p => { return { id: p.id, count: p.count } }),
                    target_bin: destinationContainer
                })
                setMessage({ message: `Moved products from ${formData.sourceContainer} to ${destinationContainer}`, type: 'success' })
                setFormData({});
                advanceStage();
            })
            .catch(e => setMessage({ message: apiGetMessage(e), type: 'danger' }))
    }

    return <Form submitCallback={doMoveToContainer} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan destination container id
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'destinationContainer'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

const FullContainerStages = [
    ScanSourceContainer,
    ScanDestinationContainer
]

const ProductSingleStages = [
    ScanSourceContainer,
    ScanProduct,
    ScanProductDestinationContainer
]

function ScanClearContainer({ setMessage }) {
    function onSubmitContainer({ container }) {
        api.post('clear-container/', {
            container
        })
            .then(() => setMessage({ message: 'Cleared container!', type: 'success' }))
    }

    return <Form submitCallback={onSubmitContainer} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan container to clear
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

const RemoveProductMode = [
    ScanClearContainer,
]

const StagesByMode = [
    ProductSingleStages,
    ProductSingleStages,
    FullContainerStages,
    RemoveProductMode
]


export default function MoveItemFromContainerToContainer({ user }) {

    const [formData, setFormData] = useState({})
    const [stage, setStage] = useState(0)
    const [mode, setMode] = useState(MOVE_MODE_SINGLE)
    const [message, setMessage] = useState({})
    const Stages = StagesByMode[mode]

    const Component = Stages[stage]
    const advanceStage = () => setStage((stage + 1) % Stages.length)

    return <div>
        <ApplicationHeader displayOptionsMenu={true} header={'Move product to container'} user={user} operationStatus={message.type || 'primary'}>
            <button className="btn dropdown-item" data-bs-toggle="modal" data-bs-target="#show-mode-change">Change moving mode</button>
        </ApplicationHeader>
        <InlineMessage message={message.message} type={message.type} setMessage={setMessage} />
        <Component setFormData={setFormData} formData={formData} setMessage={setMessage} moveMode={mode} advanceStage={advanceStage} />

        <ShowModal buttons={[<button className="btn btn-dark" data-bs-dismiss="modal">Cancel</button>]} id={'show-mode-change'} title={'Change moving mode'}>
            <div className="d-flex flex-column">
                <ChangeModeButton currentMode={mode} setMessage={setMessage} targetMode={MOVE_MODE_SINGLE} setMode={setMode} text={'Single move mode'} />
                <ChangeModeButton currentMode={mode} setMessage={setMessage} targetMode={MOVE_MODE_ALL_PRODUCT} setMode={setMode} text={'Full product move mode'} />
                <ChangeModeButton currentMode={mode} setMessage={setMessage} targetMode={MOVE_MODE_ALL_CONTAINER} setMode={setMode} text={'Full container move mode'} />

                <ChangeModeButton currentMode={mode} setMessage={setMessage} targetMode={MOVE_CLEAR_CONTAINER} setMode={setMode} text={'Clear container mode'} />
            </div>
        </ShowModal>

    </div>
}
