import { useState } from "react";
import { ApplicationHeader } from "./ApplicationHeader";
import ScanFormText from "./ScanFormText";
import { InlineMessage } from "./InlineMessage";
import { api } from "./api";
import isValidContainerType from "./ScanContainers";

const SCAN_CONTAINER = 0
const SCAN_PRODUCTS = 1

import { Form } from "./Form"

function ScanContainersFullscreen({ onScannedAllProducts }) {
    const [products, setProducts] = useState([])


    function increase(product) {
        const index = products.findIndex(v => v.product == product)
        products[index].count++
        setProducts(products.map(v => v))
    }

    function decrease(product) {
        const index = products.findIndex(v => v.product == product)
        products[index].count--

        if (products[index].count == 0) {
            products.splice(index, 1)
        }

        setProducts(products.map(v => v))
    }

    function submit({ product }) {
        api.get(`get-product/${product}/`).then(response => {

            const baseProductCode = response.data.product['id']
            const { name } = response.data.product
            const index = products.findIndex(v => v.product == baseProductCode)

            if (index === -1) {
                setProducts(products.concat([{ product: baseProductCode, count: 1, name }]))
            } else {
                increase(baseProductCode)
            }
        })
            .catch(e => console.error(e))

    }


    if (products.length == 0) {
        return <Form submitCallback={submit} className={'scan-wrap position-fixed translate-middle top-50 start-50'}>
            <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                Scan product
            </label>
            <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'product'} maxLength={13}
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
                        <th scope="col">Code</th>
                        <th scope="col">Count</th>
                        <th scope="col">Add</th>
                        <th scope="col">Remove</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((v, i) => (
                        <tr key={v.product}>
                            <td>{i + 1}</td>
                            <td>{v.name}</td>
                            <td>{v.product}</td>
                            <td>{v.count}</td>
                            <td className="fs-3">
                                <button className="btn btn-lg btn-success w-100 h-100" onClick={e => increase(v.product)}>+</button>
                            </td>
                            <td className="fs-3">
                                <button className="btn btn-lg btn-success w-100 h-100" onClick={e => decrease(v.product)}>-</button>
                            </td>
                        </tr>
                    )
                    )
                    }
                </tbody>
            </table>

        </div>
        <div className="w-100 d-flex flex-column p-2 ps-4 pe-4 flex-shrink-0 bg-body-tertiary">
            <Form submitCallback={submit} className={'align-self-center w-100 flex-grow-1 my-wrap'}>
                <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
                    Scan product
                </label>
                <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'product'} maxLength={13}
                    defaultValue={''} autoComplete={'off'} autoFocus={true} />
            </Form>
            <button className="btn btn-primary position-relative text-center fs-4 w-100" onClick={() => onScannedAllProducts(products)}>Scanned all products</button>
        </div>
    </div>
}


function ScanContainer({ setMessage, setFormData, setStage }) {
    function submit({ container }) {
        if (container.length < 12 || !isValidContainerType(container)) {
            setMessage({ message: 'Invalid code, Please scan container code type', type: 'error' })
        }
        else {
            setMessage({ message: `Selected container ${container}`, type: 'success' })
            setFormData({ container });
            setStage(SCAN_PRODUCTS);
        }
    }

    return <Form submitCallback={submit} className={'scan-wrap position-fixed translate-middle top-50 start-50'}>
        <label htmlFor={'ship-id'} className="form-label text-center fw-bold w-100">
            Scan container
        </label>
        <input id={'ship-id'} className={`form-control bg-body-secondary form-control-lg fs-3`} type={'text'} name={'container'} maxLength={12}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}

function ScanProducts({ formData, setFormData, setMessage, setStage }) {
    const [products, setProducts] = useState([])
    const [count, setCount] = useState(0)

    function submit(product) {
        api.get(`get-product/${product}/`).then(response => {

            const baseProductCode = response.data.product['id']
            const index = products.findIndex(v => v.product == baseProductCode)
            if (index == -1) {
                setProducts(products.concat([{ product: baseProductCode, count: 1 }]))
            } else {
                products[index].count += 1
                setProducts(products)
            }

            setCount(count + 1)
        })
    }


    function onScannedAllProducts() {
        api.put('add-items-container/', {
            container: formData.container,
            products: products
        })
            .then(response => {
                setMessage({ message: `Inserted ${count} items to ${formData.container}`, type: 'success' })
                setStage(SCAN_CONTAINER)
            })
    }

    return <ScanContainersFullscreen onScannedAllProducts={onScannedAllProducts} />
}

const States = [
    ScanContainer,
    ScanProducts
]

export default function CreateContainerItems({ user }) {
    const [message, setMessage] = useState({})
    const [stage, setStage] = useState(0)
    const [formData, setFormData] = useState(0)

    const Component = States[stage]

    return <div className="w-100 d-flex flex-column" style={{ height: '100dvh' }}>
        <ApplicationHeader header={'Create Container'} user={user} displayOptionsMenu={true} operationStatus={message.type || 'primary'}>
        </ApplicationHeader>
        {message.message && <InlineMessage message={message.message} type={message.type} setMessage={setMessage} />}

        <Component setMessage={setMessage} setStage={setStage} setFormData={setFormData} formData={formData} />
    </div>
}