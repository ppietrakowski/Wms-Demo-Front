import { useState } from "react"
import { Form } from "./Form"


export default function ScanContainersFullscreen({ onScannedAllContainers, onInvalidCodeScanned, onValidCodeScanned }) {
    const [containers, setContainers] = useState([])

    function submit({ container }) {
        if (container.startsWith('ts') || container.startsWith('cs')) {
            if (!containers.some(c => c == container)) {
                setContainers(containers.concat([container]))
            }

            onValidCodeScanned && onValidCodeScanned(container)
        } else {
            onInvalidCodeScanned && onInvalidCodeScanned(container)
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
