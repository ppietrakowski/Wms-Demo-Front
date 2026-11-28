import { useState } from "react"

export function Form({ children, method, submitCallback, className, names }) {
    let formClasses = ['d-flex justify-content-center flex-column']

    if (className) {
        formClasses.push(className)
    }

    if (!submitCallback) {
        submitCallback = e => { }
    }

    function submitEvent(e) {
        const dictionary = {}
        e.preventDefault()
        const formData = new FormData(e.target)

        if (!names) {
            if (Array.isArray(children)) {
                children.forEach(v => { !!v.props.name && (dictionary[v.props.name] = formData.get(v.props.name).toString()) })
            } else {
                !!children.props.name && (dictionary[children.props.name] = formData.get(children.props.name).toString())
            }
        } else {
            names.forEach(v => dictionary[v] = formData.get(v).toString())
        }

        submitCallback(dictionary)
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

