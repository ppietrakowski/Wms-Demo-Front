import * as ReactRouter from 'react-router-dom'
import { ApplicationHeader } from './ApplicationHeader.jsx';
import { InlineMessage } from './InlineMessage.jsx';
import { Form } from './Form.jsx';
import { api } from './api.jsx';
import React, { useEffect } from 'react';
import { useState } from 'react';
import ScanFormText from './ScanFormText.jsx';
import ShowModal from './ShowModal.jsx';
import { ActiveContainerAddOn } from './ActiveContainerAddOn.jsx';

const RS_SCAN_SHIP_ID = 0
const RS_SCAN_ITEM_ID = 1
const RS_SCAN_TOTE_ID = 2
const RS_SCAN_PROBLEM_CODE = 3
const RS_DISPLAY_PROBLEM_SCREEN = 4

const PSR_DAMAGED = 0
const PSR_DAMAGED_CODE = 1
const PSR_OVERFLOW = 2
const PSR_OTHER = 3


function ReceiveScanID({ user, setStage, setFormData, setMessage }) {
    async function submit({ shipId }) {
        try {
            const response = await api.post('get_receive_products/', { 'ship_id': shipId })
            const { products, message, type } = response.data

            setFormData({
                products: products,
                shipId: shipId,
                itemId: ''
            })

            setMessage({ message: message, type: 'success' })
            setStage(RS_SCAN_ITEM_ID)
        }
        catch (e) {
            setMessage({ message: `${e.response?.data.message}`, type: 'danger' })
        }
    }

    return <div className='mx-auto d-flex flex-column h-100 fs-4 mx-auto scan-wrap position-fixed translate-middle top-50 start-50'>
        <Form submitCallback={submit} className={'align-self-center w-100 flex-grow-1 my-wrap'}>
            <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                Scan shipment id
            </label>
            <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'shipId'} maxLength={12}
                defaultValue={''} autoComplete={'off'} autoFocus={true} />
        </Form>
    </div>
}

function ReceiveItemID({ user, setStage, formData, setFormData, setMessage }) {
    async function submit({ itemId }) {
        api.get(`get-product/${itemId}/`).then(p => {
            const index = formData.products.findIndex(v => v.code == p.data.product['id'])
            if (index == -1) {
                setFormData({ psrReason: PSR_OVERFLOW, ...formData })
                setStage(RS_SCAN_PROBLEM_CODE)
                setMessage({ message: 'Overflow detected', type: 'danger' })
            }
            else {
                if (formData.products[index].current_count <= 0) {
                    setMessage({ message: 'No such item', type: 'danger' })
                }
                else {

                    if (formData.products[index].damaged) {
                        setMessage({ message: 'Damaged product !', 'type': 'warning' })
                    }
                    setFormData({ productDamaged: formData.products[index].damaged, itemId: p.data.product['id'], shipId: formData.shipId, products: formData.products })
                    setStage(RS_SCAN_TOTE_ID)
                }
            }
        }).catch(e => console.log(e))
    }

    return <div className='w-100 h-100 fs-4'>
        <Form names={["itemId"]} submitCallback={submit} className={'align-self-center mx-auto scan-wrap position-fixed translate-middle top-50 start-50'}>
            <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100">
                Scan item id
            </label>
            <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'itemId'} maxLength={13}
                defaultValue={''} autoComplete={'off'} autoFocus={true} />
        </Form>
        <button className='btn fs-4 btn-secondary disable-borders-left-right-smallscreen border-bottom-0 text-white fw-semibold rounded-0 position-fixed mx-auto scan-wrap bottom-0 start-50 translate-middle-x'
            onClick={e => setStage(RS_SCAN_SHIP_ID)}
        >Finish receiving</button>
    </div>
}


