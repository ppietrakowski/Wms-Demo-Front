import { useState } from "react"
import { Form } from "./Form"
import { BUTTON_PRIMARY_CLASS, SCAN_FIELD_SIZE_AND_LOOK, SCAN_FIELD_SIZE_AND_LOOK_LABEL } from "./ConstClasses"
import SingleTargetForm from "./SingleTargetForm"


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
        return <SingleTargetForm name={'container'} submit={submit} classes={'scan-wrap position-fixed translate-middle top-50 start-50'}>
            Scan container
        </SingleTargetForm>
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
                    {containers.map((v, i) => <tr key={v}>
                        <td>{i + 1}</td>
                        <td>{v}</td>
                    </tr>)
                    }
                </tbody>
            </table>

        </div>
        <div className="w-100 d-flex flex-column p-2 ps-4 pe-4 flex-shrink-0 bg-body-tertiary">
            <SingleTargetForm name={'container'} submit={submit} classes={'align-self-center w-100 flex-grow-1 my-wrap'}>
                Scan container
            </SingleTargetForm>
            <button className={`${BUTTON_PRIMARY_CLASS} position-relative text-center fs-4 w-100`} onClick={() => onScannedAllContainers(containers)}>Scanned all containers</button>
        </div>
    </div>
}
