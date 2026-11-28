import { useState } from "react"

export class FormSubmitEvent {
    constructor(target) {
        this._target = target
        this._formData = new FormData(this._target)
    }

    getString(id) {
        return this._formData.get(id)?.toString() || ''
    }

    getNumber(id) {
        return Number(this.getString(id) || 0)
    }

    get target() {
        return this._target
    }
}


export function Form({ children, method, submitCallback, className, names }) {
    let formClasses = ['d-flex justify-content-center flex-column']

    if (className) {
        formClasses.push(className)
    }

    if (!submitCallback) {
        submitCallback = e => { }
    }

    function submitEvent(e) {
        const object = {}
        e.preventDefault()
        const formData = new FormData(e.target)

        if (!names) {
            if (Array.isArray(children)) {
                children.forEach(v => { !!v.props.name && (object[v.props.name] = formData.get(v.props.name).toString()) })
            } else {
                !!children.props.name && (object[children.props.name] = formData.get(children.props.name).toString())
            }
        } else {
            names.forEach(v => object[v] = formData.get(v).toString())
        }

        submitCallback(object)
        e.currentTarget.reset()
    }

    if (method) {
        return <div className={formClasses.join(' ')}>
            <form id="wms-scan-form" method={method} onSubmit={e => submitEvent(e)}>
                {children}
            </form>
        </div>
    }
    else {
        return <div className={formClasses.join(' ')}>
            <form id="wms-scan-form" onSubmit={e => submitEvent(e)}>
                {children}
            </form>
        </div>
    }
}