function ReceiveScanToteID({ user, setStage, formData, setFormData, setMessage }) {

    let label = 'sellable'

    if (formData.productDamaged) {
        label = 'damage'
    }
    async function submit({ toteId }) {

        if (!toteId.startsWith('ts')) {
            setMessage({ 'message': 'Invalid container, please scan tote ID with \'ts\' code', 'type': 'danger' })
            return;
        }

        if (toteId.startsWith('tsDMG')) {
            setMessage({ 'message': `Invalid container, please scan ${label} tote ID`, 'type': 'danger' })
            return;
        }

        let index = formData.products.findIndex(v => v.code == formData.itemId)
        const testHasSameFlagsResponse = await api.post('has_container_same_damage_flag_as_next_product', {
            'tote_id': toteId,
            'damaged': formData.productDamaged
        })

        if (!testHasSameFlagsResponse.data) {
            setMessage({ 'message': `Invalid container. Use empty or ${label} container !`, 'type': 'danger' })
            return;
        }

        api.post(`stow-item/`, {
            'products': [{ id: formData.itemId, count: 1 }],
            'target_bin': toteId,
            'container': formData.shipId
        })
            .then(response => {
                if (response.status == 200 || response.status == 201) {
                    formData.products[index].current_count -= 1
                    if (formData.products[index].current_count <= 0) {
                        formData.products.splice(index, 1)
                    }

                    setFormData({ shipId: formData.shipId, products: formData.products, itemId: '' })
                    setMessage({ message: `Inserted product \'${formData.itemId}\' to '${toteId}'`, type: 'success' })
                    setStage(RS_SCAN_ITEM_ID)
                }
            })
            .catch(e => {
                console.log(e.response.data)
            })

    }


    return <Form submitCallback={submit} className={'align-self-center mx-auto m-1 scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'item-id'} className="form-label text-center fw-bold w-100 fs-4">
            Scan {label} tote id
        </label>
        <input id={'item-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'toteId'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}


export function ReceiveScanProblemId({ setStage, setFormData, formData, setMessage }) {
    async function submit({ psrId }) {
        try {
            await api.put('receive/ps-raise', {
                reason: formData.psrReason,
                ship_id: formData.shipId,
                psr_id: psrId,
            })
            setMessage({ message: e.response?.data.message, 'type': 'error' })
        } catch (e) {
            setMessage({ message: e.response?.data.message, 'type': 'error' })
        }

        setFormData({ ...formData, itemId: '' })
        setMessage({ message: `Send product ${psrId} to Problem Solve`, type: 'success' })
        setStage(RS_SCAN_ITEM_ID)
    }

    return <div className='w-100 h-100 fs-4'>
        <Form names={["itemId"]} submitCallback={submit} className={'align-self-center mx-auto scan-wrap position-fixed translate-middle top-50 start-50'}>
            <label htmlFor={'psr-id'} className="form-label text-center fw-bold w-100">
                Scan PSR code
            </label>
            <input id={'psr-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'psrId'} maxLength={12}
                defaultValue={''} autoComplete={'off'} autoFocus={true} />
        </Form>
        <button className='btn fs-4 btn-secondary text-white border-bottom-0 fw-semibold rounded-0 position-fixed mx-auto scan-wrap bottom-0 start-50 translate-middle-x'
            onClick={e => setStage(RS_SCAN_ITEM_ID)}
        >Cancel</button>
    </div>
}

export function Receive({ user }) {

    let [stage, setStage] = useState(0)
    let [formData, setFormData] = useState({ itemId: '', products: [], shipId: '' })
    let [message, setMessage] = useState({ type: 'danger' })
    function submitPSRReason(reason) {
        setFormData({ psrReason: reason, ...formData })
        setStage(RS_SCAN_PROBLEM_CODE)
    }
    const StagesWithProblemSolveButton = [RS_SCAN_ITEM_ID, RS_SCAN_TOTE_ID]

    const header = ['Receive']

    if (formData.shipId) {
        header.push(formData.shipId)
    }

    return <div className='d-flex flex-column vh-100'>
        <ApplicationHeader user={user} header={header.join('-')} operationStatus='primary' displayOptionsMenu={true}>
            {
                (StagesWithProblemSolveButton.some(v => v == stage)) ?
                    <button className='dropdown-item fs-6' data-bs-toggle="modal" data-bs-target="#raise-error">Report problem</button> :
                    <></>
            }
        </ApplicationHeader>
        {message.message && <InlineMessage message={message.message} type={message.type} setMessage={setMessage} />}
        {(stage == RS_SCAN_SHIP_ID) && <ReceiveScanID setMessage={setMessage} formData={formData} setFormData={setFormData} user={user} setStage={setStage} />}
        {(stage == RS_SCAN_ITEM_ID) && <ReceiveItemID setMessage={setMessage} formData={formData} setFormData={setFormData} user={user} setStage={setStage} />}
        {(stage == RS_SCAN_TOTE_ID) && <ReceiveScanToteID setMessage={setMessage} formData={formData} setFormData={setFormData} user={user} setStage={setStage} />}
        {(stage == RS_SCAN_PROBLEM_CODE) && <ReceiveScanProblemId setMessage={setMessage} formData={formData} setFormData={setFormData} user={user} setStage={setStage} />}
        <ShowModal id={'raise-error'} title={'Select problem reason'} buttons={
            [
                <button type="button" className="btn btn-dark m-1" data-bs-dismiss="modal">Cancel</button>
            ]}>
            <div className="d-flex flex-column">
                <button type="button" className="btn btn-secondary fw-semibold app-border-secondary m-1" onClick={e => submitPSRReason(PSR_DAMAGED)} data-bs-dismiss="modal">Damaged</button>
                <button type="button" className="btn btn-secondary fw-semibold app-border-secondary m-1" onClick={e => submitPSRReason(PSR_DAMAGED_CODE)} data-bs-dismiss="modal">Unreadable code</button>
                <button type="button" className="btn btn-secondary fw-semibold app-border-secondary m-1" onClick={e => submitPSRReason(PSR_OTHER)} data-bs-dismiss="modal">Other</button>
            </div>
        </ShowModal>
    </div>
}
